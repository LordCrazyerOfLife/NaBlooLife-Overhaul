/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [core] Social Life engine (moved from content packs into base Relationships).
 * Cada persona es un NPC con personalidad (traits), gustos (prefs), atributos propios
 * (affection, trust, respect, familiarity, loyalty, compatibility, communication, reliability,
 * tension, influence), memorias compartidas, etapa de amistad, historial y vida propia.
 *
 * No reemplaza el sistema del core: lo enriquece. Los amigos/parejas/familia del juego base
 * reciben un perfil la primera vez que abres Relationships y su `rel` clasico se mantiene
 * sincronizado con los atributos nuevos.
 *
 * Estado en state.social (JSON puro):
 *   { v, yr, en, p:{id:perfil}, groups:{id:grupo}, rivals:{id:rival}, rep:{com,pro,soc}, news:[], seen:{},
 *     apps:{app:{c,m,at,f,posts}}, pro:{mentor,asked,refY,boss}, wed:{idPlan}, invites:[] }
 * API: window.FL_SOCIAL = { open, ensure, ensureAll, act, gift, giftList, commsFor, stageOf,
 *   conflict, resolve, tick, createGroup, rival, stats, DATA, apps:..., dating:..., wedding:..., career:..., world:... }.
 * Textos en ingles (i18n lo hace freebuff).
 */
