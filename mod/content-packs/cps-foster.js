/* [mod] CPS, foster care and child welfare: reports, investigations, family support,
 * kinship care, foster families, group homes, sibling placement, reunification,
 * adoption and aging out. Runs a yearly check from Age Up, changes your home and
 * school, and opens from Family > Home & Case File.
 *
 * State: state.cps (per life). Foster families: localStorage "bitlifepp-foster".
 * Exposed: window.FL_CPS for debugging.
 */
(() => {
  "use strict";
  if (window.FL_CPS) return;

  // ------------------------------------------------------------------ helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const chance = (p) => Math.random() < p;
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  const round = (v) => Math.round(v);
  const usd = (v) => (typeof window.usd === "function" ? window.usd(v) : "$" + v);
  const say = (t) => {
    try {
      if (typeof window.say === "function") window.say(t);
    } catch {}
  };
  const play = (a) => {
    try {
      if (typeof window.play === "function") window.play(a);
    } catch {}
  };
  const stats = () => state.stats || (state.stats = {});
  const add = (k, v) => {
    const s = stats();
    s[k] = clamp((s[k] || 0) + v, 0, 100);
    if (typeof window.renderStats === "function") window.renderStats();
  };
  const yr = () => (state.birthYear || 2026) + (state.age || 0);
  const age = () => state.age || 0;
  const nameOf = (p) => (p && p.first ? `${p.first}${p.last ? " " + p.last : ""}` : "someone");
  const g3 = (p) => ((p && (p.gender || p.g)) === "f" ? "her" : "him");
  const parents = () => (state.parents || []).filter(Boolean);
  const inPrison = (p) => !!(p && p.jail && (p.jail.until || 0) > age());
  const abroad = (p) => !!(p && p.livesIn && p.livesIn !== state.country);
  const atHome = (p) => !!p && !p.dead && !inPrison(p) && !abroad(p);
  const homeParents = () => parents().filter(atHome);
  const aliveParents = () => parents().filter((p) => !p.dead);

  // ------------------------------------------------------------------ state
  function C() {
    const c = (state.cps ||= {});
    c.home ||= "bio"; // bio | kin | foster | group | adopted | alone
    c.records ||= [];
    c.placements ||= [];
    c.visits ||= {};
    c.schools ||= [];
    c.case ||= null;
    c.guardian ||= null;
    c.bio ||= null; // birth parents after an adoption
    c.sibs = c.sibs || [];
    c.lastYear ||= 0;
    return c;
  }
  const record = (text) => {
    const c = C();
    c.records.push({ year: yr(), text });
    if (c.records.length > 80) c.records.shift();
  };
  const inCare = () => ["kin", "foster", "group"].includes(C().home);
  const minor = () => age() < 18;
  const hasGuardian = () => !!C().guardian;
  const guardian = () => C().guardian;

  const siblings = () =>
    (state.family || []).filter((f) => f && f.kind === "sibling" && !(f.ageOffset >= 0 && f.ageOffset + age() >= 18));

  // ------------------------------------------------------------------ agency naming
  const AGENCIES = {
    us: ["Child Protective Services", "CPS"],
    gb: ["Children's Social Care", "Social Services"],
    uk: ["Children's Social Care", "Social Services"],
    ie: ["Tusla", "Child and Family Agency"],
    ca: ["Children's Aid Society", "CAS"],
    au: ["Child Protection", "Family and Community Services"],
    nz: ["Oranga Tamariki", "Child Protection"],
    de: ["Jugendamt", "Youth Welfare Office"],
    fr: ["Aide Sociale a l'Enfance", "Child Welfare Service"],
    es: ["Servicios Sociales", "Child Protection Service"],
    it: ["Servizi Sociali", "Child Protection Service"],
    br: ["Conselho Tutelar", "Child Protection Council"],
    mx: ["DIF", "Child Welfare Agency"],
    jp: ["Child Guidance Centre", "Child Welfare Centre"],
    cn: ["Civil Affairs Bureau", "Child Welfare Office"],
    in: ["Child Welfare Committee", "CWC"],
    ru: ["Child Welfare Services", "Guardianship Board"],
    za: ["Child Welfare South Africa", "Social Development"],
    ng: ["Child Welfare Services", "Social Welfare"],
    ke: ["Children's Department", "Social Services"],
    ph: ["DSWD", "Child Welfare"],
    id: ["Social Services", "Child Protection"],
    se: ["Socialtjansten", "Social Services"],
    no: ["Barnevernet", "Child Welfare Service"],
    dk: ["Socialforvaltningen", "Social Services"],
    nl: ["Veilig Thuis", "Child Protection"],
    pl: ["Pomoc Spoleczna", "Social Welfare"],
    tr: ["Social Services", "Child Protection"],
    kr: ["Child Welfare Centre", "Social Services"],
  };
  function agency() {
    const cc = String(state.country || "us").toLowerCase();
    const pair = AGENCIES[cc] || [-1];
    const long = pair[0] === -1 ? "Child Welfare Services" : pair[0];
    const short = pair[1] || "child welfare";
    if (yr() < 1974) return { long: "the Children's Aid Society", short: "child welfare" };
    if (yr() < 1990) return { long, short };
    return { long, short };
  }
  const homeWord = () => {
    const c = C();
    if (c.home === "bio") return "with my parents";
    if (c.home === "kin") return `with my ${c.guardian ? c.guardian.kin || "relative" : "relative"}`;
    if (c.home === "foster") return `with the ${c.guardian ? c.guardian.last : "foster"} family`;
    if (c.home === "group") return `at ${c.guardian ? c.guardian.name : "the children's home"}`;
    if (c.home === "adopted") return `with my adoptive family`;
    return "on my own";
  };

  // ------------------------------------------------------------------ risk
  function riskScore() {
    const c = C();
    const ps = homeParents();
    const why = [];
    let r = 0;
    if (!ps.length) {
      r += 88;
      why.push(aliveParents().length ? "no adult caregiver is at home" : "both parents are gone");
    }
    for (const p of parents()) {
      if (p.dead) continue;
      if (inPrison(p)) {
        r += 26;
        why.push(`my ${p.role ? p.role.toLowerCase() : "parent"} is in prison`);
      }
      if (p.cpsAddict) {
        r += 24;
        why.push(`my ${p.role ? p.role.toLowerCase() : "parent"} cannot stay sober`);
      }
      if (p.rel < 30) {
        r += 10;
        why.push("nobody at home looks after me");
      }
    }
    if (typeof state.money === "number" && state.money < 0) {
      r += 6;
      why.push("the household has no money at all");
    }
    if (state.homeless) {
      r += 10;
      why.push("we have no stable place to sleep");
    }
    if (c.guardian && c.home !== "bio" && c.guardian.dead) {
      r += 60;
      why.push("my guardian can no longer care for me");
    }
    r = clamp(round(r + rint(0, 12)), 0, 100);
    c.risk = r;
    c.riskWhy = why;
    return r;
  }

  function maybeAddict() {
    if (C().addictRolled) return;
    C().addictRolled = true;
    if (!chance(0.12)) return;
    const pool = parents().filter((p) => !p.dead);
    if (!pool.length) return;
    any(pool).cpsAddict = true;
  }

  // ------------------------------------------------------------------ reports and investigation
  const SOURCES = {
    young: ["your teacher", "a neighbour", "your doctor", "a relative", "a school counsellor"],
    old: ["a neighbour", "your teacher", "the parish nurse", "a relative"],
    teen: ["your teacher", "a friend's parent", "a school counsellor", "your coach", "a neighbour", "a doctor"],
    modern: ["your teacher", "a school counsellor", "a neighbour", "a doctor", "an online report"],
    police: ["a police officer"],
  };
  function reportSource() {
    const a = age();
    const pool = a < 8 ? SOURCES.young : a < 13 ? SOURCES.old.concat(SOURCES.young) : SOURCES.teen;
    if (yr() >= 2005) pool.push(...SOURCES.modern);
    if (parents().some(inPrison)) pool.push(...SOURCES.police);
    return any(pool);
  }

  function investigate(cooperate) {
    const c = C();
    const r = riskScore();
    const ag = agency();
    let outcome;
    const luck = rint(-10, 10) + (cooperate ? 12 : -12);
    if (r + luck < 45) outcome = "none";
    else if (r + luck < 62) outcome = chance(cooperate ? 0.8 : 0.45) ? "support" : "monitor";
    else if (r + luck < 80) outcome = chance(0.55) ? "monitor" : "temp";
    else outcome = chance(0.7) ? "remove" : "temp";

    c.case = { year: yr(), source: c.case && c.case.source, status: outcome, risk: r };
    if (outcome === "none") {
      record("The report about my home was closed. Nothing changed.");
      jCard({
        tag: "Child Welfare",
        iconSrc: "emoji/1f46a.png",
        title: "Case closed",
        lead: `${ag.long} looked into the report about my home and found no reason to act. My parents were told to keep things steady.`,
        rows: [["Concern", (c.riskWhy || [])[0] || "general welfare"]],
        choices: [["OK", () => {}]],
      });
    } else if (outcome === "support") {
      const cash = 100 + rint(0, 400);
      state.money = (state.money || 0) + cash;
      parents().forEach((p) => !p.dead && (p.rel = clamp((p.rel || 0) + 4, 0, 100)));
      record(`Family support started: ${usd(cash)} of help and weekly visits.`);
      jCard({
        tag: "Family Support",
        iconSrc: "emoji/1f46a.png",
        title: "Help at home",
        lead: `${ag.long} put my family on a support plan. A caseworker comes by, and we got ${usd(cash)} for food and bills. I stayed at home.`,
        rows: [["Concern", (c.riskWhy || [])[0] || "general welfare"]],
        choices: [["OK", () => { add("Happiness", 2); }]],
      });
    } else if (outcome === "monitor") {
      record("The case stayed open under monitoring.");
      c.case.until = yr() + rint(1, 2);
      jCard({
        tag: "Ongoing Monitoring",
        iconSrc: "emoji/1f46a.png",
        title: "Under watch",
        lead: `${ag.long} keeps my case open. A caseworker checks on me at home and at school for a while. I stayed at home for now.`,
        rows: [["Concern", (c.riskWhy || [])[0] || "general welfare"], ["Review", c.case.until]],
        choices: [["OK", () => { add("Happiness", -2); }]],
      });
    } else if (outcome === "temp") {
      record("Temporary placement while the case was reviewed.");
      place("temp");
    } else {
      record("Protective removal: I was taken out of the home.");
      place("remove");
    }
  }

  // ------------------------------------------------------------------ foster families
  const FKEY = "bitlifepp-foster";
  const FOSTER_LAST = ["Aldridge", "Bennett", "Calloway", "Dalton", "Ellis", "Foster", "Grant", "Hale", "Ivers", "Jensen", "Keller", "Lowell", "Mercer", "Novak", "Ortiz", "Parker", "Quinn", "Reed", "Sutton", "Tate", "Vance", "Walsh", "Young"];
  const FOSTER_FIRST = { f: ["Dana", "Ruth", "Carol", "Lisa", "Maria", "Nora", "Grace", "Teresa", "Bonnie", "Anne"], m: ["Robert", "Dale", "Frank", "Andre", "Victor", "Tom", "Elias", "Marcus", "Gerald", "Owen"] };
  function fosterPool() {
    try {
      const raw = JSON.parse(localStorage.getItem(FKEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }
  function savePool(p) {
    try {
      localStorage.setItem(FKEY, JSON.stringify(p.slice(0, 60)));
    } catch {}
  }
  function newFamily() {
    const last = any(FOSTER_LAST);
    const two = chance(0.7);
    const fam = {
      id: "f" + Math.random().toString(36).slice(2, 8),
      last,
      first: any(FOSTER_FIRST.f),
      partner: two ? any(FOSTER_FIRST.m) : "",
      kids: rint(0, 3),
      space: rint(1, 4),
      income: any(["tight", "steady", "comfortable"]),
      warmth: rint(30, 95),
      strict: rint(20, 90),
      religion: chance(0.4),
      city: state.city || "",
      since: yr(),
      placed: 0,
      open: true,
    };
    fam.quality = clamp(round(fam.warmth * 0.6 + (fam.income === "comfortable" ? 25 : fam.income === "steady" ? 15 : 5) + rint(-8, 8)), 10, 100);
    return fam;
  }
  function pickFoster(sibCount) {
    const pool = fosterPool();
    const want = sibCount + 1;
    let list = pool.filter((f) => f.open && f.space >= want);
    if (!list.length) {
      for (let i = 0; i < 4; i++) pool.push(newFamily());
      savePool(pool);
      list = pool.filter((f) => f.open && f.space >= want);
    }
    if (!list.length) return null;
    list.sort((a, b) => b.quality - a.quality);
    const pick = chance(0.55) ? list[0] : any(list);
    pick.space -= want;
    pick.placed++;
    if (pick.space <= 0) pick.open = false;
    savePool(pool);
    return pick;
  }

  // ------------------------------------------------------------------ kinship
  const KIN_KINDS = { grandparent: "grandparent", auntuncle: "aunt or uncle", sibling: "older sibling", cousin: "cousin" };
  function kinCandidates() {
    return (state.family || [])
      .filter((f) => f && !f.dead && KIN_KINDS[f.kind] && !abroad(f))
      .map((f) => {
        const a = (f.ageOffset || 0) + age();
        let score = clamp(f.rel || 40, 0, 100) * 0.55 + rint(0, 25);
        if (f.kind === "sibling" && a < 18) score -= 60;
        if (a > 75) score -= 20;
        if (a > 88) score -= 30;
        if (f.kind === "grandparent") score += 8;
        return { f, a, kind: KIN_KINDS[f.kind], score: round(score) };
      })
      .filter((k) => k.score > 20)
      .sort((a, b) => b.score - a.score);
  }

  // ------------------------------------------------------------------ moving
  function schoolMove(label) {
    const c = C();
    const s = state.school;
    if (!s || !s.name) return "";
    if (!chance(0.55)) return "";
    c.schools.push({ name: s.name, level: s.level, grades: s.grades, year: yr() });
    const dist = any(["North", "East", "West", "South", "Riverside", "Oak", "Lake", "Central"]);
    const lvl = /High School/.test(s.level || "") ? "High School" : /Middle/.test(s.level || "") ? "Middle School" : "Elementary School";
    s.name = `${dist} ${lvl}`;
    if (s.classmates && s.classmates.length) {
      try {
        if (typeof window.makeClassmates === "function") s.classmates = window.makeClassmates();
      } catch {}
    }
    return s.name;
  }

  function place(kind) {
    const c = C();
    const sibs = siblings();
    const withSibs = kind === "temp" || kind === "remove";
    const kin = kinCandidates();
    let moved = null;

    if (kind !== "grouponly" && kin.length && (kin[0].score >= 45 || chance(0.35))) {
      const k = kin[0];
      moved = {
        kind: "kin",
        name: nameOf(k.f),
        kin: k.kind,
        quality: clamp(round((k.f.rel || 50) * 0.7 + rint(10, 30)), 20, 100),
        ref: k.f,
      };
    } else if (kind === "temp" && chance(0.5)) {
      const fam = pickFoster(sibs.length);
      if (fam) moved = { kind: "foster", name: `the ${fam.last} family`, last: fam.last, quality: fam.quality, fam };
    } else if (kind === "temp") {
      moved = { kind: "group", name: yr() < 1990 ? "St. Mary's Children's Home" : "the county children's home", quality: rint(25, 55) };
    } else {
      const fam = pickFoster(sibs.length);
      if (fam) moved = { kind: "foster", name: `the ${fam.last} family`, last: fam.last, quality: fam.quality, fam };
      else moved = { kind: "group", name: yr() < 1990 ? "St. Mary's Children's Home" : "the county children's home", quality: rint(20, 50) };
    }

    if (!moved) {
      record("No placement was found. I stayed where I was.");
      return;
    }

    const together = withSibs && sibs.length && moved.kind !== "group" && chance(0.75);
    let splitNote = "";
    if (sibs.length && !together) {
      splitNote = ` My ${sibs.length === 1 ? "sibling went" : "siblings went"} somewhere else.`;
      c.sibs = sibs.map((s) => ({ first: s.first, last: s.last, home: "another placement" }));
    } else if (together) {
      sibs.forEach((s) => {
        s.household = moved.name;
      });
      c.sibs = [];
    }

    c.home = moved.kind;
    c.fam = moved.fam || null;
    if (c.case) c.case.status = "placed";
    c.guardian = {
      kind: moved.kind,
      name: moved.name,
      last: moved.last,
      quality: moved.quality,
      since: yr(),
      kin: moved.kin,
      ref: moved.ref || null,
      temp: kind === "temp",
    };
    c.placements.push({ year: yr(), kind: moved.kind, name: moved.name, quality: moved.quality, siblings: together ? sibs.length : 0 });
    const school = schoolMove(moved.name);

    if (moved.kind === "kin") {
      add("Happiness", clamp(round(moved.quality / 12), 1, 8));
      record(`I went to live with my ${moved.kin}, ${moved.name}.`);
      jCard({
        tag: "Kinship Care",
        iconSrc: "emoji/1f46a.png",
        title: `Living with my ${moved.kin}`,
        lead: `${agency().long} placed me with my ${moved.kin}, ${moved.name}.${together ? " My brothers and sisters came too." : splitNote}${school ? ` I moved to ${school}.` : ""}`,
        rows: [["Home", moved.name], ["Care", moved.quality >= 60 ? "Warm" : moved.quality >= 40 ? "Getting by" : "Strained"]],
        choices: [["OK", () => {}]],
      });
    } else if (moved.kind === "foster") {
      const fam = moved.fam || {};
      record(`I was placed with ${moved.name}.`);
      jCard({
        tag: "Foster Care",
        iconSrc: "emoji/1f46a.png",
        title: moved.name,
        lead: `I moved in with a foster family. ${fam.partner ? `${fam.first} and ${fam.partner} ${fam.last}` : `${fam.first} ${fam.last}`} ${fam.kids ? `already had ${fam.kids} ${fam.kids === 1 ? "child" : "children"} of their own` : "had no children of their own"}.${together ? " My brothers and sisters came with me." : splitNote}${school ? ` My new school is ${school}.` : ""}`,
        rows: [["Home", moved.name], ["Care", moved.quality >= 65 ? "Supportive" : moved.quality >= 40 ? "Fair" : "Unsettling"], ["Household", `${(fam.kids || 0) + 1 + (together ? sibs.length : 0)} children`]],
        choices: [["OK", () => {
          add("Happiness", moved.quality >= 60 ? 4 : -6);
        }]],
      });
    } else {
      record(`I was placed at ${moved.name}.`);
      jCard({
        tag: "Residential Care",
        iconSrc: "emoji/1f46a.png",
        title: moved.name,
        lead: `I went to ${moved.name}. There are other children here, shared rooms and a fixed routine.${school ? ` I moved to ${school}.` : ""}`,
        rows: [["Home", moved.name], ["Care", moved.quality >= 55 ? "Orderly" : "Bare"]],
        choices: [["OK", () => { add("Happiness", moved.quality >= 55 ? 0 : -8); }]],
      });
    }
    parents().forEach((p) => {
      if (!p.dead) p.rel = clamp((p.rel || 0) - rint(4, 14), 0, 100);
    });
  }

  // ------------------------------------------------------------------ reunification
  function reunifyTry() {
    const c = C();
    if (!inCare() || c.home === "adopted") return false;
    let points = 0;
    const notes = [];
    for (const p of parents()) {
      if (p.dead) continue;
      if (inPrison(p)) {
        if (p.jail.until <= age() + 1) {
          points += 2;
          notes.push(`${nameOf(p)} is getting out of prison soon`);
        }
        continue;
      }
      if (p.cpsAddict) {
        if (chance(0.35)) {
          delete p.cpsAddict;
          points += 2;
          notes.push(`${nameOf(p)} finished a treatment programme`);
        }
        continue;
      }
      points += 1;
      notes.push(`${nameOf(p)} has stable housing`);
      if ((state.money || 0) > 1000) points += 1;
      if ((p.rel || 0) >= 45) points += 1;
    }
    if (c.case && c.case.status === "monitor") points += 1;
    c.reunify = (c.reunify || 0) + points;
    if (c.reunify >= 3 && chance(0.45)) {
      return true;
    }
    if (points) record(`Review: ${notes[0]}.`);
    return false;
  }

  function reunify() {
    const c = C();
    c.home = "bio";
    c.guardian = null;
    c.reunify = 0;
    c.case = { year: yr(), status: "closed", risk: riskScore() };
    if (c.bio) state.parents = c.bio;
    record("I went back home to my parents.");
    jCard({
      tag: "Reunification",
      iconSrc: "emoji/1f46a.png",
      title: "Going home",
      lead: `${agency().long} signed me back to my parents. They kept every appointment, and the case is closed.${state.school ? ` I still go to ${state.school.name}.` : ""}`,
      rows: [["Home", "With my parents"]],
      choices: [["OK", () => { add("Happiness", 8); }]],
    });
  }

  // ------------------------------------------------------------------ adoption
  function adoptionOffer() {
    const c = C();
    if (c.home !== "foster" || !c.guardian) return false;
    const years = yr() - (c.guardian.since || yr());
    if (years < 2) return false;
    if (c.guardian.quality < 55) return false;
    if (!chance(0.35)) return false;
    const gname = c.guardian.name;
    jCard({
      tag: "Adoption",
      iconSrc: "emoji/1f46a.png",
      title: "A permanent family?",
      lead: `The people I live with, ${gname}, want to adopt me. That would make them my legal parents for good, and the visits with my birth parents would stop.`,
      rows: [["Time with them", `${years} year${years === 1 ? "" : "s"}`]],
      choices: [
        ["Say yes", () => adopt()],
        ["Say no", () => {
          record("My foster family offered to adopt me. I said no.");
          C().adoptAsked = true;
          say("I told them I needed more time.");
        }],
      ],
    });
    return true;
  }

  function adopt() {
    const c = C();
    const g = c.guardian || { name: "my foster family", last: "Foster", quality: 60 };
    const fam = c.fam || {};
    const gname = g.name || `the ${g.last || "foster"} family`;
    const last = g.last || fam.last || "Foster";
    const mk = (gg, first) => ({
      first: first || (gg === "f" ? any(FOSTER_FIRST.f) : any(FOSTER_FIRST.m)),
      last,
      role: gg === "f" ? "Mother" : "Father",
      pron: gg === "f" ? "her" : "him",
      gender: gg,
      look: typeof randomLook === "function" ? randomLook(gg, rint(30, 50)) : undefined,
      ageAtBirth: rint(28, 52),
      rel: 70 + rint(0, 25),
      adoptive: true,
    });
    c.bio = c.bio || parents().map((p) => ({ ...p }));
    state.parents = fam.partner ? [mk("m", fam.partner), mk("f", fam.first)] : [mk("f", fam.first), mk("m")];
    c.home = "adopted";
    c.guardian = { kind: "adopted", name: gname, last: g.last, quality: g.quality, since: yr() };
    c.adoptAsked = true;
    record(`I was adopted by ${gname}.`);
    add("Happiness", 12);
    jCard({
      tag: "Adoption",
      iconSrc: "emoji/1f46a.png",
      title: "A new name",
      lead: `The judge signed the papers. ${gname} are my legal parents now. My birth family is still part of my story, but this is my home.`,
      rows: [["New parents", homeWord()]],
      choices: [["OK", () => {}]],
    });
  }

  // ------------------------------------------------------------------ aging out
  function ageOut() {
    const c = C();
    const g = c.guardian || {};
    const good = (g.quality || 40) >= 55;
    const smarts = (stats().Smarts || 0) >= 55;
    let cash = 0;
    const rows = [];
    if (good) {
      cash += rint(300, 1500);
      rows.push(["Former foster family", "Still in touch"]);
    }
    if (smarts && yr() >= 1986) {
      cash += rint(500, 2500);
      rows.push(["Education support", "Grant approved"]);
    }
    if (yr() >= 2000 && chance(0.6)) {
      rows.push(["Transition housing", "First months covered"]);
    }
    if (yr() < 1990) rows.push(["Support", "Nothing available in this county"]);
    state.money = (state.money || 0) + cash;
    c.home = "alone";
    c.agedOut = true;
    c.guardian = null;
    record("I aged out of the system at 18.");
    jCard({
      tag: "Aging Out",
      iconSrc: "emoji/1f46a.png",
      title: "On my own",
      lead: `I turned 18 while in care. The case closed for good.${cash ? ` I got ${usd(cash)} to start out.` : " I got nothing but a bus pass."}${good ? " My foster family said they were still there if I needed them." : ""}`,
      rows,
      choices: [["Start my adult life", () => {}]],
    });
  }

  // ------------------------------------------------------------------ yearly life in care
  function careYear() {
    const c = C();
    const g = c.guardian;
    if (!g) return;
    if (g.kind === "kin" && g.ref && g.ref.dead) {
      record("My guardian died. A new placement had to be found.");
      place("remove");
      return;
    }
    if (g.kind !== "group" && g.ref && !g.ref.dead && (g.ref.ageOffset || 0) + age() > 88 && chance(0.25)) {
      record("My guardian is too ill to keep caring for me.");
      place("remove");
      return;
    }
    // care quality hits the year
    const q = g.quality || 40;
    if (q >= 65) {
      add("Happiness", 1);
      if (chance(0.35)) add("Smarts", 1);
      if (chance(0.3)) add("Health", 1);
    } else if (q < 40) {
      add("Happiness", chance(0.6) ? -2 : 0);
      if (chance(0.35)) add("Health", -1);
    }
    if (c.home === "group") add("Happiness", chance(0.5) ? -1 : 0);
    // visits with the birth family
    const vkey = "parent";
    if (c.visits[vkey] !== yr()) {
      c.visits[vkey] = yr();
      const alive = aliveParents();
      if (alive.length && chance(0.55)) {
        const p = any(alive);
        p.rel = clamp((p.rel || 0) + rint(1, 4), 0, 100);
        record(`Visited ${nameOf(p)} with a caseworker watching.`);
        say(`A caseworker drove me to see ${nameOf(p)}.`);
      }
    }
    // siblings in another home
    const split = (c.sibs || []).filter((s) => s.home === "another placement");
    if (split.length && chance(0.5)) {
      record("Saw my brothers and sisters at the family centre.");
      say("We spent an afternoon together. It felt like old times.");
      split.forEach((s) => (s.visits = (s.visits || 0) + 1));
      if (split[0].visits >= 3 && chance(0.35)) {
        split[0].home = homeWord();
        record(`${split[0].first} moved in with me.`);
        say(`My sister, ${split[0].first}, moved in.`);
      }
    }
    // reunification, then adoption
    if (reunifyTry()) {
      reunify();
      return;
    }
    if (!c.adoptAsked && adoptionOffer()) return;
    if (c.guardian && c.guardian.temp && chance(0.5)) {
      c.guardian.temp = false;
      c.case = { year: yr(), status: "monitor", risk: riskScore() };
      record("My temporary placement became long term.");
    }
  }

  // ------------------------------------------------------------------ NPC families
  function npcYear() {
    const list = (state.school && state.school.classmates) || [];
    if (!list.length) return;
    const c = any(list);
    if (!c || c._cpsSeen) return;
    if (!chance(0.09)) return;
    c._cpsSeen = true;
    const roll = Math.random();
    if (roll < 0.3) say(`${c.first} moved in with ${any(["a grandmother", "an aunt", "an uncle", "an older cousin"])} this year.`);
    else if (roll < 0.55) say(`${c.first} went away to a foster family. Nobody says where.`);
    else if (roll < 0.7) say(`${c.first} came back to school after living somewhere else.`);
    else if (roll < 0.85) say(`${c.first} was adopted by a family in another town.`);
    else say(`${c.first} left the county with a guardian.`);
  }

  // ------------------------------------------------------------------ yearly tick
  function tick() {
    if (!state || state.dead) return;
    const c = C();
    if (!minor()) {
      if (inCare() && !c.agedOut) ageOut();
      return;
    }
    const y = yr();
    if (c.lastYear === y) return;
    c.lastYear = y;

    maybeAddict();
    const r = riskScore();

    if (inCare()) {
      careYear();
      return;
    }

    if (c.home === "adopted") return;

    // one report at a time, and never two years in a row
    const last = c.case ? c.case.year : 0;
    if (r >= 45 && y - last >= 2 && !(c.guardian && c.home !== "bio")) {
      if (chance(0.55 + clamp(r, 0, 100) / 220)) {
        const source = reportSource();
        c.case = { year: y, source, status: "open", risk: r };
        record(`A report about my home came from ${source}.`);
        jCard({
          tag: "Report",
          iconSrc: "emoji/1f46a.png",
          title: `${agency().short} at the door`,
          lead: `${agency().long} got a report from ${source}. A caseworker wants to see my room, my school work and talk to me alone.`,
          rows: [["Report from", source], ["Concern", (c.riskWhy || [])[0] || "general welfare"]],
          choices: [
            ["Answer honestly", () => investigate(true)],
            ["Protect my parents", () => investigate(false)],
          ],
        });
      }
    } else if (c.case && c.case.status === "monitor" && c.case.until && y >= c.case.until) {
      if (r >= 55) {
        record("The case review did not go well.");
        c.case = { year: y, source: c.case.source, status: "open", risk: r };
        place(chance(0.6) ? "remove" : "temp");
      } else {
        c.case = { year: y, source: c.case.source, status: "closed", risk: r };
        record("My family's case was closed for good.");
        say("The caseworker shook my hand and said the case was closed.");
      }
    }
    npcYear();
  }

  // ------------------------------------------------------------------ screen
  function popCard(o) {
    try {
      jCard(o);
    } catch {
      if (o.lead) say(o.lead);
    }
  }

  function openCase() {
    const c = C();
    const rows = [];
    const g = c.guardian;
    sTitle.textContent = "HOME & CASE FILE";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = window.openRelationships || (() => {});
    let html =
      `<div class="row"><img src="emoji/1f3e0.png"><div class="t"><b>${homeWord()}</b><span>${c.home === "bio" ? "No case open" : inCare() ? "In the care system" : c.home === "adopted" ? "Adopted" : "Independent"}</span></div></div>`;
    if (g) html += `<div class="row"><img src="emoji/1f46a.png"><div class="t"><b>${g.name}</b><span>${g.kind === "kin" ? "Kinship carer" : g.kind === "foster" ? "Foster parent" : g.kind === "group" ? "Children's home" : "Adoptive parent"} · since ${g.since || yr()}</span></div></div>`;
    if (c.case && c.case.status !== "closed") html += `<div class="row"><img src="school/ledger.png"><div class="t"><b>Case ${c.case.status}</b><span>${agency().long} · ${c.case.year}</span></div></div>`;
    if (c.sibs && c.sibs.length) html += `<div class="sec">Brothers and sisters</div>` + c.sibs.map((s) => `<div class="row"><img src="emoji/1f46a.png"><div class="t"><b>${s.first}</b><span>${s.home}</span></div></div>`).join("");
    if (c.placements.length) {
      html += '<div class="sec">Placements</div>' + c.placements.slice().reverse().map((p) => `<div class="row"><img src="${p.kind === "group" ? "school/high-school.png" : "emoji/1f46a.png"}"><div class="t"><b>${p.name}</b><span>${p.year} · ${p.kind === "kin" ? "relative" : p.kind === "foster" ? "foster family" : "residential care"}${p.siblings ? ` · ${p.siblings} sibling${p.siblings === 1 ? "" : "s"} with me` : ""}</span></div></div>`).join("");
    }
    if (c.bio) html += '<div class="sec">Birth family</div>' + c.bio.map((p) => `<div class="row"><img src="emoji/1f46a.png"><div class="t"><b>${nameOf(p)}</b><span>Birth ${(p.role || "parent").toLowerCase()}</span></div></div>`).join("");
    if (c.records.length) {
      html += '<div class="sec">Record</div>' + c.records.slice(-12).reverse().map((r) => `<div class="row"><img src="school/ledger.png"><div class="t"><b>${r.year}</b><span>${r.text}</span></div></div>`).join("");
    }
    if (c.schools.length) html += '<div class="sec">Schools I left</div>' + c.schools.slice().reverse().map((s) => `<div class="row"><img src="school/books.png"><div class="t"><b>${s.name}</b><span>${s.year} · grades kept</span></div></div>`).join("");
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ hooks
  function addRow() {
    const c = C();
    if (!sList || sList.querySelector("[data-cps]")) return;
    if (!minor() && c.home === "bio" && !c.records.length) return;
    const row = document.createElement("div");
    row.className = "row";
    row.dataset.cps = "1";
    row.innerHTML = `<img src="emoji/1f3e0.png"><div class="t"><b>Home & Case File</b><span>${homeWord()}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}`;
    row.onclick = () => {
      play("choice");
      openCase();
    };
    const first = sList.children[0];
    if (first && first.nextSibling) sList.insertBefore(row, first.nextSibling);
    else sList.appendChild(row);
  }

  function hookScreen() {
    if (typeof openRelationships !== "function") return setTimeout(hookScreen, 300);
    if (openRelationships.__cpsHook) return;
    const prev = openRelationships;
    window.openRelationships = openRelationships = function () {
      const r = prev.apply(this, arguments);
      try {
        addRow();
      } catch {}
      return r;
    };
    openRelationships.__cpsHook = true;
  }

  function boot() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("ageBtn");
    if (typeof state === "undefined" || typeof jCard !== "function" || !btn) return setTimeout(boot, 300);
    hookScreen();
    btn.addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          console.warn("[cps]", e);
        }
      }, 1600),
    );
    console.log("[cps] loaded");
  }

  window.FL_CPS = { tick, open: openCase, state: () => C(), risk: riskScore, agency, place, adopt, reunify };
  boot();
})();