(() => {
  "use strict";
  if (window.FL_SOCIAL) return;

  // ---------------------------------------------------------------- utilidades
  const rnd = Math.random;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const cl = (v, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 100 : b, v));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
  const yr = () => (state.birthYear || 2026 - (state.age || 0)) + (state.age || 0);
  // Social Life had its own state inside state.social, the same field the base game uses for social media accounts.
  // That mixed both states and let the number guard add junk keys to our maps. Keep it in state.socialLife now.
  const LIFE_KEYS = ["v", "yr", "en", "p", "groups", "rivals", "rep", "news", "seen", "apps", "pro", "wed", "invites", "tickedAt"];
  const cleanMap = (m, valid) => {
    if (!m || typeof m !== "object" || Array.isArray(m)) return {};
    for (const k of Object.keys(m)) if (!valid(m[k], k)) delete m[k];
    return m;
  };
  const S = () => {
    if (!state.socialLife || typeof state.socialLife !== "object" || Array.isArray(state.socialLife)) {
      const legacy = state.social && typeof state.social === "object" ? state.social : null;
      const oldLife = legacy && legacy.v === 1 ? {} : null;
      if (oldLife) for (const k of LIFE_KEYS) if (legacy[k] !== undefined) oldLife[k] = legacy[k];
      state.socialLife = Object.assign({ v: 1, yr: 0, en: 0, p: {}, groups: {}, rivals: {}, rep: { com: 40, pro: 40, soc: 30 }, news: [], seen: {}, apps: {}, pro: {}, wed: {}, invites: [] }, oldLife || {});
    }
    // remove the Social Life fields that older builds wrote into the base social-media accounts object
    const legacy = state.social;
    if (legacy && typeof legacy === "object" && legacy.v === 1) for (const k of LIFE_KEYS) delete legacy[k];
    const s = state.socialLife;
    s.v = 1;
    s.p = cleanMap(s.p, (p) => p && typeof p === "object" && !Array.isArray(p) && p.a && typeof p.a === "object" && p.prefs);
    s.groups = cleanMap(s.groups, (g) => g && typeof g === "object" && !Array.isArray(g) && Array.isArray(g.members));
    s.rivals = cleanMap(s.rivals, (v) => v && typeof v === "object" && !Array.isArray(v));
    s.apps = cleanMap(s.apps, (v) => v && typeof v === "object" && !Array.isArray(v));
    s.wed = cleanMap(s.wed, (v) => v && typeof v === "object" && !Array.isArray(v));
    s.pro = s.pro && typeof s.pro === "object" && !Array.isArray(s.pro) ? s.pro : {};
    const rep = s.rep && typeof s.rep === "object" ? s.rep : {};
    s.rep = { com: rep.com == null ? 40 : rep.com, pro: rep.pro == null ? 40 : rep.pro, soc: rep.soc == null ? 30 : rep.soc };
    s.news = Array.isArray(s.news) ? s.news : [];
    s.seen = s.seen && typeof s.seen === "object" && !Array.isArray(s.seen) ? s.seen : {};
    s.invites = Array.isArray(s.invites) ? s.invites : [];
    s.yr = s.yr || 0;
    s.en = s.en == null ? 0 : s.en;
    return s;
  };
  const ENERGY = 3; // acciones con peso por anio; hablar puede repetirse con rendimientos decrecientes
  const nowYear = () => yr();

  // ---------------------------------------------------------------- datos
  const TRAITS = [
    ["friendly", "Friendly"], ["reserved", "Reserved"], ["ambitious", "Ambitious"], ["introverted", "Introverted"],
    ["extroverted", "Extroverted"], ["generous", "Generous"], ["competitive", "Competitive"], ["loyal", "Loyal"],
    ["independent", "Independent"], ["curious", "Curious"], ["patient", "Patient"], ["impulsive", "Impulsive"],
    ["confident", "Confident"], ["traditional", "Traditional"], ["adventurous", "Adventurous"],
    ["materialistic", "Materialistic"], ["creative", "Creative"], ["responsible", "Responsible"],
    ["influential", "Socially Influential"], ["family", "Family-Oriented"],
  ];
  const TRAIT_NAME = Object.fromEntries(TRAITS);
  // efecto de cada rasgo sobre lo que gana o pierde una interaccion
  const FX = {
    friendly: { aff: 1.2, com: 1.1 }, reserved: { aff: 0.8, fam: 0.8, slow: 1.4 },
    ambitious: { inf: 1.2, res: 1.1 }, introverted: { aff: 0.9, com: 0.9, slow: 1.3 },
    extroverted: { fam: 1.2, com: 1.2 }, generous: { aff: 1.1, gifting: 1.2 },
    competitive: { res: 1.2, ten: 1.2 }, loyal: { loy: 1.3, ten: 0.8 },
    independent: { loy: 0.85, inf: 1.1 }, curious: { fam: 1.15, com: 1.1 },
    patient: { ten: 0.7 }, impulsive: { ten: 1.3, aff: 1.1 },
    confident: { res: 1.15, inf: 1.1 }, traditional: { fam: 0.9, res: 1.1, gift: 0.9 },
    adventurous: { fam: 1.15, aff: 1.05 }, materialistic: { gifting: 1.35, loy: 0.9 },
    creative: { com: 1.15, aff: 1.05 }, responsible: { rel: 1.25, tru: 1.1 },
    influential: { inf: 1.3, fam: 1.1 }, family: { loy: 1.15, fam: 1.1 },
  };
  const fxOf = (p, k) => (p.traits || []).reduce((m, t) => m * ((FX[t] && FX[t][k]) || 1), 1);

  const TOPICS = ["business", "music", "sports", "literature", "travel", "politics", "science", "art", "fashion", "farming", "religion", "family", "money", "food", "the town"];
  const HOBBIES = ["reading", "music", "sport", "gambling", "hunting", "gardening", "painting", "dancing", "cooking", "fishing", "chess", "shopping"];
  const PLACES = ["the park", "a cafe", "the pub", "a restaurant", "the theatre", "the market", "the museum", "the racetrack", "a concert hall", "the coast", "the mountains", "a private club"];
  const GOALS = ["open a business", "marry and settle down", "travel the world", "become famous", "build a family", "get a promotion", "buy a house", "write a book", "run for office", "retire early"];
  const STYLES = ["frugal", "comfortable", "luxurious"];
  const CITIES = ["the next town", "the capital", "a quieter village", "the coast", "abroad"];

  // plataformas de citas y redes, cada una nace en su epoca
  const APPS = [
    { id: "ads", n: "Newspaper Personal Ads", kind: "date", since: 1800, icon: "1f4f0", d: "Read the notices and write back" },
    { id: "matchmaker", n: "The Matchmaker", kind: "date", since: 1800, icon: "1f48c", d: "Somebody's aunt knows somebody" },
    { id: "dance", n: "Dance Hall", kind: "date", since: 1850, icon: "1f483", d: "Meet across a crowded floor" },
    { id: "chatline", n: "Telephone Chat", kind: "date", since: 1980, icon: "1f4de", d: "Voices in the dark" },
    { id: "video", n: "Video Dating", kind: "date", since: 1983, icon: "1f3a5", d: "A tape about yourself" },
    { id: "online", n: "Online Dating", kind: "date", since: 1995, icon: "1f5a5-fe0f", d: "Profiles, awkward bios, long emails" },
    { id: "swipe", n: "Swipe", kind: "date", since: 2012, icon: "1f4f1", d: "A photo and a flick of the thumb" },
    { id: "board", n: "Bulletin Board", kind: "social", since: 1980, icon: "1f4be", d: "Slow text, small town" },
    { id: "friends", n: "FriendSpace", kind: "social", since: 2003, icon: "1f465", d: "A wall, a top eight" },
    { id: "tube", n: "VideoTube", kind: "social", since: 2005, icon: "1f3ac", d: "Broadcast yourself" },
    { id: "chirp", n: "Chirper", kind: "social", since: 2006, icon: "1f426", d: "Short messages, public timelines" },
    { id: "photo", n: "PhotoGram", kind: "social", since: 2010, icon: "1f4f8", d: "Pictures of food and sunsets" },
  ];
  const appById = (id) => APPS.find((a) => a.id === id);
  const appsFor = () => APPS.filter((a) => nowYear() >= a.since);

  // planificador de boda: cada categoria se elige y suma al total (el local y el viaje los lleva el core)
  const WED_CATS = [
    { id: "guests", n: "Guest list", icon: "1f465", opts: [["Just the two of you", 0, 0], ["Family only", 20, 60], ["Friends and family", 65, 240], ["The whole town", 200, 1100]] },
    { id: "attire", n: "What you wear", icon: "1f457", opts: [["Something simple", 0, 40], ["Made to measure", 0, 320], ["A designer piece", 0, 2400]] },
    { id: "food", n: "Food and drink", icon: "1f37d-fe0f", opts: [["A modest spread", 0, 80], ["A proper dinner", 0, 520], ["A banquet", 0, 3600]] },
    { id: "rings", n: "Rings", icon: "1f48d", opts: [["Plain bands", 0, 90], ["Engraved bands", 0, 700], ["Family heirlooms", 0, 0]] },
    { id: "music", n: "Music", icon: "1f3b6", opts: [["None", 0, 0], ["A local band", 0, 180, 1800], ["A string quartet", 0, 800, 1850], ["A DJ", 0, 450, 1975], ["An orchestra", 0, 5200, 1800]] },
    { id: "photo", n: "Photographs", icon: "1f4f7", opts: [["A friend with a camera", 0, 0, 1850], ["A photographer", 0, 340, 1850], ["A portrait painter", 0, 950, 1800]] },
    { id: "flowers", n: "Flowers and decor", icon: "1f490", opts: [["A few flowers", 0, 35], ["Full decorations", 0, 340], ["Something extravagant", 0, 2800]] },
    { id: "car", n: "How you arrive", icon: "1f697", opts: [["On foot", 0, 0], ["A carriage", 0, 110, 1800], ["A motorcade", 0, 560, 1915], ["A limousine", 0, 980, 1950]] },
  ];
  const wedCat = (id) => WED_CATS.find((c) => c.id === id);
  const wedOpts = (c) => c.opts.map((o) => ({ n: o[0], cost: o[2], guests: o[1], since: o[3] || 0 })).filter((o) => nowYear() >= o.since);

  const GIFTS = [
    { id: "note", n: "A handwritten note", p: 0, since: 1800, tags: ["thoughtful", "creative"], icon: "1f58b-fe0f" },
    { id: "flowers", n: "Flowers", p: 25, since: 1800, tags: ["romance", "thoughtful"], icon: "1f490" },
    { id: "sweets", n: "Sweets", p: 18, since: 1800, tags: ["food"], icon: "1f36c" },
    { id: "book", n: "A book", p: 60, since: 1800, tags: ["literature", "thoughtful"], icon: "1f4da" },
    { id: "handmade", n: "A handmade gift", p: 0, since: 1800, tags: ["thoughtful", "creative"], icon: "1f9f8" },
    { id: "clothes", n: "Clothing", p: 300, since: 1800, tags: ["fashion"], icon: "1f455" },
    { id: "jewelry", n: "Jewelry", p: 2500, since: 1800, tags: ["luxury", "romance"], icon: "1f48e" },
    { id: "art", n: "A painting", p: 6000, since: 1800, tags: ["art", "luxury"], icon: "1f3a8" },
    { id: "watch", n: "A fine watch", p: 4000, since: 1880, tags: ["luxury", "money"], icon: "231a" },
    { id: "tickets", n: "Tickets to a game", p: 150, since: 1880, tags: ["sports", "fun"], icon: "1f3c6" },
    { id: "record", n: "A record", p: 40, since: 1900, tags: ["music"], icon: "1f3b5" },
    { id: "phone", n: "A new phone", p: 900, since: 2007, tags: ["money", "tech"], icon: "1f4f1" },
  ];
  const giftById = (id) => GIFTS.find((g) => g.id === id);

  // comunicacion disponible segun el anio
  const COMMS = [
    { id: "visit", n: "Visit in person", since: 1800, icon: "1f465", days: 0 },
    { id: "letter", n: "Write a letter", since: 1800, icon: "1f4dc", days: 14 },
    { id: "telegram", n: "Send a telegram", since: 1844, icon: "1f4e7", days: 1 },
    { id: "phone", n: "Call", since: 1915, icon: "1f4de", days: 0 },
    { id: "email", n: "Send an email", since: 1993, icon: "1f4e7", days: 0 },
    { id: "sms", n: "Text", since: 1995, icon: "1f4f1", days: 0 },
    { id: "chat", n: "Message", since: 2003, icon: "1f4ac", days: 0 },
    { id: "social", n: "Comment on their post", since: 2009, icon: "1f4fa", days: 0 },
    { id: "video", n: "Video call", since: 2012, icon: "1f4bb", days: 0 },
  ];
  const commsFor = (y) => COMMS.filter((c) => y >= c.since);

  const STAGES = [
    [0, "Stranger"], [12, "Acquaintance"], [28, "Casual Friend"], [45, "Friend"],
    [62, "Close Friend"], [78, "Best Friend"], [90, "Lifelong Friend"],
  ];
  function stageOf(p) {
    if (p.kind === "rival") return "Rival";
    if (p.kind === "match") return p.a.aff >= 55 ? "Seeing each other" : "Matched";
    if (p.kind === "family") return famTitle(p);
    if (p.kind === "lover") {
      const src = p.src || {};
      if (src.married) return "Married";
      if (src.bride) return "Engaged";
      return p.a.aff >= 78 ? "Serious commitment" : p.a.aff >= 58 ? "In a relationship" : "Dating";
    }
    const score = (p.a.fam || 0) * 0.5 + (p.a.aff || 0) * 0.35 + ((p.a.loy || 0) * 0.15);
    let name = STAGES[0][1];
    for (const [min, label] of STAGES) if (score >= min) name = label;
    // una amistad de toda la vida necesita tiempo real, no clics
    if (name === "Lifelong Friend" && nowYear() - (p.met || nowYear()) < 15) name = "Best Friend";
    return name;
  }

  // ---------------------------------------------------------------- perfiles
  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const pid = (kind, first, last, born) => `${kind}:${first}|${last}|${born}`;

  // PRNG determinista por nombre: mismo NPC, misma personalidad siempre
  function rngOf(seedIn) {
    let a = seedIn >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeProfile(kind, src, ageNow, born) {
    const R = rngOf(hash(kind + src.first + src.last));
    const traits = [];
    const nT = kind === "rival" ? 3 : 3 + (Math.floor(R() * 2));
    for (let guard = 0; guard < 200 && traits.length < nT; guard++) {
      const t = TRAITS[Math.floor(R() * TRAITS.length)][0];
      if (!traits.includes(t)) traits.push(t);
    }
    if (kind === "family" && !traits.includes("family") && R() < 0.5) traits[0] = "family";
    const topic = TOPICS[Math.floor(R() * TOPICS.length)];
    const base = cl(src.rel == null ? 45 : src.rel, 5, 95);
    const known = kind === "family" ? Math.max(1, Math.min(ageNow, state.age || 1)) : 0;
    return {
      id: pid(kind, src.first, src.last, born),
      kind,
      first: src.first,
      last: src.last || (typeof SURNAME === "string" ? SURNAME : ""),
      g: src.g || (R() < 0.5 ? "f" : "m"),
      look: src.look || null,
      born,
      age: ageNow,
      occ: cleanJob(src.job) || cleanJob(src.occ) || (ageNow < 18 ? "Student" : ""),
      city: src.livesIn || src.city || state.city || "",
      traits,
      prefs: {
        topic,
        hobby: HOBBIES[Math.floor(R() * HOBBIES.length)],
        place: PLACES[Math.floor(R() * PLACES.length)],
        goal: GOALS[Math.floor(R() * GOALS.length)],
        style: STYLES[Math.floor(R() * STYLES.length)],
      },
      a: {
        aff: base, tru: cl(base + ri(-12, 10)), res: cl(base + ri(-10, 12)), fam: cl(base + known * 4),
        loy: cl(base + ri(-8, 8)), cmp: cl(30 + Math.floor(R() * 50)), com: cl(base + ri(-12, 8)),
        rel: cl(base + ri(-8, 10)), ten: kind === "rival" ? ri(55, 80) : ri(0, 12), inf: cl(Math.floor(R() * 60) + (kind === "lover" ? 15 : 0), 0, 95),
      },
      stage: "",
      mem: [],
      met: nowYear() - known,
      seen: nowYear(),
      flags: {},
      links: {},
      dead: false,
    };
  }

  function legacySrc(kind, p, src) {
    if (!src) return;
    if (kind === "friend" || kind === "lover" || kind === "family") {
      src.rel = Math.round(cl(p.a.aff * 0.6 + p.a.tru * 0.25 + p.a.res * 0.15, 0, 100));
    }
  }

  function ensure(kind, src, ageNow, born) {
    const b = born == null ? nowYear() - (ageNow == null ? (state.age || 20) : ageNow) : born;
    const id = pid(kind, src.first, src.last, b);
    const s = S();
    let p = s.p[id];
    if (!p) {
      p = makeProfile(kind, src, ageNow == null ? state.age || 20 : ageNow, b);
      s.p[id] = p;
    }
    p.src = src;
    return p;
  }

  function ensureAll() {
    const s = S();
    const out = [];
    (state.friends || []).forEach((f) => {
      const age = typeof friendAge === "function" ? friendAge(f) : state.age + (f.ageOffset || 0);
      out.push(ensure(f.best ? "friend" : "friend", f, age, nowYear() - age));
    });
    (state.lovers || []).forEach((l) => {
      const age = typeof loverAge === "function" ? loverAge(l) : state.age + (l.ageOffset || 0);
      out.push(ensure("lover", l, age, nowYear() - age));
    });
    (state.family || []).forEach((f) => {
      const age = typeof relAge === "function" ? relAge(f) : state.age + (f.ageOffset || 0);
      if (age < 0) return;
      out.push(ensure("family", f, age, nowYear() - age));
    });
    (state.parents || []).forEach((f) => {
      if (f.dead) return;
      const age = typeof relAge === "function" ? relAge(f) : state.age + 28;
      out.push(ensure("family", f, age, nowYear() - age));
    });
    out.forEach((p) => legacySrc(p.kind, p, p.src));
    delete s.seen.ensure;
    return out;
  }

  const ageOf = (p) => (p.born == null ? p.age : nowYear() - p.born);
  const alive = (p) => !!p && !p.dead;
  const cleanJob = (j) => {
    if (!j) return "";
    const s = String(typeof j === "object" ? j.t || j.job || j.title || "" : j).trim();
    return /^(None|Unemployed)$/i.test(s) ? "" : s;
  };
  // family and partner jobs come from the real person, not from the random own-life simulation
  function occOf(p) {
    if (p.kind === "family" || p.kind === "lover") {
      const src = p.src;
      if (src) {
        let job = cleanJob(src.job) || cleanJob(src.occ);
        if (!job && typeof profileOf === "function") {
          try { job = cleanJob(profileOf(src, ageOf(p)).job); } catch (e) {}
        }
        if (job) return job;
      }
      return ageOf(p) < 18 ? "Student" : "";
    }
    return cleanJob(p.occ) || (ageOf(p) < 18 ? "Student" : "");
  }
  // real relationship label (Father, Mother, Older Sister, Cousin...) instead of a friendship stage
  function famTitle(p) {
    const src = p.src || {};
    if (src.role && typeof src.role === "string") {
      const r = src.role.toLowerCase();
      if (/^(father|mother|parent|stepfather|stepmother|guardian|grandfather|grandmother)$/.test(r))
        return r[0].toUpperCase() + r.slice(1);
    }
    if (src.kind && typeof relTitle === "function") {
      try { const t = relTitle(src); if (t) return t; } catch (e) {}
    }
    const k = { parent: "Parent", child: "Child", sibling: "Sibling", halfsibling: "Half-Sibling", stepsibling: "Stepsibling", stepparent: "Stepparent", grandparent: "Grandparent", auntuncle: "Aunt/Uncle", cousin: "Cousin", cousinkid: "Cousin's Child", nibling: "Niece/Nephew" }[src.kind];
    return k || "Family";
  }
  const nameOf = (p) => `${p.first || ""} ${p.last || (p.src && p.src.last) || (typeof SURNAME === "string" ? SURNAME : "")}`.trim();
  const typeName = (p) => {
    if (p.kind === "lover") {
      if (p.src && typeof loverTitle === "function") {
        try { const t = loverTitle(p.src); if (t) return t; } catch (e) {}
      }
      return "Partner";
    }
    return p.kind === "family" ? "Family" : p.kind === "rival" ? "Rival" : p.kind === "work" ? "Colleague" : p.kind === "match" ? "Date" : "Friend";
  };

  // ---------------------------------------------------------------- memorias
  function addMemory(p, text, imp) {
    if (!p) return;
    (p.mem = p.mem || []).push({ y: nowYear(), t: String(text), imp: imp || 1 });
    if (p.mem.length > 60) {
      p.mem.sort((a, b) => b.imp - a.imp || b.y - a.y);
      p.mem.length = 40;
    }
  }
  function memories(p, n) {
    return (p.mem || [])
      .slice()
      .sort((a, b) => b.imp - a.imp || b.y - a.y)
      .slice(0, n || 6);
  }

  // ---------------------------------------------------------------- acciones
  function spend(cost) {
    return true;
  }
  const energy = () => {
    const s = S();
    if (s.yr !== nowYear()) { s.yr = nowYear(); s.en = ENERGY; }
    return s.en;
  };

  function gain(p, obj, mult) {
    const m = mult == null ? 1 : mult;
    if (!p || !p.a) return;
    for (const k of Object.keys(obj)) {
      p.a[k] = cl((p.a[k] || 0) + obj[k] * m * (k === "ten" ? fxOf(p, "ten") : 1));
    }
    p.seen = nowYear();
    legacySrc(p.kind, p, p.src);
  }

  // distancia: la persona sabe donde vives por su ciudad/estado
  const samePlace = (p) => !p.city || !state.city || p.city === state.city || p.flags.near === true;

  function commOk(id, p) {
    const c = COMMS.find((x) => x.id === id);
    if (!c || nowYear() < c.since) return false;
    if (id === "email") {
      if ((state.age || 0) < 10) return false;
      if (!(state.emails || []).some((e) => !e.hacked)) return false;
    }
    if (id !== "visit" && !samePlace(p)) return true; // remoto siempre posible segun epoca
    if (id === "visit" && !samePlace(p)) return false;
    return true;
  }

  function act(p, actionId, opt) {
    if (!alive(p)) return notice("Gone", "You can't reach them anymore.", null, true);
    const y = nowYear();
    if (actionId === "talk") {
      if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
      const c = (opt && opt.comm) || (samePlace(p) ? "visit" : "letter");
      if (!commOk(c, p)) return notice("Not possible", "That way of staying in touch doesn't exist yet.", null, true);
      const reply = ri(0, 100) < 8 + p.a.aff * 0.6;
      if (!reply) {
        gain(p, { com: -1, ten: +2 }, 1);
        return notice("No reply", `${p.first} didn't get back to you.`, null, true);
      }
      const g = { aff: 2, fam: 3, com: 2 };
      const sameTopic = opt ? opt.topic === p.prefs.topic : true;
      const repeated = p.flags.talkY === y;
      p.flags.talkY = y;
      const topicBonus = (sameTopic ? 1.6 : 1) * (repeated ? 0.35 : 1);
      gain(p, g, fxOf(p, "aff") * topicBonus);
      if (rnd() < 0.25) addMemory(p, `A long conversation about ${p.prefs.topic}.`, 2);
      return notice("Talked", `You and ${p.first} talked about ${p.prefs.topic}. ${p.a.aff >= 70 ? "It felt easy." : ""}`, null, true);
    }
    if (actionId === "visit") {
      if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
      if (!samePlace(p)) {
        gain(p, { aff: 1, fam: 1, ten: 1 }, 1);
        return notice("Far away", `${p.first} lives in ${p.city || "another place"}. A visit would take a trip.`, null, true);
      }
      gain(p, { aff: 4, fam: 5, loy: 2, ten: -3 }, fxOf(p, "aff"));
      addMemory(p, `Spent an afternoon together at ${p.prefs.place}.`, 3);
      return notice("Good company", `You spent time with ${p.first} at ${p.prefs.place}.`, null, true);
    }
    if (actionId === "deep") {
      if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
      if (p.a.cmp < 35 && rnd() < 0.55) {
        gain(p, { tru: -2, ten: 8, com: -3 }, 1);
        return notice("Awkward", `You and ${p.first} don't see the world the same way, and it showed.`, null, true);
      }
      gain(p, { tru: 5, res: 2, com: 3, fam: 2 }, 1);
      addMemory(p, `A conversation about what really matters to ${p.first}.`, 4);
      return notice("Honest talk", `${p.first} opened up about wanting to ${p.prefs.goal}.`, null, true);
    }
    if (actionId === "help") {
      const cost = Math.round(price(400 + (state.age || 20) * 25));
      if ((state.money || 0) < cost) return notice("Can't afford it", `Helping would cost ${money(cost)}.`, null, true);
      if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
      state.money -= cost;
      gain(p, { loy: 6, rel: 5, tru: 3, aff: 2 }, 1);
      addMemory(p, `You helped ${p.first} out when they needed it.`, 5);
      if (typeof renderStats === "function") renderStats();
      return notice("Helped out", `${p.first} won't forget that. (${money(cost)})`, null, true);
    }
    if (actionId === "reconnect") {
      if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
      const gap = y - (p.seen || y);
      if (gap < 3) return notice("Not yet", `You saw ${p.first} recently enough.`, null, true);
      gain(p, { fam: 12, aff: 4, ten: -6 }, 1);
      addMemory(p, `You reached out to ${p.first} after ${gap} years.`, 4);
      return notice("Reconnected", `${p.first} was glad to hear from you after ${gap} years.`, null, true);
    }
    return false;
  }

  // ---------------------------------------------------------------- regalos
  function giftList() {
    return GIFTS.filter((g) => nowYear() >= g.since);
  }
  function gift(p, giftId) {
    const g = giftById(giftId);
    if (!g || nowYear() < g.since) return notice("Not available", "That gift doesn't exist in this era.", null, true);
    const cost = Math.round(price(g.p));
    if ((state.money || 0) < cost) return notice("Can't afford it", `${g.n} costs ${money(cost)}.`, null, true);
    if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
    state.money -= cost;
    const liked = g.tags.some((t) => t === p.prefs.topic || t === p.prefs.hobby || t === p.prefs.style || (t === "romance" && p.kind === "lover"));
    const materialist = p.traits.includes("materialistic");
    const expensive = g.p >= 2000;
    let g2, txt, imp;
    if (liked) {
      g2 = { aff: expensive ? 5 : 6, res: 2, loy: 2, ten: -1 };
      txt = `${p.first} loved it.`;
      imp = 4;
    } else if (expensive && materialist) {
      g2 = { aff: 3, res: 1, loy: 1 };
      txt = `${p.first} was impressed by the price, but it isn't really them.`;
      imp = 2;
    } else if (expensive) {
      g2 = { aff: 1, res: 1, ten: 1 };
      txt = `${p.first} thanked you politely. It felt like too much.`;
      imp = 1;
    } else {
      g2 = { aff: 2, res: 1 };
      txt = `${p.first} thanked you for it.`;
      imp = 2;
    }
    gain(p, g2, fxOf(p, "gifting"));
    addMemory(p, `You gave ${p.first} ${g.n.toLowerCase()}.`, imp);
    if (typeof renderStats === "function") renderStats();
    return notice("Gift", `${txt}${cost ? " (" + money(cost) + ")" : ""}`, null, true);
  }

  // ---------------------------------------------------------------- conflictos
  function bumpTension(p, n, why) {
    p.a.ten = cl((p.a.ten || 0) + n);
    if (p.a.ten >= 60 && !p.flags.conflict) {
      p.flags.conflict = why || "a disagreement";
      S().news.unshift({ y: nowYear(), p: p.id, t: `${p.first} wants to talk about ${p.flags.conflict}.` });
      if (S().news.length > 30) S().news.length = 30;
    }
  }

  function conflict(p) {
    if (!p.flags.conflict) {
      const why = pick(["money", "how much time you spend together", "your career", "a broken promise", "your family", "an argument that was never settled"]);
      p.flags.conflict = why;
    }
    const why = p.flags.conflict;
    return jCard({
      tag: "Conflict",
      iconSrc: "emoji/1f4a1.png",
      title: "Clear the air",
      lead: `${p.first} is upset about ${why}. How do you handle it?`,
      choices: [
        ["Apologize", () => resolve(p, "apologize")],
        ["Explain your side", () => resolve(p, "explain")],
        ["Take time apart", () => resolve(p, "apart")],
        ["Ignore it", () => resolve(p, "ignore")],
      ],
    });
  }

  function resolve(p, how) {
    p.flags.conflict = null;
    if (how === "apologize") {
      const ok = rnd() < 0.45 + p.a.com / 250 + p.a.tru / 300;
      if (ok) {
        gain(p, { tru: 4, ten: -22, aff: 2, com: 2 }, 1);
        addMemory(p, `You apologised to ${p.first} and it was accepted.`, 4);
        return notice("Reconciled", `${p.first} accepted your apology.`, null, true);
      }
      gain(p, { ten: -6, tru: 1 });
      return notice("Not enough", `${p.first} heard you out, but isn't ready to let it go.`, null, true);
    }
    if (how === "explain") {
      const ok = rnd() < 0.4 + p.a.com / 200;
      if (ok) {
        gain(p, { ten: -16, res: 4, com: 4, tru: 2 }, 1);
        addMemory(p, `You and ${p.first} talked a conflict through.`, 4);
        return notice("Understood", `${p.first} sees your side a little better.`, null, true);
      }
      gain(p, { ten: 4, com: -2 });
      return notice("Heated", `It turned into another argument.`, null, true);
    }
    if (how === "apart") {
      gain(p, { ten: -12, aff: -5, fam: -3 }, 1);
      return notice("Space", `You both agreed to take some space.`, null, true);
    }
    gain(p, { ten: 14, aff: -4, loy: -5 }, 1);
    addMemory(p, `You ignored a problem with ${p.first}.`, 3);
    if (rnd() < 0.3) makeRival(p, "an argument that never got resolved");
    return notice("Ignored", `The problem with ${p.first} is still there.`, null, true);
  }

  // ---------------------------------------------------------------- rivalidades
  function makeRival(p, why) {
    const s = S();
    if (s.rivals[p.id]) return s.rivals[p.id];
    p.kind = "rival";
    p.a.ten = cl(Math.max(p.a.ten, 60));
    p.a.aff = cl(Math.min(p.a.aff, 35));
    s.rivals[p.id] = { id: p.id, since: nowYear(), why: why || "a professional clash", heat: ri(40, 70) };
    s.news.unshift({ y: nowYear(), p: p.id, t: `${p.first} and you are now rivals (${why || "a clash"}).` });
    return s.rivals[p.id];
  }
  function rival(p) {
    const s = S();
    const r = s.rivals[p.id] || makeRival(p, "a clash of ambitions");
    return jCard({
      tag: "Rivalry",
      iconSrc: "emoji/1f3ad.png",
      title: `${p.first}`,
      lead: `Rivals since ${r.since} over ${r.why}. Respect: ${Math.round(p.a.res)}. Heat: ${Math.round(r.heat)}.`,
      choices: [
        ["Mend fences", () => {
          const ok = rnd() < 0.35 + p.a.res / 250;
          if (ok) {
            r.heat = cl(r.heat - 25);
            p.a.ten = cl(p.a.ten - 20);
            p.a.res = cl(p.a.res + 4);
            p.kind = "friend";
            delete s.rivals[p.id];
            addMemory(p, `You and ${p.first} made peace after years of rivalry.`, 5);
            notice("Respect", `${p.first} shook your hand. The rivalry cooled.`, null, true);
          } else {
            r.heat = cl(r.heat + 8);
            notice("Cold shoulder", `${p.first} isn't looking for peace.`, null, true);
          }
        }],
        ["Keep competing", () => {
          r.heat = cl(r.heat + 4);
          p.a.res = cl(p.a.res + 2);
          notice("Competition", `You keep pushing each other.`, null, true);
        }],
        ["Cut contact", () => {
          p.flags.cut = true;
          notice("Done", `You cut ${p.first} out of your life.`, null, true);
        }],
      ],
    });
  }

  // ---------------------------------------------------------------- grupos
  const GROUP_TYPES = [
    { id: "school", n: "School friends", since: 1800, max: 6 },
    { id: "uni", n: "University crowd", since: 1950, max: 6 },
    { id: "work", n: "Work circle", since: 1800, max: 8 },
    { id: "neighborhood", n: "Neighborhood", since: 1800, max: 8 },
    { id: "sports", n: "Sporting club", since: 1850, max: 10 },
    { id: "music", n: "Music circle", since: 1800, max: 8 },
    { id: "charity", n: "Charity circle", since: 1850, max: 10 },
    { id: "elite", n: "Elite circle", since: 1800, max: 12 },
    { id: "business", n: "Business network", since: 1800, max: 10 },
  ];
  function createGroup(typeId, members) {
    const t = GROUP_TYPES.find((x) => x.id === typeId);
    if (!t || nowYear() < t.since) return null;
    const s = S();
    const id = `g${Object.keys(s.groups).length + 1}-${nowYear()}`;
    s.groups[id] = {
      id, type: t.id, name: t.n, since: nowYear(), members: (members || []).slice(0, t.max),
      rep: ri(35, 60), topics: [pick(TOPICS), pick(TOPICS)], place: pick(PLACES), log: [],
    };
    return id;
  }
  function groupAdd(gid, p) {
    const g = S().groups[gid];
    if (!g || !p || g.members.includes(p.id)) return;
    if (g.members.length >= 12) return;
    g.members.push(p.id);
  }

  // ---------------------------------------------------------------- simulacion anual
  function tick(force) {
    const s = S();
    const y = nowYear();
    if (!force && s.tickedAt === y) return [];
    s.tickedAt = y;
    const events = [];
    const people = Object.values(s.p).filter(alive);
    for (const p of people) {
      const age = ageOf(p);
      p.age = age;
      const gap = y - (p.seen || y);
      // el tiempo sin contacto enfría, pero no borra
      if (gap >= 2 && !p.flags.cut) {
        p.a.fam = cl(p.a.fam - Math.min(6, gap));
        p.a.aff = cl(p.a.aff - Math.min(4, Math.floor(gap / 2)));
        p.a.ten = cl(p.a.ten - 1);
      } else if (gap === 0) {
        p.a.fam = cl(p.a.fam + 1);
      }
      p.a.ten = cl(p.a.ten - 3); // el rencor se enfría
      if (p.a.ten < 35) p.flags.conflict = null;
      // a cierta edad se pierde el contacto; las muertes las sigue llevando el core
      if (age > 88 && gap > 6 && rnd() < 0.05) {
        p.flags.lost = true;
        p.a.fam = cl(p.a.fam - 10);
        events.push({ p: p.id, t: `${p.first} ${p.last} has drifted out of your life.` });
        continue;
      }
      // vida propia: 1 de cada 5 personas tiene un anio movido
      if (rnd() > 0.2) continue;
      const roll = rnd();
      if (roll < 0.18 && age >= 18) {
        p.occ = pick(["a shop owner", "a clerk", "a teacher", "a machinist", "a nurse", "a lawyer", "a farmer", "a salesman", "a publican"]);
        p.a.inf = cl(p.a.inf + ri(2, 8));
        events.push({ p: p.id, t: `${p.first} started work as ${p.occ}.` });
      } else if (roll < 0.34 && p.a.aff >= 45 && !p.links.spouse && age >= 20) {
        const other = pick(people.filter((o) => o.id !== p.id && !o.links.spouse && Math.abs(ageOf(o) - age) < 12)) ;
        const partner = other ? `${other.first} ${other.last}` : `${pick(["Sofia", "Daniel", "Marta", "John", "Elena", "Thomas"])} ${pick(["Reed", "Alvarez", "Foster", "Nash"])}`;
        p.links.spouse = other ? other.id : partner;
        if (other) other.links.spouse = p.id;
        events.push({ p: p.id, t: `${p.first} married ${partner}.` });
        if (p.a.aff >= 40 && s.invites.length < 5 && !s.invites.some((x) => x.who === p.id && x.type === "wedding")) s.invites.unshift({ who: p.id, y, type: "wedding" });
      } else if (roll < 0.46 && p.links.spouse && !p.links.kid) {
        p.links.kid = true;
        events.push({ p: p.id, t: `${p.first} had a child.` });
        if (p.a.aff >= 45 && s.invites.length < 5 && !s.invites.some((x) => x.who === p.id && x.type === "new baby")) s.invites.unshift({ who: p.id, y, type: "new baby" });
      } else if (roll < 0.58) {
        p.city = pick(CITIES);
        p.flags.near = p.city === state.city;
        events.push({ p: p.id, t: `${p.first} moved to ${p.city}.` });
      } else if (roll < 0.68) {
        p.a.res = cl(p.a.res + ri(4, 10));
        events.push({ p: p.id, t: `${p.first} earned some recognition for their work.` });
      } else if (roll < 0.76 && p.a.ten >= 30) {
        const other = pick(people.filter((o) => o.id !== p.id));
        if (other) {
          p.links.conflictWith = other.id;
          events.push({ p: p.id, t: `${p.first} had a falling out with ${other.first}.` });
        }
      } else if (roll < 0.86) {
        const two = people.filter((o) => o.id !== p.id && !p.links[o.id] && Math.abs(ageOf(o) - age) < 15);
        const other = pick(two);
        if (other) {
          p.links[other.id] = "friend";
          other.links[p.id] = "friend";
          events.push({ p: p.id, t: `${p.first} and ${other.first} became friends.` });
        }
      } else {
        p.a.loy = cl(p.a.loy - ri(1, 3));
        events.push({ p: p.id, t: `${p.first} has been drifting away from old friends.` });
      }
      p.seen = p.seen == null ? y : p.seen;
    }
    // lo que pasa entre ellos, y lo que llega a tus oidos
    events.push(...npcWorld(people, y));
    // limites: no guardar cientos de NPC menores
    const all = Object.values(s.p);
    if (all.length > 60) {
      all.sort((a, b) => (b.a.aff + b.a.loy + b.a.inf) - (a.a.aff + a.a.loy + a.a.inf));
      const keep = all.slice(0, 60).map((p) => p.id);
      for (const id of Object.keys(s.p)) if (!keep.includes(id)) delete s.p[id];
    }
    const news = events.slice(0, 4);
    news.forEach((e) => s.news.unshift({ y, p: e.p, t: e.t }));
    s.news = s.news.slice(0, 30);
    // reputacion se mueve con el circulo
    const circ = people.length;
    s.rep.com = cl(s.rep.com + (circ > 6 ? 1 : 0) + (circ > 12 ? 1 : 0) - (circ < 3 ? 1 : 0));
    s.rep.soc = cl(s.rep.soc + (circ > 10 ? 1 : 0) - (circ < 4 ? 1 : 0));
    // la red profesional se mantiene o se oxida; el mentor envejece
    let pro = null;
    try { pro = proState(); } catch (e) { pro = null; }
    if (pro) {
      const mentor = s.p[pro.mentor];
      if (mentor && ageOf(mentor) > 80) {
        pro.mentor = null;
        s.news.unshift({ y, p: mentor.id, t: `${mentor.first} has retired from mentoring.` });
      }
      if (pro.boss && !s.p[pro.boss]) pro.boss = null;
      s.rep.pro = cl(s.rep.pro - (circ < 4 ? 1 : 0) + (circ > 8 ? 1 : 0));
    }
    checkWedding();
    if (news.length && typeof notice === "function") {
      const n = news[0];
      notice("People move on", n.t, null, true);
    }
    return news;
  }

  // ---------------------------------------------------------------- presentaciones
  function introduce(p) {
    const s = S();
    if (Object.keys(s.p).length > 40) return notice("Enough", "Your circle is already large.", null, true);
    if (typeof makeLover !== "function") return notice("Nobody new", "You don't meet anyone new right now.", null, true);
    const npc = makeLover({ ages: [Math.max(18, state.age - 6), state.age + 6] });
    const np = ensure("friend", npc, state.age + (npc.ageOffset || 0), nowYear() - (state.age + (npc.ageOffset || 0)));
    np.a.fam = 18;
    np.a.aff = 22;
    np.a.tru = 20;
    np.flags.introBy = p.id;
    p.links[np.id] = "friend";
    np.links[p.id] = "friend";
    addMemory(np, `${p.first} introduced you.`, 2);
    return notice("New face", `${p.first} introduced you to ${np.first} ${np.last}, ${np.occ}.`, null, true);
  }

  // ---------------------------------------------------------------- citas y redes
  function appState(id) {
    const s = S();
    s.apps[id] = s.apps[id] || { c: [], m: [], at: -1, f: 0, posts: [] };
    return s.apps[id];
  }

  // cada app muestra tres caras nuevas por año; se guardan para no regenerarlas al volver
  function candidates(appId) {
    const app = appById(appId);
    if (!app || app.kind !== "date" || nowYear() < app.since) return [];
    const st = appState(appId);
    if (st.at === nowYear() && st.c.length) return st.c.map((id) => S().p[id]).filter(alive);
    const out = [];
    const base = state.age || 20;
    for (let i = 0; i < 3 && typeof makeLover === "function"; i++) {
      const npc = makeLover({ ages: [Math.max(18, base - 5), base + 6] });
      const age = base + (npc.ageOffset || 0);
      const p = ensure("match", npc, age, nowYear() - age);
      p.a.aff = ri(18, 36);
      p.a.fam = ri(5, 18);
      p.a.cmp = ri(28, 94);
      p.flags.app = appId;
      out.push(p.id);
    }
    st.c = out;
    st.at = nowYear();
    return out.map((id) => S().p[id]).filter(alive);
  }

  function likeProfile(p, appId) {
    if (!alive(p)) return notice("Gone", "Their profile is gone.", null, true);
    if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
    const app = appById(appId) || appById(p.flags.app);
    const looks = (state.stats && state.stats.Looks) || 50;
    const odds = cl(0.12 + p.a.cmp / 260 + looks / 700 + (p.a.aff - 20) / 300, 0.05, 0.85);
    if (rnd() < odds) {
      const list = appState(app ? app.id : appId);
      if (!list.m.includes(p.id)) list.m.push(p.id);
      p.a.aff = cl(p.a.aff + 12);
      p.a.fam = cl(p.a.fam + 8);
      addMemory(p, `You matched on ${app ? app.n : "an app"}.`, 2);
      return notice("It's a match", `${p.first} wrote back.`, null, true);
    }
    p.a.aff = cl(p.a.aff + 2);
    return notice("No answer", `${p.first} never wrote back.`, null, true);
  }

  function dateCard(p) {
    if (!alive(p)) return notice("Gone", "You can't reach them anymore.", null, true);
    const opts = [
      ["Coffee or a walk", 0, 1, { aff: 4, fam: 4, com: 2 }],
      ["Dinner", 90, 1, { aff: 7, fam: 6, ten: -2 }],
      ["A weekend away", 700, 2, { aff: 12, fam: 9, tru: 3, loy: 2 }],
    ].filter((o) => nowYear() >= 1800);
    return jCard({
      tag: "Date",
      iconSrc: "emoji/1f48c.png",
      title: `${p.first}`,
      lead: `You're seeing ${p.first}. What do you do together?`,
      rows: [["Energy left", energy() + "/" + ENERGY]],
      choices: opts.map(([n, cost, en, g]) => [
        n + (cost ? ` (${money(Math.round(price(cost)))})` : ""),
        () => {
          const c = Math.round(price(cost));
          if ((state.money || 0) < c) return notice("Can't afford it", `${n} costs ${money(c)}.`, null, true);
          if (energy() < en) return notice("Tired", "You've done enough socializing this year.", null, true);
          if (c) state.money -= c;
          spend(en);
          gain(p, g, fxOf(p, "aff"));
          addMemory(p, `${n} together.`, 3);
          if (typeof renderStats === "function") renderStats();
          notice("Good date", `${p.first} had a good time.`, null, true);
        },
      ]).concat([["Not today", () => {}]]),
    });
  }

  function startDating(p) {
    if (!alive(p) || p.kind === "lover") return;
    const s = S();
    const age = ageOf(p);
    const src = p.src && p.src.first ? p.src : typeof makeLover === "function" ? makeLover({ ages: [age, age] }) : null;
    if (!src) return notice("Not now", "This isn't the moment for a relationship.", null, true);
    src.first = p.first;
    src.last = p.last;
    src.g = p.g;
    src.look = p.look;
    src.job = p.occ;
    src.ageOffset = age - (state.age || 20);
    src.rel = Math.round(cl(p.a.aff * 0.6 + p.a.tru * 0.25 + p.a.res * 0.15, 5, 95));
    src.main = !(state.lovers || []).some((l) => l.main);
    src.since = state.age;
    state.lovers = state.lovers || [];
    state.lovers.push(src);
    (state.friends || []).forEach((f, i) => { if (f.first === p.first && f.last === p.last) state.friends.splice(i, 1); });
    const oldId = p.id;
    delete s.p[p.id];
    p.id = pid("lover", p.first, p.last, p.born);
    p.kind = "lover";
    p.src = src;
    p.met = nowYear();
    s.p[p.id] = p;
    Object.keys(s.apps || {}).forEach((k) => (s.apps[k].m = (s.apps[k].m || []).filter((id) => id !== oldId && id !== p.id)));
    legacySrc("lover", p, src);
    addMemory(p, `You started dating after meeting on ${appById(p.flags.app) ? appById(p.flags.app).n : "a dating app"}.`, 4);
    return notice("Together", `You and ${p.first} are seeing each other now.`, null, true);
  }

  function post(appId, topic) {
    const app = appById(appId);
    if (!app || app.kind !== "social") return false;
    if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true);
    const st = appState(appId);
    const s = S();
    const reach = 2 + Math.round(s.rep.soc / 10 + ri(0, 8) + ((state.stats && state.stats.Looks) || 50) / 20 + ((state.art && state.art.fameOn && Number(state.art.fame)) || 0) / 100);
    st.f += reach;
    s.rep.soc = cl(s.rep.soc + 1);
    st.posts.unshift({ y: nowYear(), t: topic });
    if (st.posts.length > 20) st.posts.length = 20;
    Object.values(s.p).filter(alive).slice(0, 3).forEach((p) => gain(p, { fam: 1 }));
    return notice("Posted", `You posted about ${topic}. ${reach} people saw it.`, null, true);
  }

  function feedItems() {
    const people = Object.values(S().p).filter(alive).slice(0, 8);
    return people.map((p) => ({
      p: p.id,
      t: pick([
        `posted a photo of ${p.prefs.place}.`,
        `can't stop thinking about ${p.prefs.hobby}.`,
        `is tired of ${p.prefs.topic}.`,
        `started a new chapter: ${p.occ}.`,
        `is looking for someone to go ${p.prefs.hobby === "reading" ? "to a bookshop" : p.prefs.hobby} with.`,
      ]),
    }));
  }

  function likePost(p) {
    if (!alive(p)) return;
    gain(p, { aff: 1, fam: 1 });
    S().rep.soc = cl(S().rep.soc + 1);
    return notice("Liked", `You liked ${p.first}'s post.`, null, true);
  }

  // ---------------------------------------------------------------- boda por categorias
  function wedPlanOf(p) {
    const s = S();
    s.wed[p.id] = s.wed[p.id] || { y: nowYear(), pick: {} };
    const plan = s.wed[p.id];
    // por defecto lo sencillo: el hueco mas barato que exista en esta epoca
    for (const c of WED_CATS) {
      if (plan.pick[c.id] != null) continue;
      const i = wedOpts(c).findIndex((o) => !o.cost);
      plan.pick[c.id] = i < 0 ? 0 : i;
    }
    return plan;
  }
  function wedChoice(p, catId) {
    const c = wedCat(catId);
    const plan = wedPlanOf(p);
    const opts = wedOpts(c);
    const i = Math.min(plan.pick[catId] || 0, opts.length - 1);
    return { c, opts, i, o: opts[i] };
  }
  function wedTotal(p) {
    return WED_CATS.reduce((sum, c) => sum + Math.round(price(wedChoice(p, c.id).o.cost)), 0);
  }
  function wedGuests(p) {
    return wedChoice(p, "guests").o.guests || 0;
  }

  function wedScreen(p) {
    const plan = wedPlanOf(p);
    const total = wedTotal(p);
    const tier = total > Math.round(price(6000)) ? "the wedding of the season" : total > Math.round(price(1500)) ? "a wedding people will remember" : "a small, honest wedding";
    sTitle.textContent = "WEDDING";
    sBack.onclick = () => personScreen(p);
    sList.innerHTML =
      `<div class="row sm"><img src="${ICON("1f48d")}"><div class="t"><b>${esc(p.first)} & you</b><span>${esc(tier)} · ${wedGuests(p)} guests</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Total</b><span>${money(total)} (${money(Math.max(0, (state.money || 0) - total))} left after)</span></div></div>` +
      `<div class="sec">Plan it piece by piece</div>` +
      WED_CATS.map((c) => {
        const w = wedChoice(p, c.id);
        return `<div class="row" data-wc="${c.id}"><img src="${ICON(c.icon)}"><div class="t"><b>${esc(c.n)}</b><span>${esc(w.o.n)}${w.o.cost ? " · " + money(Math.round(price(w.o.cost))) : " · free"}</span></div>${CHEV_()}</div>`;
      }).join("") +
      `<div class="row" data-wb="1"><img src="${ICON("1f48d")}"><div class="t"><b>Book it and get married</b><span>Then choose the venue and honeymoon with ${esc(p.first)}</span></div>${DOTS_()}</div>` +
      `<div class="row sm dis"><div class="t"><b>Note</b><span>The reception is paid now; the venue and trip are paid in the next step.</span></div></div>`;
    sList.querySelectorAll("[data-wc]").forEach((r) => (r.onclick = () => wedPicker(p, r.dataset.wc)));
    const b = sList.querySelector("[data-wb]");
    if (b) b.onclick = () => bookWedding(p);
    screen.classList.add("open");
  }

  function wedPicker(p, catId) {
    const c = wedCat(catId);
    const opts = wedOpts(c);
    const plan = wedPlanOf(p);
    sTitle.textContent = c.n.toUpperCase();
    sBack.onclick = () => wedScreen(p);
    sList.innerHTML = `<div class="sec">${esc(c.n)}</div>` +
      opts.map((o, i) => `<div class="row" data-wo="${i}"><img src="${ICON(c.icon)}"><div class="t"><b>${esc(o.n)}${i === plan.pick[catId] ? " (chosen)" : ""}</b><span>${o.cost ? money(Math.round(price(o.cost))) : "Free"}${o.guests ? " · about " + o.guests + " guests" : ""}</span></div>${i === plan.pick[catId] ? CHEV_() : DOTS_()}</div>`).join("");
    sList.querySelectorAll("[data-wo]").forEach((r) => (r.onclick = () => {
      plan.pick[catId] = +r.dataset.wo;
      if (typeof play === "function") play("choice");
      wedScreen(p);
    }));
    screen.classList.add("open");
  }

  function bookWedding(p) {
    if (!alive(p)) return notice("Gone", "They're no longer here.", null, true);
    const total = wedTotal(p);
    if ((state.money || 0) < total) return notice("Can't afford it", `This wedding costs ${money(total)}.`, () => wedScreen(p), true);
    const s = S();
    state.money -= total;
    const grand = total > Math.round(price(6000)) ? 3 : total > Math.round(price(1500)) ? 2 : 1;
    s.rep.soc = cl(s.rep.soc + grand * 2);
    s.rep.com = cl(s.rep.com + grand);
    gain(p, { aff: 5, loy: 4, fam: 6, ten: -10 }, 1);
    addMemory(p, `You planned ${grand === 3 ? "an extravagant" : grand === 2 ? "a proper" : "a quiet"} wedding together.`, 5);
    const guests = Object.values(s.p).filter((o) => alive(o) && o.id !== p.id).slice(0, Math.min(wedGuests(p) || 2, 24));
    guests.forEach((g) => {
      gain(g, { aff: 3, fam: 4 });
      addMemory(g, `You went to your wedding.`, 4);
    });
    p.flags.wedPlan = { y: nowYear(), total, grand, guests: guests.map((g) => g.id) };
    s.news.unshift({ y: nowYear(), p: p.id, t: `You are preparing to marry ${p.first} ${p.last}.` });
    s.news = s.news.slice(0, 30);
    if (typeof renderStats === "function") renderStats();
    notice("Booked", `The reception is booked for ${money(total)}. ${p.first} is glowing.`, null, true);
    if (window.MARRIAGE && typeof window.MARRIAGE.weddingCard === "function" && p.src) {
      try { window.MARRIAGE.weddingCard(p.src); } catch (e) { /* el core decide */ }
    }
    return true;
  }

  // la boda la cierra el core: cuando state.spouse apunta a la pareja, se celebra
  function checkWedding() {
    const s = S();
    for (const p of Object.values(s.p)) {
      if (!p.flags || !p.flags.wedPlan || p.flags.wedDone) continue;
      if (state.spouse && p.src && state.spouse === p.src) {
        p.flags.wedDone = true;
        addMemory(p, `You married ${p.first} in ${nowYear()}.`, 6);
        s.news.unshift({ y: nowYear(), p: p.id, t: `You and ${p.first} ${p.last} were married.` });
        (p.flags.wedPlan.guests || []).forEach((id) => {
          const g = s.p[id];
          if (g) { gain(g, { aff: 2, fam: 2 }); addMemory(g, `You were at the wedding of ${p.first}.`, 3); }
        });
        s.rep.soc = cl(s.rep.soc + 3);
        s.news = s.news.slice(0, 30);
      }
    }
  }

  // ---------------------------------------------------------------- red profesional
  function proState() {
    const s = S();
    s.pro.mentor = s.pro.mentor || null;
    s.pro.asked = s.pro.asked == null ? -1 : s.pro.asked;
    s.pro.refY = s.pro.refY == null ? -1 : s.pro.refY;
    s.pro.boss = s.pro.boss || null;
    return s.pro;
  }

  function careerRep(delta) {
    try {
      if (window.FL_CAREER && window.FL_CAREER.addRep && state.job) return window.FL_CAREER.addRep(state.job, delta);
    } catch (e) { /* carrera sin pack */ }
    const c = (state.career = state.career || {});
    c.rep = c.rep || {};
    const f = (state.job && (state.job.c || state.job.field)) || "general";
    c.rep[f] = cl((c.rep[f] == null ? 20 : c.rep[f]) + delta);
    return c.rep[f];
  }

  // el jefe del core (career-life.js) pasa a ser una persona de tu circulo
  function syncWork() {
    const pro = proState();
    const j = state.job;
    if (!j || !j.cl || !j.cl.boss || !j.cl.boss.first) return;
    const b = j.cl.boss;
    const age = b.age || (state.age || 30) + 15;
    const isNew = !pro.boss;
    const p = ensure("work", { first: b.first, last: (b.full || "").split(" " ).slice(1).join(" "), g: b.g, look: b.look, rel: b.rel, job: "Your boss at " + (j.emp || "work") }, age, nowYear() - age);
    p.flags.boss = true;
    if (pro.boss !== p.id) {
      pro.boss = p.id;
      if (!p.mem || !p.mem.length) addMemory(p, `You started working for ${b.first}.`, 2);
    }
    if (isNew && b.rel != null) p.a.aff = cl(b.rel);
  }

  function mentorPool() {
    const pro = proState();
    return Object.values(S().p).filter((p) => alive(p) && p.id !== pro.boss && p.a.inf >= 45 && ageOf(p) >= (state.age || 20) + 5).sort((a, b) => b.a.inf - a.a.inf).slice(0, 6);
  }

  function askMentor(p) {
    if (!alive(p)) return notice("Gone", "You can't ask them anymore.", null, true);
    const pro = proState();
    if (pro.asked === nowYear()) return notice("Later", "You already got advice this year.", null, true);
    pro.asked = nowYear();
    pro.mentor = p.id;
    gain(p, { aff: 2, loy: 2, fam: 2 });
    const rep = careerRep(3 + Math.round(p.a.inf / 25));
    if (state.job) state.job.perf = cl((state.job.perf || 50) + ri(2, 5));
    addMemory(p, `You asked ${p.first} for advice about your career.`, 3);
    notice("Mentored", `${p.first} gave you advice. Reputation in your field: ${Math.round(rep)}.`, null, true);
  }

  function askReferral() {
    const pro = proState();
    if (!state.job || !state.job.cl) return notice("No job", "There's nobody to put in a good word for you right now.", null, true);
    if (pro.refY === nowYear()) return notice("Later", "You already asked for a referral this year.", null, true);
    pro.refY = nowYear();
    const contact = Object.values(S().p).filter(alive).sort((a, b) => b.a.inf - a.a.inf)[0];
    if (!contact || contact.a.inf < 35) return notice("No contacts", "Nobody in your circle has the right connections yet.", null, true);
    const ok = rnd() < 0.25 + contact.a.inf / 200 + (contact.a.aff || 0) / 300;
    if (!ok) return notice("Not this time", `${contact.first} couldn't help right now.`, null, true);
    gain(contact, { loy: 2 });
    const rep = careerRep(2 + Math.round(contact.a.inf / 30));
    notice("Good word", `${contact.first} put in a good word. Reputation: ${Math.round(rep)}.`, null, true);
    try { if (window.FL_CAREER && window.FL_CAREER._headhunter && rep > 70 && rnd() < 0.35) window.FL_CAREER._headhunter(state.job, state.job.cl, true); } catch (e) { /* sin oferta */ }
  }

  function introduceContacts() {
    const pool = Object.values(S().p).filter(alive);
    let a = null, b = null;
    for (const p of pool) {
      if (!a) { a = p; continue; }
      if (b) break;
      if (!(a.links || {})[p.id]) b = p;
    }
    if (!a || !b) return notice("Nobody new", "Everyone you know already knows each other.", null, true);
    a.links = a.links || {};
    b.links = b.links || {};
    a.links[b.id] = "friend";
    b.links[a.id] = "friend";
    gain(a, { aff: 2, fam: 2 });
    gain(b, { aff: 2, fam: 2 });
    S().rep.pro = cl(S().rep.pro + 2);
    notice("Introduced", `${a.first} and ${b.first} have met. Your network is a little tighter.`, null, true);
  }

  // ---------------------------------------------------------------- mundo NPC-NPC
  function linkOf(a, b) {
    return (a.links || {})[b.id] || null;
  }
  const hasPartner = (p) => Object.values(p.links || {}).includes("partner");
  function linkBoth(a, b, kind) {
    a.links = a.links || {};
    b.links = b.links || {};
    a.links[b.id] = kind;
    b.links[a.id] = kind;
  }
  function unlinkBoth(a, b) {
    if (a.links) delete a.links[b.id];
    if (b.links) delete b.links[a.id];
  }

  // simulacion entre NPCs: amistades, rupturas, romances, envidias y rumores
  function npcWorld(people, y) {
    const s = S();
    const ev = [];
    if (people.length < 2) return ev;
    for (let i = 0; i < 22; i++) {
      const a = pick(people);
      const b = pick(people);
      if (!a || !b || a.id === b.id) continue;
      const da = ageOf(a), db = ageOf(b);
      if (Math.abs(da - db) > 18) continue;
      const link = linkOf(a, b);
      const kids = da < 16 || db < 16;
      if (!link) {
        if (kids) continue;
        const compat = 1 - Math.abs(a.a.cmp - b.a.cmp) / 120;
        const r = rnd();
        if (r < 0.1 * compat) {
          if (a.a.cmp < 35 && b.a.cmp < 35 && rnd() < 0.3) {
            linkBoth(a, b, "rival");
            ev.push({ p: a.id, t: `${a.first} and ${b.first} can't stand each other.` });
          } else {
            linkBoth(a, b, "friend");
            a.a.inf = cl(a.a.inf + 1);
            ev.push({ p: a.id, t: `${a.first} and ${b.first} became friends.` });
          }
        } else if (r < 0.115 && !hasPartner(a) && !hasPartner(b) && da >= 18 && db >= 18) {
          linkBoth(a, b, "partner");
          ev.push({ p: a.id, t: `${a.first} and ${b.first} are seeing each other.` });
          if (a.a.aff > 50) addMemory(a, `${a.first} is seeing ${b.first}.`, 2);
        }
      } else if (link === "friend" && rnd() < 0.04) {
        unlinkBoth(a, b);
        ev.push({ p: a.id, t: `${a.first} and ${b.first} drifted apart.` });
      } else if (link === "partner" && rnd() < 0.07) {
        unlinkBoth(a, b);
        ev.push({ p: a.id, t: `${a.first} and ${b.first} broke up.` });
      } else if (link === "rival" && rnd() < 0.05) {
        unlinkBoth(a, b);
        ev.push({ p: a.id, t: `${a.first} and ${b.first} buried the hatchet.` });
      }
    }
    // un rumor: alguien habla de ti segun lo que siente
    const tellers = people.filter((p) => p.a.aff > 20 && p.a.aff < 80);
    const teller = pick(tellers);
    if (teller && rnd() < 0.4) {
      const good = teller.a.loy > 45 && teller.a.aff > 45;
      if (good) s.rep.soc = cl(s.rep.soc + 1);
      else s.rep.com = cl(s.rep.com - 1);
      ev.push({ p: teller.id, t: good ? `${teller.first} has been saying good things about you.` : `${teller.first} has been telling people you've changed.` });
    }
    // drama en los grupos
    Object.values(s.groups).forEach((g) => {
      if (g.members.length < 2 || rnd() > 0.25) return;
      const two = g.members.map((id) => s.p[id]).filter(alive);
      const a = pick(two), b = pick(two);
      if (!a || !b || a.id === b.id) return;
      if (linkOf(a, b) === "rival") {
        g.rep = cl(g.rep - 2);
        ev.push({ p: a.id, t: `${a.first} and ${b.first} fought at ${g.name}.` });
      } else {
        g.rep = cl(g.rep + 1);
        ev.push({ p: a.id, t: `${g.name} had a good year.` });
      }
      if (rnd() < 0.12 && g.members.length > 2) {
        const out = pick(g.members);
        g.members = g.members.filter((id) => id !== out);
        ev.push({ p: out, t: `${s.p[out] ? s.p[out].first : "Someone"} left ${g.name}.` });
      }
    });
    return ev;
  }

  // invitaciones que llegan de la vida de los demas
  function inviteAction(inv, how) {
    const s = S();
    s.invites = s.invites.filter((x) => x !== inv);
    const p = s.p[inv.who];
    if (!p) return;
    if (how === "go") {
      const c = Math.round(price(120));
      if ((state.money || 0) < c) return notice("Can't afford it", `A gift would cost ${money(c)}.`, null, true);
      state.money -= c;
      gain(p, { aff: 5, loy: 3, fam: 3 });
      addMemory(p, `You went to their ${inv.type}.`, 4);
      if (typeof renderStats === "function") renderStats();
      return notice("There for them", `You showed up for ${p.first}. (${money(c)})`, null, true);
    }
    if (how === "gift") {
      const c = Math.round(price(80));
      if ((state.money || 0) < c) return notice("Can't afford it", `A gift would cost ${money(c)}.`, null, true);
      state.money -= c;
      gain(p, { aff: 3, loy: 1 });
      addMemory(p, `You sent a gift for their ${inv.type}.`, 3);
      if (typeof renderStats === "function") renderStats();
      return notice("Gift sent", `${p.first} appreciated it. (${money(c)})`, null, true);
    }
    gain(p, { aff: -2 });
    notice("Declined", `You didn't go to ${p.first}'s ${inv.type}.`, null, true);
  }

  // ---------------------------------------------------------------- UI
  const CHEV_ = () => (typeof CHEV !== "undefined" && CHEV ? CHEV : "");
  const DOTS_ = () => (typeof DOTS !== "undefined" && DOTS ? DOTS : "");
  const ICON = (c) => `emoji/${c}.png`;
  const mood = (p) => (p.a.aff < 25 ? "sad" : p.a.aff < 45 ? "angry" : "happy");

  function html(p) {
    const occ = occOf(p);
    return `<div class="row sm" data-slp="${esc(p.id)}"><i class="slf" data-slfi="${esc(p.id)}"></i><div class="t"><b>${esc(nameOf(p))} <em>(${esc(stageOf(p))}${p.dead ? ", dead" : ""})</em></b><span>${esc(typeName(p))}${occ ? " · " + esc(occ) : ""}</span></div>${CHEV_()}</div>`;
  }
  const barW = (v) => Math.max(2, Math.round(v || 0));

  function personScreen(p) {
    if (!p) return;
    const y = nowYear();
    const traitTxt = (p.traits || []).map((t) => TRAIT_NAME[t] || t).join(", ");
    const sp = p.src || (state.lovers || []).find((l) => l.first === p.first && l.last === p.last) || null;
    sTitle.textContent = "PERSON";
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "";
    sBack.onclick = open;
    sList.innerHTML =
      `<div class="row sm"><i class="slf" data-slfi="${esc(p.id)}"></i><div class="t"><b>${esc(nameOf(p))}</b><span>Age ${ageOf(p)}${occOf(p) ? " · " + esc(occOf(p)) : ""}${p.city ? " · " + esc(p.city) : ""}</span></div></div>` +
      `<div class="sec">Relationship</div>` +
      `<div class="row sm"><img src="${ICON("1f465")}"><div class="t"><b>${stageOf(p)}</b><span>${esc(typeName(p))} since ${p.met}${p.dead ? " · deceased" : ""}</span></div></div>` +
      [["Affection", "aff"], ["Trust", "tru"], ["Respect", "res"], ["Familiarity", "fam"], ["Loyalty", "loy"], ["Compatibility", "cmp"], ["Communication", "com"], ["Reliability", "rel"], ["Tension", "ten"], ["Influence", "inf"]]
        .map(([n, k]) => `<div class="row sm"><div class="t"><b>${n}</b><div class="rel"><i><u style="width:${barW(p.a[k])}%;background:${k === "ten" ? "#c0392b" : "var(--accent,#4a90d9)"}"></u></i><span style="float:right">${Math.round(p.a[k])}</span></div></div></div>`)
        .join("") +
      `<div class="sec">Who they are</div>` +
      `<div class="row sm"><img src="${ICON("1f4a1")}"><div class="t"><b>Personality</b><span>${esc(traitTxt)}</span></div></div>` +
      `<div class="row sm"><img src="${ICON("1f3b5")}"><div class="t"><b>Interests</b><span>${esc(p.prefs.topic)}, ${esc(p.prefs.hobby)} · likes ${esc(p.prefs.place)}</span></div></div>` +
      `<div class="row sm"><img src="${ICON("1f4bc")}"><div class="t"><b>Ambition</b><span>Wants to ${esc(p.prefs.goal)}</span></div></div>` +
      (p.links && Object.keys(p.links).length
        ? `<div class="row sm"><img src="${ICON("1f91d")}"><div class="t"><b>Their own circle</b><span>${esc(Object.keys(p.links).filter((id) => S().p[id]).map((id) => S().p[id].first).slice(0, 4).join(", "))}</span></div></div>`
        : "") +
      `<div class="sec">Talk (${energy()} left this year)</div>` +
      `<div class="row" data-sla="talk"><img src="${ICON("1f4ac")}"><div class="t"><b>Talk</b><span>${samePlace(p) ? "In person" : "From a distance"} about ${esc(p.prefs.topic)}</span></div>${DOTS_()}</div>` +
      (commOk("visit", p) ? `<div class="row" data-sla="visit"><img src="${ICON("1f465")}"><div class="t"><b>Visit</b><span>Spend the afternoon together</span></div>${DOTS_()}</div>` : "") +
      `<div class="row" data-sla="deep"><img src="${ICON("1f4a1")}"><div class="t"><b>Deep conversation</b><span>Trust and respect, or an argument</span></div>${DOTS_()}</div>` +
      (p.kind === "friend" ? `<div class="row" data-sla="checkin"><img src="${ICON("1f4ac")}"><div class="t"><b>Check in</b><span>Find out how ${esc(p.first)} is really doing</span></div>${DOTS_()}</div>` : "") +
      `<div class="row" data-sla="help"><img src="${ICON("1f91d")}"><div class="t"><b>Help them out</b><span>Money and time, but loyalty lasts</span></div>${DOTS_()}</div>` +
      (p.kind === "match" ? `<div class="row" data-sla="date"><img src="${ICON("1f48c")}"><div class="t"><b>Ask them out</b><span>Coffee, dinner or a weekend away</span></div>${DOTS_()}</div>` : "") +
      (p.kind === "match" ? `<div class="row" data-sla="start"><img src="${ICON("2764-fe0f")}"><div class="t"><b>Start dating</b><span>Make it official</span></div>${DOTS_()}</div>` : "") +
      (p.kind === "lover" && state.age >= 18 && ageOf(p) >= 18
        ? sp && (sp.married || state.spouse === sp)
          ? `<div class="row" data-sla="divorce"><img src="${ICON("1f494")}"><div class="t"><b>Divorce</b><span>End your marriage to ${esc(p.first)}</span></div>${DOTS_()}</div>`
          : sp && sp.bride
            ? `<div class="row" data-sla="wed"><img src="${ICON("1f48d")}"><div class="t"><b>${p.flags.wedPlan && !p.flags.wedDone ? "Go back to the wedding plan" : "Plan the wedding"}</b><span>Guests, food, music, rings and more</span></div>${DOTS_()}</div>`
            : `<div class="row" data-sla="propose"><img src="${ICON("1f48d")}"><div class="t"><b>Propose</b><span>Ask ${esc(p.first)} to marry you</span></div>${DOTS_()}</div>`
        : "") +
      (y - (p.seen || y) >= 3 ? `<div class="row" data-sla="reconnect"><img src="${ICON("1f4dc")}"><div class="t"><b>Reconnect</b><span>It's been ${y - (p.seen || y)} years</span></div>${DOTS_()}</div>` : "") +
      `<div class="row" data-sla="gift"><img src="${ICON("1f381")}"><div class="t"><b>Give a gift</b><span>${giftList().length} kinds available in ${y}</span></div>${DOTS_()}</div>` +
      `<div class="row" data-sla="intro"><img src="${ICON("1f465")}"><div class="t"><b>Ask for an introduction</b><span>Meet someone from their circle</span></div>${DOTS_()}</div>` +
      (p.a.ten >= 40 || p.flags.conflict ? `<div class="row" data-sla="conflict"><img src="${ICON("1f4a1")}"><div class="t"><b>Clear the air</b><span>${esc(p.flags.conflict || "there's tension between you")}</span></div>${DOTS_()}</div>` : "") +
      `\n<div class="sec">Memories</div>` +
      (memories(p, 8).length
        ? memories(p, 8).map((m) => `<div class="row sm"><img src="${ICON("1f4c5")}"><div class="t"><b>${m.y}</b><span>${esc(m.t)}</span></div></div>`).join("")
        : `<div class="row sm dis"><img src="${ICON("1f4c5")}"><div class="t"><b>Nothing yet</b><span>Shared history builds over time</span></div></div>`);
    sList.querySelectorAll("i.slf").forEach((el) => {
      const q = S().p[el.dataset.slfi];
      if (q && q.look && typeof npcFace === "function") el.replaceWith(npcFace(q.look, q.g, ageOf(q), mood(q), "face"));
    });
    sList.querySelectorAll("[data-sla]").forEach((row) => {
      const a = row.dataset.sla;
      row.onclick = () => {
        if (typeof play === "function") play("choice");
        if (a === "gift") return giftPicker(p);
        if (a === "intro") { if (!spend(1)) return notice("Tired", "You've done enough socializing this year.", null, true); introduce(p); return personScreen(p); }
        if (a === "conflict") return conflict(p);
        if (a === "date") return dateCard(p);
        if (a === "start") { startDating(p); return open(); }
        if (a === "wed") return wedScreen(p);
        if (a === "propose") {
          if (sp && window.MARRIAGE && typeof MARRIAGE.proposeCard === "function") MARRIAGE.proposeCard(sp);
          else notice("Not now", "You can't propose right now.", null, true);
          return;
        }
        if (a === "divorce") {
          if (sp && window.MARRIAGE && typeof MARRIAGE.divorce === "function") MARRIAGE.divorce(sp);
          else notice("Not now", "You can't divorce right now.", null, true);
          return;
        }
        if (a === "checkin") {
          const src = p.src;
          if (src && typeof window.checkInFriend === "function") {
            window.checkInFriend(src, p);
            personScreen(p);
            return;
          }
          return notice("Not possible", "You can't check in with them right now.", null, true);
        }
        const r = act(p, a);
        personScreen(p);
        return r;
      };
    });
    screen.classList.add("open");
  }

  function giftPicker(p) {
    const list = giftList();
    const rows = list
      .map((g) => `<div class="row" data-gf="${g.id}"><img src="${ICON(g.icon)}"><div class="t"><b>${esc(g.n)}</b><span>${g.p ? money(Math.round(price(g.p))) : "Free"}${g.tags.some((t) => t === p.prefs.topic || t === p.prefs.hobby || t === p.prefs.style) ? " · suits them" : ""}</span></div>${DOTS_()}</div>`)
      .join("");
    sTitle.textContent = "GIFT";
    sBack.onclick = () => personScreen(p);
    sList.innerHTML = `<div class="row sm"><div class="t"><b>For ${esc(p.first)}</b><span>They like ${esc(p.prefs.topic)}, ${esc(p.prefs.hobby)}, ${esc(p.prefs.style)} things.</span></div></div><div class="sec">Gifts available in ${nowYear()}</div>` + rows;
    sList.querySelectorAll("[data-gf]").forEach((r) => (r.onclick = () => { gift(p, r.dataset.gf); personScreen(p); }));
    screen.classList.add("open");
  }

  function socialRowsHTML() {
    const s = S();
    ensureAll();
    try { syncWork(); } catch (e) { /* sin jefe que mostrar */ }
    checkWedding();
    const people = Object.values(s.p).filter(alive);
    const byKind = (k) => people.filter((p) => p.kind === k);
    people.sort((a, b) => b.a.aff - a.a.aff);
    const family = byKind("family");
    const friends = byKind("friend");
    const work = byKind("work");
    const lovers = byKind("lover");
    const rivals = people.filter((p) => p.kind === "rival");
    const circle = people.filter((p) => p.kind !== "rival" && p.kind !== "match");
    const groups = Object.values(s.groups);
    const news = (s.news || []).slice(0, 8);
    const invites = (s.invites || []).filter((i) => s.p[i.who] && i.y >= nowYear() - 2).slice(0, 3);
    return (
      `<div class="sec" data-sl-inline="1">Social</div>` +
      `<div class="row sm"><img src="${ICON("1f4c8")}"><div class="t"><b>Social standing</b><span>Community ${Math.round(s.rep.com)} · Professional ${Math.round(s.rep.pro)} · Social ${Math.round(s.rep.soc)}</span></div></div>` +
      `<div class="row sm"><img src="${ICON("1f465")}"><div class="t"><b>${circle.length} people in your circle</b><span>${energy()} social actions left this year</span></div></div>` +
      (lovers.length ? `<div class="sec">Partners</div>` + lovers.map(html).join("") : "") +
      (family.length ? `<div class="sec">Family</div>` + family.map(html).join("") : "") +
      (friends.length ? `<div class="sec">Friends</div>` + friends.map(html).join("") : "") +
      (work.length ? `<div class="sec">Work</div>` + work.map(html).join("") : "") +
      (rivals.length ? `<div class="sec">Rivals</div>` + rivals.map(html).join("") : "") +
      (circle.length ? "" : `<div class="row sm dis"><img src="${ICON("1f465")}"><div class="t"><b>Nobody yet</b><span>Make friends at school, work or around town</span></div></div>`) +
      `<div class="sec">Social groups</div>` +
      (groups.length ? groups.map((g) => `<div class="row" data-slg="${esc(g.id)}"><img src="${ICON("1f465")}"><div class="t"><b>${esc(g.name)} <em>(${g.members.length})</em></b><span>Since ${g.since} · ${esc(g.place)}</span></div>${CHEV_()}</div>`).join("") : `<div class="row sm dis"><img src="${ICON("1f465")}"><div class="t"><b>No groups</b><span>Gather your friends into a circle</span></div></div>`) +
      `<div class="row" data-sln="group"><img src="${ICON("1f6cb-fe0f")}"><div class="t"><b>Start a group</b><span>School friends, work circle, club...</span></div>${DOTS_()}</div>` +
      (invites.length ? `<div class="sec">Invitations</div>` + invites.map((i) => {
        const p = s.p[i.who];
        return `<div class="row" data-sli="${esc(i.who)}"><img src="${ICON("1f48c")}"><div class="t"><b>${esc(p.first)} ${esc(p.last)}</b><span>Invited you to their ${esc(i.type)}</span></div>${CHEV_()}</div>`;
      }).join("") : "") +
      `<div class="sec">Apps & social</div>` +
      `<div class="row" data-sln="apps"><img src="${ICON("1f4f1")}"><div class="t"><b>Apps & Social</b><span>Dating apps, timelines and followers</span></div>${CHEV_()}</div>` +
      `<div class="row" data-sln="pro"><img src="${ICON("1f4bc")}"><div class="t"><b>Professional network</b><span>Mentors, referrals and contacts</span></div>${CHEV_()}</div>` +
      `<div class="sec">News about people you know</div>` +
      (news.length ? news.map((n) => `<div class="row sm"><img src="${ICON("1f4c5")}"><div class="t"><b>${n.y}</b><span>${esc(n.t)}</span></div></div>`).join("") : `<div class="row sm dis"><img src="${ICON("1f4c5")}"><div class="t"><b>Quiet year</b><span>Nothing has reached you yet</span></div></div>`) +
      `<div class="row" data-sln="journal"><img src="${ICON("1f58b-fe0f")}"><div class="t"><b>Journal</b><span>Every memory with the people in your life</span></div>${CHEV_()}</div>` +
      `<div class="row" data-sln="network"><img src="${ICON("1f5fa-fe0f")}"><div class="t"><b>Network</b><span>Who knows whom</span></div>${CHEV_()}</div>`
    );
  }

  function bindSocialRows(root) {
    root.querySelectorAll("i.slf").forEach((el) => {
      const q = S().p[el.dataset.slfi];
      if (q && q.look && typeof npcFace === "function") el.replaceWith(npcFace(q.look, q.g, ageOf(q), mood(q), "face"));
    });
    root.querySelectorAll("[data-slp]").forEach((r) => (r.onclick = () => {
      if (typeof play === "function") play("choice");
      const p = S().p[r.dataset.slp];
      if (!p) return;
      if (p.kind === "rival") return rival(p);
      personScreen(p);
    }));
    root.querySelectorAll("[data-slg]").forEach((r) => (r.onclick = () => groupScreen(r.dataset.slg)));
    const gbtn = root.querySelector("[data-sln='group']");
    if (gbtn) gbtn.onclick = groupPicker;
    const jbtn = root.querySelector("[data-sln='journal']");
    if (jbtn) jbtn.onclick = journal;
    const nbtn = root.querySelector("[data-sln='network']");
    if (nbtn) nbtn.onclick = network;
    const abtn = root.querySelector("[data-sln='apps']");
    if (abtn) abtn.onclick = appsScreen;
    const pbtn = root.querySelector("[data-sln='pro']");
    if (pbtn) pbtn.onclick = proScreen;
    root.querySelectorAll("[data-sli]").forEach((r) => (r.onclick = () => inviteScreen(r.dataset.sli)));
  }

  function open() {
    ensureAll();
    sTitle.textContent = "SOCIAL LIFE";
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "";
    sBack.onclick = () => {
      if (typeof openRelationships === "function") return openRelationships();
      screen.classList.remove("open");
    };
    sList.innerHTML = socialRowsHTML();
    bindSocialRows(sList);
    screen.classList.add("open");
  }

  function inviteScreen(who) {
    const s = S();
    const inv = (s.invites || []).find((i) => i.who === who);
    const p = s.p[who];
    if (!inv || !p) return open();
    sTitle.textContent = "INVITATION";
    sBack.onclick = open;
    sList.innerHTML =
      `<div class="row sm"><img src="${ICON("1f48c")}"><div class="t"><b>${esc(p.first)} ${esc(p.last)}</b><span>Their ${esc(inv.type)} · ${inv.y}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Why you</b><span>${p.a.aff >= 60 ? "You're one of the people they want there." : "They thought of you."}</span></div></div>` +
      `<div class="row" data-iv="go"><img src="${ICON("1f389")}"><div class="t"><b>Go and bring a gift</b><span>${money(Math.round(price(120)))} · they'll remember it</span></div>${DOTS_()}</div>` +
      `<div class="row" data-iv="gift"><img src="${ICON("1f381")}"><div class="t"><b>Send a gift</b><span>${money(Math.round(price(80)))} · polite and distant</span></div>${DOTS_()}</div>` +
      `<div class="row" data-iv="no"><img src="${ICON("1f464")}"><div class="t"><b>Don't go</b><span>They'll notice</span></div>${DOTS_()}</div>`;
    sList.querySelectorAll("[data-iv]").forEach((r) => (r.onclick = () => {
      if (typeof play === "function") play("choice");
      inviteAction(inv, r.dataset.iv);
      open();
    }));
    screen.classList.add("open");
  }

  function groupPicker() {
    const s = S();
    const types = GROUP_TYPES.filter((t) => nowYear() >= t.since);
    sTitle.textContent = "GROUPS";
    sBack.onclick = open;
    sList.innerHTML = `<div class="sec">What kind of circle?</div>` +
      types.map((t) => `<div class="row" data-gt="${t.id}"><img src="${ICON("1f465")}"><div class="t"><b>${t.n}</b><span>Up to ${t.max} people${t.since > 1800 ? " · since " + t.since : ""}</span></div>${DOTS_()}</div>`).join("");
    sList.querySelectorAll("[data-gt]").forEach((r) => (r.onclick = () => {
      const members = Object.values(s.p).filter((p) => p.kind !== "rival" && (r.dataset.gt !== "school" || ageOf(p) <= 25)).slice(0, 4).map((p) => p.id);
      const id = createGroup(r.dataset.gt, members);
      if (!id) return notice("Not yet", "That kind of group doesn't exist in this era.", null, true);
      notice("Group started", "Your circle has a name now.", null, true);
      groupScreen(id);
    }));
    screen.classList.add("open");
  }

  function groupScreen(gid) {
    const s = S();
    const g = s.groups[gid];
    if (!g) return open();
    sTitle.textContent = "GROUP";
    sBack.onclick = open;
    sList.innerHTML =
      `<div class="row sm"><img src="${ICON("1f465")}"><div class="t"><b>${esc(g.name)}</b><span>Since ${g.since} · meets at ${esc(g.place)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Reputation</b><div class="rel"><i><u style="width:${barW(g.rep)}%;background:var(--accent,#4a90d9)"></u></i><span style="float:right">${Math.round(g.rep)}</span></div></div></div>` +
      `<div class="row sm"><div class="t"><b>Common interests</b><span>${esc((g.topics || []).join(", "))}</span></div></div>` +
      `<div class="sec">Members</div>` +
      (g.members.length ? g.members.map((id) => s.p[id]).filter(Boolean).map(html).join("") : `<div class="row sm dis"><div class="t"><b>Empty</b><span>Invite people you know</span></div></div>`) +
      `<div class="row" data-gb="gather"><img src="${ICON("1f37b")}"><div class="t"><b>Organize a gathering</b><span>Costs money, raises the group</span></div>${DOTS_()}</div>` +
      `<div class="row" data-gb="invite"><img src="${ICON("1f4dc")}"><div class="t"><b>Invite someone</b><span>Add a friend to the group</span></div>${DOTS_()}</div>` +
      `<div class="row" data-gb="leave"><img src="${ICON("1f464")}"><div class="t"><b>Leave the group</b><span>Walk away</span></div>${DOTS_()}</div>`;
    sList.querySelectorAll("[data-slp]").forEach((r) => (r.onclick = () => personScreen(s.p[r.dataset.slp])));
    sList.querySelectorAll("i.slf").forEach((el) => {
      const q = s.p[el.dataset.slfi];
      if (q && q.look && typeof npcFace === "function") el.replaceWith(npcFace(q.look, q.g, ageOf(q), mood(q), "face"));
    });
    sList.querySelectorAll("[data-gb]").forEach((r) => (r.onclick = () => {
      const a = r.dataset.gb;
      if (a === "gather") {
        const cost = Math.round(price(200 + g.members.length * 60));
        if ((state.money || 0) < cost) return notice("Can't afford it", `A gathering costs ${money(cost)}.`, null, true);
        state.money -= cost; g.rep = cl(g.rep + 6);
        g.members.forEach((id) => s.p[id] && gain(s.p[id], { aff: 2, fam: 3 }));
        g.log.unshift({ y: nowYear(), t: "A gathering at " + g.place });
        if (typeof renderStats === "function") renderStats();
        notice("Good night", `The ${g.name} had a great time.`, null, true);
        groupScreen(gid);
      } else if (a === "invite") {
        const outside = Object.values(s.p).filter((p) => p.kind !== "rival" && !g.members.includes(p.id));
        const who = outside[0];
        if (!who) return notice("Nobody", "Everyone you know is already in.", null, true);
        groupAdd(gid, who);
        notice("Invited", `${who.first} joined ${g.name}.`, null, true);
        groupScreen(gid);
      } else {
        delete s.groups[gid];
        notice("Left", `You left ${g.name}.`, null, true);
        open();
      }
    }));
    screen.classList.add("open");
  }

  function journal() {
    const s = S();
    const all = [];
    Object.values(s.p).forEach((p) => (p.mem || []).forEach((m) => all.push({ ...m, who: `${p.first} ${p.last}` })));
    all.sort((a, b) => b.imp - a.imp || b.y - a.y);
    sTitle.textContent = "JOURNAL";
    sBack.onclick = open;
    sList.innerHTML = all.length
      ? all.slice(0, 40).map((m) => `<div class="row sm"><img src="${ICON("1f4c5")}"><div class="t"><b>${m.y} · ${esc(m.who)}</b><span>${esc(m.t)}</span></div></div>`).join("")
      : `<div class="row sm dis"><div class="t"><b>Empty</b><span>Spend time with people first</span></div></div>`;
    screen.classList.add("open");
  }

  function network() {
    const s = S();
    const people = Object.values(s.p).filter(alive).sort((a, b) => (b.a.inf + b.a.aff) - (a.a.inf + a.a.aff));
    sTitle.textContent = "NETWORK";
    sBack.onclick = open;
    sList.innerHTML = `<div class="sec">Best connected</div>` +
      (people.length
        ? people.slice(0, 12).map((p) => {
            const links = Object.keys(p.links || {}).map((id) => (s.p[id] ? s.p[id].first : "someone")).slice(0, 3);
            return `<div class="row sm" data-slp="${esc(p.id)}"><img src="${ICON("1f91d")}"><div class="t"><b>${esc(p.first)} ${esc(p.last)} <em>(influence ${Math.round(p.a.inf)})</em></b><span>${links.length ? "Knows " + esc(links.join(", ")) : "Keeps to themselves"}</span></div>${CHEV_()}</div>`;
          }).join("")
        : `<div class="row sm dis"><div class="t"><b>Nobody</b><span>Your network grows with your circle</span></div></div>`);
    sList.querySelectorAll("[data-slp]").forEach((r) => (r.onclick = () => personScreen(s.p[r.dataset.slp])));
    screen.classList.add("open");
  }

  // ---------------------------------------------------------------- pantallas: apps
  function appsScreen() {
    const s = S();
    const list = appsFor();
    sTitle.textContent = "APPS & SOCIAL";
    sBack.onclick = open;
    sList.innerHTML =
      `<div class="row sm"><img src="${ICON("1f4f1")}"><div class="t"><b>${list.length} platforms exist in ${nowYear()}</b><span>Dating and social life, the way the era allows</span></div></div>` +
      `<div class="sec">Dating</div>` +
      list.filter((a) => a.kind === "date").map((a) => {
        const st = appState(a.id);
        return `<div class="row" data-app="${a.id}"><img src="${ICON(a.icon)}"><div class="t"><b>${esc(a.n)}</b><span>${esc(a.d)}${st.m.length ? " · " + st.m.length + " matches" : ""}</span></div>${CHEV_()}</div>`;
      }).join("") +
      `<div class="sec">Social</div>` +
      list.filter((a) => a.kind === "social").map((a) => {
        const st = appState(a.id);
        return `<div class="row" data-app="${a.id}"><img src="${ICON(a.icon)}"><div class="t"><b>${esc(a.n)}</b><span>${st.f ? st.f + " followers" : esc(a.d)}</span></div>${CHEV_()}</div>`;
      }).join("") +
      (list.length ? "" : `<div class="row sm dis"><div class="t"><b>Nothing yet</b><span>Come back when the world catches up</span></div></div>`);
    sList.querySelectorAll("[data-app]").forEach((r) => (r.onclick = () => appScreen(r.dataset.app)));
    screen.classList.add("open");
  }

  function appScreen(appId) {
    const app = appById(appId);
    if (!app || nowYear() < app.since) return appsScreen();
    const st = appState(appId);
    sTitle.textContent = app.n.toUpperCase();
    sBack.onclick = appsScreen;
    if (app.kind === "social") {
      const feed = feedItems();
      sList.innerHTML =
        `<div class="row sm"><img src="${ICON(app.icon)}"><div class="t"><b>${st.f} followers</b><span>Social standing ${Math.round(S().rep.soc)} · ${energy()} actions left this year</span></div></div>` +
        `<div class="row" data-post="1"><img src="${ICON("1f4dd")}"><div class="t"><b>Write a post</b><span>Grow your following, one thought at a time</span></div>${DOTS_()}</div>` +
        `<div class="sec">Your recent posts</div>` +
        (st.posts.length ? st.posts.slice(0, 5).map((q) => `<div class="row sm"><div class="t"><b>${q.y}</b><span>${esc(q.t)}</span></div></div>`).join("") : `<div class="row sm dis"><div class="t"><b>Nothing posted</b><span>Say something</span></div></div>`) +
        `<div class="sec">Feed</div>` +
        (feed.length ? feed.map((it) => {
          const p = S().p[it.p];
          return `<div class="row" data-fp="${esc(it.p)}"><img src="${ICON(app.icon)}"><div class="t"><b>${esc(p ? p.first : "Someone")}</b><span>${esc(it.t)}</span></div>${DOTS_()}</div>`;
        }).join("") : `<div class="row sm dis"><div class="t"><b>Quiet</b><span>Nobody has posted yet</span></div></div>`);
      const pb = sList.querySelector("[data-post]");
      if (pb) pb.onclick = () => postPicker(appId);
      sList.querySelectorAll("[data-fp]").forEach((r) => (r.onclick = () => {
        likePost(S().p[r.dataset.fp]);
        appScreen(appId);
      }));
    } else {
      const cands = candidates(appId);
      sList.innerHTML =
        `<div class="row sm"><img src="${ICON(app.icon)}"><div class="t"><b>${cands.length} people to look at</b><span>${energy()} actions left this year${st.m.length ? " · " + st.m.length + " matches" : ""}</span></div></div>` +
        (cands.length ? cands.map((p) => {
          const matched = st.m.includes(p.id);
          return `<div class="row" data-cand="${esc(p.id)}"><img src="${ICON(app.icon)}"><div class="t"><b>${esc(p.first)} ${esc(p.last)}, ${ageOf(p)}</b><span>${esc(p.occ)}${matched ? " · matched" : ""} · compatibility ${Math.round(p.a.cmp)}</span></div>${CHEV_()}</div>`;
        }).join("") : `<div class="row sm dis"><div class="t"><b>Nobody new</b><span>Try again next year</span></div></div>`) +
        (st.m.length ? `<div class="sec">Matches</div>` + st.m.map((id) => S().p[id]).filter(alive).map((p) => `<div class="row" data-cand="${esc(p.id)}"><img src="${ICON("1f48c")}"><div class="t"><b>${esc(p.first)} ${esc(p.last)}</b><span>${stageOf(p)} · ask them out</span></div>${CHEV_()}</div>`).join("") : "");
      sList.querySelectorAll("[data-cand]").forEach((r) => (r.onclick = () => candScreen(r.dataset.cand, appId)));
    }
    screen.classList.add("open");
  }

  function candScreen(id, appId) {
    const p = S().p[id];
    if (!alive(p)) return appScreen(appId);
    const st = appState(appId);
    const matched = st.m.includes(p.id) || p.kind === "lover";
    sTitle.textContent = matched ? "MATCH" : "PROFILE";
    sBack.onclick = () => appScreen(appId);
    sList.innerHTML =
      `<div class="row sm"><i class="slf" data-slfi="${esc(p.id)}"></i><div class="t"><b>${esc(p.first)} ${esc(p.last)}, ${ageOf(p)}</b><span>${esc(p.occ)}${p.city ? " · " + esc(p.city) : ""}</span></div></div>` +
      `<div class="row sm"><img src="${ICON("1f4ac")}"><div class="t"><b>About them</b><span>Likes ${esc(p.prefs.topic)}, ${esc(p.prefs.hobby)}. Wants to ${esc(p.prefs.goal)}.</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Compatibility</b><div class="rel"><i><u style="width:${barW(p.a.cmp)}%;background:var(--accent,#4a90d9)"></u></i><span style="float:right">${Math.round(p.a.cmp)}</span></div></div></div>` +
      (matched
        ? `<div class="row" data-cx="date"><img src="${ICON("1f48c")}"><div class="t"><b>Ask them out</b><span>Coffee, dinner or a weekend away</span></div>${DOTS_()}</div>` +
          (p.kind !== "lover" ? `<div class="row" data-cx="start"><img src="${ICON("2764-fe0f")}"><div class="t"><b>Start dating</b><span>Make it official</span></div>${DOTS_()}</div>` : "")
        : `<div class="row" data-cx="like"><img src="${ICON("1f48c")}"><div class="t"><b>Write to them</b><span>Costs one social action</span></div>${DOTS_()}</div>`);
    sList.querySelectorAll("i.slf").forEach((el) => {
      const q = S().p[el.dataset.slfi];
      if (q && q.look && typeof npcFace === "function") el.replaceWith(npcFace(q.look, q.g, ageOf(q), "happy", "face"));
    });
    sList.querySelectorAll("[data-cx]").forEach((r) => (r.onclick = () => {
      if (typeof play === "function") play("choice");
      if (r.dataset.cx === "like") { likeProfile(p, appId); return candScreen(id, appId); }
      if (r.dataset.cx === "date") return dateCard(p);
      if (r.dataset.cx === "start") { startDating(p); return open(); }
    }));
    screen.classList.add("open");
  }

  function postPicker(appId) {
    const app = appById(appId);
    sTitle.textContent = "POST";
    sBack.onclick = () => appScreen(appId);
    sList.innerHTML = `<div class="row sm"><div class="t"><b>On ${esc(app.n)}</b><span>What is on your mind?</span></div></div><div class="sec">Pick a topic</div>` +
      TOPICS.map((t) => `<div class="row" data-tp="${esc(t)}"><img src="${ICON(app.icon)}"><div class="t"><b>${esc(t)}</b><span>Post about ${esc(t)}</span></div>${DOTS_()}</div>`).join("");
    sList.querySelectorAll("[data-tp]").forEach((r) => (r.onclick = () => {
      post(appId, r.dataset.tp);
      appScreen(appId);
    }));
    screen.classList.add("open");
  }

  // ---------------------------------------------------------------- pantalla: red profesional
  function proScreen() {
    syncWork();
    const pro = proState();
    const mentor = S().p[pro.mentor];
    const boss = S().p[pro.boss];
    let rep = null;
    try { if (window.FL_CAREER && window.FL_CAREER.rep && state.job) rep = window.FL_CAREER.rep(state.job); } catch (e) { /* sin pack */ }
    if (rep == null && state.career && state.career.rep) {
      const vals = Object.values(state.career.rep);
      rep = vals.length ? Math.max.apply(null, vals) : null;
    }
    const contacts = Object.values(S().p).filter(alive).sort((a, b) => b.a.inf - a.a.inf).slice(0, 6);
    sTitle.textContent = "PROFESSIONAL";
    sBack.onclick = open;
    sList.innerHTML =
      `<div class="row sm"><img src="${ICON("1f4bc")}"><div class="t"><b>${state.job ? esc(state.job.t || "Your job") : "No job right now"}</b><span>${state.job ? esc(state.job.emp || "") : "A network still helps"}${rep != null ? " · field reputation " + Math.round(rep) : ""}</span></div></div>` +
      (boss ? `<div class="row" data-pr="boss"><img src="${ICON("1f464")}"><div class="t"><b>${esc(boss.first)} ${esc(boss.last)}</b><span>Your boss · relationship ${Math.round(boss.a.aff)}</span></div>${CHEV_()}</div>` : "") +
      (mentor ? `<div class="row" data-pr="mentor"><img src="${ICON("1f393")}"><div class="t"><b>${esc(mentor.first)} ${esc(mentor.last)}</b><span>Your mentor · influence ${Math.round(mentor.a.inf)}</span></div>${CHEV_()}</div>` : "") +
      `<div class="sec">Professional moves</div>` +
      `<div class="row" data-pa="find"><img src="${ICON("1f393")}"><div class="t"><b>${mentor ? "Change mentor" : "Find a mentor"}</b><span>Someone senior who knows the field</span></div>${DOTS_()}</div>` +
      (mentor ? `<div class="row" data-pa="advice"><img src="${ICON("1f4a1")}"><div class="t"><b>Ask for advice</b><span>${pro.asked === nowYear() ? "Already this year" : "Raises your reputation and performance"}</span></div>${DOTS_()}</div>` : "") +
      (state.job ? `<div class="row" data-pa="ref"><img src="${ICON("1f91d")}"><div class="t"><b>Ask for a referral</b><span>${pro.refY === nowYear() ? "Already this year" : "A good word can open doors"}</span></div>${DOTS_()}</div>` : "") +
      `<div class="row" data-pa="intro"><img src="${ICON("1f465")}"><div class="t"><b>Introduce two people</b><span>They owe you a favour later</span></div>${DOTS_()}</div>` +
      `<div class="sec">Best connected</div>` +
      contacts.map((p) => `<div class="row" data-pr="p:${esc(p.id)}"><img src="${ICON("1f91d")}"><div class="t"><b>${esc(p.first)} ${esc(p.last)}</b><span>Influence ${Math.round(p.a.inf)} · ${esc(p.occ || "")}</span></div>${CHEV_()}</div>`).join("");
    sList.querySelectorAll("[data-pr]").forEach((r) => (r.onclick = () => {
      const v = r.dataset.pr;
      const p = v.indexOf("p:") === 0 ? S().p[v.slice(2)] : S().p[v === "boss" ? pro.boss : pro.mentor];
      if (p) personScreen(p);
    }));
    sList.querySelectorAll("[data-pa]").forEach((r) => (r.onclick = () => {
      const a = r.dataset.pa;
      if (a === "find") return mentorPicker();
      if (a === "advice") { askMentor(S().p[pro.mentor]); return proScreen(); }
      if (a === "ref") { askReferral(); return proScreen(); }
      if (a === "intro") { introduceContacts(); return proScreen(); }
    }));
    screen.classList.add("open");
  }

  function mentorPicker() {
    const pool = mentorPool();
    sTitle.textContent = "MENTOR";
    sBack.onclick = proScreen;
    sList.innerHTML = `<div class="sec">Who could teach you something?</div>` +
      (pool.length
        ? pool.map((p) => `<div class="row" data-mm="${esc(p.id)}"><img src="${ICON("1f393")}"><div class="t"><b>${esc(p.first)} ${esc(p.last)}, ${ageOf(p)}</b><span>${esc(p.occ || "")} · influence ${Math.round(p.a.inf)} · ${esc(p.prefs.goal)}</span></div>${DOTS_()}</div>`).join("")
        : `<div class="row sm dis"><div class="t"><b>Nobody yet</b><span>Meet people with influence first</span></div></div>`);
    sList.querySelectorAll("[data-mm]").forEach((r) => (r.onclick = () => {
      const p = S().p[r.dataset.mm];
      if (!p) return proScreen();
      proState().mentor = p.id;
      gain(p, { aff: 2, loy: 2 });
      addMemory(p, `You asked ${p.first} to mentor you.`, 3);
      notice("Mentor", `${p.first} agreed to mentor you.`, null, true);
      proScreen();
    }));
    screen.classList.add("open");
  }

  // ---------------------------------------------------------------- enganches al juego base
  function hookRelationships() {
    if (typeof openRelationships !== "function" || typeof sList === "undefined") return setTimeout(hookRelationships, 80);
    if (openRelationships.__flSocialHooked) return;
    const orig = openRelationships;
    const wrapped = function () {
      const r = orig.apply(this, arguments);
      try {
        // one "Social Life" row only: the full social list lives in its own screen
        if (!sList.querySelector("[data-sl]")) {
          sList.insertAdjacentHTML(
            "afterbegin",
            `<div class="sec">Social</div><div class="row" data-sl="1"><img src="${ICON("1f465")}"><div class="t"><b>Social Life</b><span>Friendships, gifts, memories, network</span></div>${CHEV_()}</div>`,
          );
        }
        const row = sList.querySelector("[data-sl]");
        if (row) row.onclick = () => { if (typeof play === "function") play("choice"); open(); };
      } catch (e) { /* UI distinta en algun guardado viejo */ }
      return r;
    };
    wrapped.__flSocialHooked = true;
    openRelationships = wrapped;
  }

  function hookAge() {
    const btn = document.getElementById("ageBtn");
    if (!btn) return setTimeout(hookAge, 80);
    btn.addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { /* no romper el Age */ } }, 700));
  }

  // ---------------------------------------------------------------- API
  window.FL_SOCIAL = {
    open, ensure, ensureAll, act, gift, giftList, commsFor, stageOf, conflict, resolve,
    tick, createGroup, groupAdd, rival, stats: S, makeRival, introduce,
    appsFor, candidates, likeProfile, dateCard, startDating, post, likePost,
    wedScreen, bookWedding, wedTotal, wedPlanOf, checkWedding,
    proScreen, syncWork, askMentor, askReferral, introduceContacts, careerRep,
    npcWorld, inviteAction, linkOf,
    people: () => Object.values(S().p),
    get: (id) => S().p[id],
    DATA: { TRAITS, TRAIT_NAME, GIFTS, COMMS, STAGES, GROUP_TYPES, TOPICS, HOBBIES, PLACES, GOALS, APPS, WED_CATS },
  };

  hookRelationships();
  hookAge();
})();
