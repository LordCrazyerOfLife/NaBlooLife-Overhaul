/*
 * [mod] Dragon Ball Z dentro de la UI normal de NaBlooLife.
 *
 * Nada de pantalla aparte: en "New Life" se elige la raza (Saiyan, Earthling,
 * Namekian o Frost Demon), el power y el ki salen como dos barras mas en las
 * stats, y todo se maneja desde Actividades -> Ki Warrior con las tarjetas
 * (jCard) y el log de siempre.
 *
 * Familia: padres, hermanos, abuelos, tios, primos y arbol genealogico son de
 * tu raza (nombres y cara). Transformations: cambian el pelo (hair/dbzNN, hechos
 * con _art-src/make_dbz_hair.py) o, en razas sin pelo, la piel.
 *
 * Datos: dbz/dbz-events.js (315 eventos). Estado: state.dbz (JSON puro).
 */
(() => {
  "use strict";
  if (window.FL_DBZ) return;

  const warn = (w, e) => console.warn("[dbz] " + w, e);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = (n) => {
    n = Number(n) || 0;
    if (n >= 1e12) return (n / 1e12).toFixed(n >= 1e13 ? 0 : 1).replace(/\.0$/, "") + "B";
    if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, "") + "MM";
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
    if (n >= 1e4) return (n / 1e3).toFixed(0) + "k";
    return Math.round(n).toLocaleString("en-US");
  };

  // ------------------------------------------------------------------ datos

  const RANKS = [
    { name: "Low-class Warrior", min: 1 },
    { name: "Elite Warrior", min: 1000 },
    { name: "Super Elite · Royalty", min: 10000 },
    { name: "Kami", min: 1000000 },
    { name: "Kaio-sama", min: 10000000 },
    { name: "Kaio-shin", min: 100000000 },
    { name: "Hakaishin", min: 1000000000 },
    { name: "Angel", min: 10000000000 },
  ];
  const rankOf = (pl) => {
    let r = RANKS[0];
    for (const x of RANKS) if (pl >= x.min) r = x;
    return r;
  };
  const rankIndex = (pl) => RANKS.indexOf(rankOf(pl));

  // The master portraits (unsorted/dbz/masters/master-0N-*.png) are not in the repo, so the cards showed broken images.
  // Until the real art exists, an emoji stands in. To use the art: drop the PNGs in unsorted/dbz/masters/ and point these at them.
  const MASTER_IMG = { roshi: "emoji/1f9d3.png", korin: "emoji/1f431.png", kami: "emoji/1f9d4.png", popo: "emoji/1f9d3.png", whis: "emoji/1f451.png" };

  const MASTERS = [
    { id: "roshi", name: "Muten Roshi", art: MASTER_IMG.roshi, req: 10, cap: 180, sessions: 4, skill: "Kamehameha", sk: "kamehameha" },
    { id: "korin", name: "Korin", art: MASTER_IMG.korin, req: 180, cap: 260, sessions: 4, skill: "Sacred Water", sk: "sacred_water" },
    { id: "kami", name: "Kami", art: MASTER_IMG.kami, req: 260, cap: 416, sessions: 5, skill: "Ki Sense", sk: "ki_sense" },
  ];

  const FOES = [
    { id: "raditz", name: "Raditz", art: "dbz/bosses/boss-06.png", req: 300, pl: 1200, saga: "Saiyan Saga" },
    { id: "nappa", name: "Nappa", art: "dbz/bosses/boss-07.png", req: 1500, pl: 4000, saga: "Saiyan Saga" },
    { id: "vegeta", learn: "galick", name: "Vegeta", art: "dbz/bosses/boss-08.png", req: 6000, pl: 18000, saga: "Saiyan Saga" },
    { id: "ginyu", name: "Captain Ginyu", art: "dbz/bosses/boss-09.png", req: 40000, pl: 120000, saga: "Frieza Saga" },
    { id: "frieza", learn: "death_beam", name: "Frieza", art: "dbz/bosses/boss-01-frieza.png", req: 150000, pl: 530000, saga: "Frieza Saga" },
    { id: "frieza-final", name: "Frieza (final form)", art: "dbz/bosses/boss-01-frieza.png", req: 30000000, pl: 120000000, saga: "Frieza Saga" },
    { id: "gero", name: "Dr. Gero", art: "dbz/bosses/boss-04-dr-gero.png", req: 50000000, pl: 150000000, saga: "Android Saga" },
    { id: "cell", learn: "regen", name: "Cell", art: "dbz/bosses/boss-02-cell.png", req: 500000000, pl: 1500000000, saga: "Cell Saga" },
    { id: "buu", name: "Kid Buu", art: "dbz/bosses/boss-03-kid-buu.png", req: 1500000000, pl: 4000000000, saga: "Buu Saga" },
  ];

  // especie del juego -> id de raza (los ids son los que usan los eventos)
  const WORLD = window.FL_DBZ_WORLD || null;
  const SPECIES = (WORLD && WORLD.species) || { Saiyan: "saiyan", Earthling: "human", Namekian: "namek", "Frost Demon": "frost" };
  window.FL_DBZ_SPECIES = SPECIES;

  const RACES = {
    saiyan: { name: "Saiyan", base: 10, hp: 100, kiMax: 100 },
    human: { name: "Earthling", base: 5, hp: 100, kiMax: 100 },
    namek: { name: "Namekian", base: 8, hp: 130, kiMax: 100 },
    frost: { name: "Frost Demon", base: 12, hp: 95, kiMax: 140 },
  };

  // req = power base necesario. Son los momentos clave del manga.
  // Los jefes de saga no se pueden buscar antes de los 16 (antes de eso: sparring y torneos juveniles)
  FOES.forEach((f) => (f.minAge = 16));

  // Origenes: cada vida arranca con uno al azar (w = peso). pl = multiplicador de poder, hp/ki = bonos de nacimiento.
  const ORIGINS = {
    saiyan: [
      { id: "elite", w: 2, name: "Elite Bloodline", pl: 1.5, ki: 20, desc: "Born into the Saiyan nobility of Planet Vegeta. Strong blood, high expectations." },
      { id: "lowclass", w: 5, name: "Low-class Soldier", pl: 1, desc: "Classified low class at birth and sent to a far planet as a child." },
      { id: "exile", w: 2, name: "Exile", pl: 1.1, hp: 10, desc: "Raised on a remote planet, far from the rest of your people." },
      { id: "scout", w: 2, name: "Scout's Child", pl: 1.2, ki: 10, desc: "The child of explorers and pod pilots. You grew up between planets." },
    ],
    human: [
      { id: "dojo", w: 3, name: "Dojo Family", pl: 1.4, desc: "Your family runs a martial arts dojo. You grew up hitting sandbags." },
      { id: "capsule", w: 2, name: "Capsule Engineers", pl: 0.9, ki: 20, desc: "Rich family of engineers. You grew up with gadgets and gravity machines." },
      { id: "farm", w: 3, name: "Quiet Farm", pl: 1, hp: 20, desc: "A peaceful farm far from everything. You grew up tough and healthy." },
      { id: "city", w: 3, name: "Big City", pl: 1.2, ki: 10, desc: "Born in a huge city full of rumors about strange fighters." },
    ],
    namek: [
      { id: "elder", w: 2, name: "Elder Lineage", pl: 1, ki: 30, desc: "Your family are village elders. You grew up listening to old wisdom." },
      { id: "warrior", w: 3, name: "Warrior Lineage", pl: 1.4, desc: "A line of Namekian warriors. Fighting runs in your blood." },
      { id: "keeper", w: 2, name: "Dragon-ball Keepers", pl: 1.1, ki: 10, desc: "Your family guards the dragon balls of your village." },
      { id: "healer", w: 3, name: "Healers", pl: 1, hp: 20, ki: 10, desc: "A family of healers. You learned to mend before you learned to fight." },
    ],
    frost: [
      { id: "royal", w: 2, name: "Royal Family", pl: 1.5, hp: 5, desc: "Part of Frieza's own family. Everyone bows. Nobody is loyal." },
      { id: "soldier", w: 4, name: "Soldier's Child", pl: 1.2, desc: "Your parents are troops in the army. You grew up in barracks." },
      { id: "scientist", w: 2, name: "Lab Raised", pl: 1, ki: 30, desc: "Born in a research lab, among scouters and experiments." },
      { id: "outcast", w: 2, name: "Outcast", pl: 1.1, hp: 15, desc: "Rejected by your own family. You had to fight for everything." },
    ],
  };
  const pickOrigin = (race) => {
    const list = ORIGINS[race] || ORIGINS.saiyan;
    let r = Math.random() * list.reduce((a, o) => a + o.w, 0);
    for (const o of list) {
      r -= o.w;
      if (r <= 0) return o;
    }
    return list[list.length - 1];
  };
  const originOf = (d) => d && (ORIGINS[d.race] || []).find((o) => o.id === d.origin);
  const irand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  // Raids: desde los 18, cada 2-4 anos un jefe ataca tu mundo, en el orden de las sagas (la fuerza del jefe NO se ajusta a ti)
  const RAID_ORDER = ["raditz", "nappa", "vegeta", "ginyu", "frieza", "gero", "cell", "buu"];

  // Sparring (desde los 6): rivales generados segun tu poder
  const SPARS = [
    { name: "Sparring Partner", mult: 0.6, art: "dbz/bosses/boss-10.png" },
    { name: "Dojo Rival", mult: 0.95, art: "dbz/bosses/boss-11.png" },
    { name: "Dojo Champion", mult: 1.3, art: "dbz/bosses/boss-12.png" },
  ];

  // Torneos: no dependen de la forma, dependen de la edad y el poder
  const TOURS = {
    junior: { name: "Junior Budokai", rounds: 3, mult: [0.6, 0.9, 1.2], prize: 300, every: 2 },
    adult: { name: "Tenkaichi Budokai", rounds: 4, mult: [0.6, 0.9, 1.15, 1.4], prize: 20000, every: 3 },
  };
  const FIGHTER_NAMES = [
    "Iron Fist Dolan", "Mizuki the Swift", "Big Bear Garu", "Sister Hana", "Old Master Kuro", "Tigerclaw Reno",
    "The Masked Ibis", "Captain Brock", "Lady Vesper", "Stone Wall Haku", "Rookie Pip", "Crimson Tao",
    "Thunder Moe", "Silent Jun", "Granite Otto", "Whirlwind Sala",
  ];
  const FIGHTER_ART = ["dbz/bosses/boss-06.png", "dbz/bosses/boss-07.png", "dbz/bosses/boss-08.png", "dbz/bosses/boss-09.png", "dbz/bosses/boss-10.png", "dbz/bosses/boss-11.png", "dbz/bosses/boss-12.png"];

  const FORMS = {
    saiyan: [
      { id: "ozaru", name: "Ozaru", mult: 10, req: 100, desc: "The tail and a full moon. Your power multiplies by 10." },
      { id: "ssj", name: "Super Saiyan", mult: 50, req: 1500000, desc: "Rage wakes it up. Base power ×50." },
      { id: "ssj2", name: "Super Saiyan 2", mult: 100, req: 100000000, desc: "Lightning down your spine. ×100." },
      { id: "ssj3", name: "Super Saiyan 3", mult: 400, req: 4000000000, desc: "No eyebrows, no time. ×400." },
    ],
    human: [
      { id: "kaioken", name: "Kaioken", mult: 2, req: 8000, desc: "Kaio-sama teaches you this. ×2 while you can hold it." },
      { id: "kaioken-x10", name: "Kaioken ×10", mult: 10, req: 1000000, desc: "Your body starts to break. ×10." },
      { id: "unlock", name: "Unlocked Potential", mult: 20, req: 100000000, desc: "The old Namekian unlocks your potential. ×20." },
    ],
    namek: [
      { id: "nail", name: "Fusion with Nail", mult: 3, req: 42000, desc: "The wounded warrior joins you. ×3." },
      { id: "kami", name: "Fusion with Kami", mult: 8, req: 100000000, desc: "God and warrior, one being. ×8." },
      { id: "super-namek", name: "Super Namek", mult: 20, req: 1000000000, desc: "The peak of your race. ×20." },
    ],
    frost: [
      { id: "form2", name: "Second Form", mult: 2, req: 100000, desc: "Your body stretches out. ×2." },
      { id: "form3", name: "Third Form", mult: 4, req: 530000, desc: "The monster that scares people. ×4." },
      { id: "golden", name: "Golden Frost", mult: 30, req: 150000000, desc: "Golden, like Frieza. ×30." },
    ],
  };
  const formsOf = (race) => FORMS[race] || [];

  const BAL = {
    trainGain: 0.45,
    winGain: 0.1,
    winFoePart: 0.5,
    zenkaiLoss: 0.25,
    lossPart: 0.1,
    ballChance: 0.22,
  };

  // Skills. type: atk (dano, cuesta ki) | util (efecto especial) | passive (siempre activa).
  // src: como se consigue (texto para la tarjeta). Se suben de nivel usandolas (cada 8 usos, max Lv 5).
  const SKILLS = {
    kamehameha: { name: "Kamehameha", type: "atk", ki: 40, mult: 1.8, src: "Train with Muten Roshi", desc: "Wave of ki. Strong, cheap." },
    masenko: { name: "Masenko", type: "atk", ki: 35, mult: 1.6, src: "Train alone, a manual or events", desc: "Two-hand blast. Cheap." },
    galick: { name: "Galick Gun", type: "atk", ki: 50, mult: 2.2, src: "Beat Vegeta", desc: "The Saiyan prince's signature." },
    death_beam: { name: "Death Beam", type: "atk", ki: 45, mult: 2.0, src: "Beat Frieza", desc: "A finger, a beam, a hole." },
    kienzan: { name: "Kienzan", type: "atk", ki: 60, mult: 2.8, src: "Manual or events", desc: "A razor disc of ki." },
    spirit_bomb: { name: "Spirit Bomb", type: "atk", ki: 100, mult: 4.5, src: "Events (power 100M+)", desc: "The energy of the whole planet." },
    pole_strike: { name: "Pole Strike", type: "atk", ki: 20, mult: 1.4, src: "Power Pole", desc: "The pole extends. Cheap hit.", gear: "pole" },
    solar_flare: { name: "Solar Flare", type: "util", ki: 20, src: "Manual", desc: "Blinds the foe: no counterattack this turn." },
    instant: { name: "Instant Transmission", type: "util", ki: 30, mult: 1.3, src: "Manual or events", desc: "Dodge the counter and hit from behind." },
    ki_sense: { name: "Ki Sense", type: "passive", cut: 0.15, src: "Train with Kami", desc: "You feel the attacks coming: -15% damage taken." },
    scan: { name: "Scan", type: "passive", cut: 0.1, src: "Scouter", desc: "Reads the foe's moves: -10% damage taken.", gear: "scouter" },
    sacred_water: { name: "Sacred Water", type: "passive", hp: 40, src: "Train with Korin", desc: "+40 max health." },
    regen: { name: "Regeneration", type: "passive", regen: 0.04, src: "Namekians, or beat Cell", desc: "Recover 4% health every turn of a fight." },
  };
  const SKILL_ORDER = ["kamehameha", "masenko", "galick", "death_beam", "kienzan", "spirit_bomb", "pole_strike", "solar_flare", "instant", "ki_sense", "scan", "sacred_water", "regen"];
  // manuales del Shopping
  const MANUALS = [
    { id: "masenko", price: 4000, req: 100 },
    { id: "solar_flare", price: 6000, req: 1500 },
    { id: "instant", price: 60000, req: 3000000 },
    { id: "kienzan", price: 150000, req: 20000000 },
  ];

  const EVENT_ICON = {
    Skill: MASTER_IMG.korin,
    Training: MASTER_IMG.roshi,
    Master: MASTER_IMG.kami,
    "Transformation": "dbz/bosses/boss-05-ozaru.png",
    Combat: "dbz/bosses/boss-10.png",
    "Dragon balls": "dbz/bosses/boss-01-frieza.png",
    World: MASTER_IMG.whis,
    Life: MASTER_IMG.korin,
  };

  // Capas de pelo nuevas: hair/dbzNN-hair-base.png (ya vienen coloreadas, sin tinte) + dbzbald (vacia).
  const HAIR_ART = [
    ...Array.from({ length: 20 }, (_, k) => ["dbz" + String(k + 1).padStart(2, "0"), "DBZ Hair " + (k + 1), true]),
    ["dbzbald", "Bald", true],
  ];
  // Pelo negro de familia saiyan
  const SAIYAN_BLACK = ["dbz01", "dbz03", "dbz05", "dbz12"];

  // Que cambia cada forma. xHair = capa de pelo; skin = piel (razas sin pelo); eyes = ojos.
  const LOOK = {
    saiyan: {
      ozaru: { xHair: "dbz06" },
      ssj: { xHair: "dbz02" },
      ssj2: { xHair: "dbz04" },
      ssj3: { xHair: "dbz15" },
    },
    human: {
      kaioken: { xHair: "dbz07" },
      "kaioken-x10": { xHair: "dbz19" },
      unlock: { xHair: "dbz10" },
    },
    namek: {
      nail: { skin: "#4f9a35" },
      kami: { skin: "#3f8f5a" },
      "super-namek": { skin: "#e39a2d" },
    },
    frost: {
      form2: { skin: "#ddd5e6" },
      form3: { skin: "#cdbfdc" },
      golden: { skin: "#e8c53f", eyes: "#d4332b" },
    },
  };
  // Cuerpo base de las razas sin pelo (se pisa la cara elegida en New Life)
  const BODY = {
    namek: { skin: "#6bb540", eyes: "#b33a3a", xHair: "dbzbald" },
    frost: { skin: "#ece6f2", eyes: "#c4302b", xHair: "dbzbald" },
  };

  // Nombres de familia por raza (de dbz-world.js; los terricolas usan los nombres normales del juego)
  const NAMES = {};
  for (const id of ["saiyan", "namek", "frost"]) NAMES[id] = WORLD && WORLD.races[id] ? WORLD.races[id].names : null;

  const EVENTS = (window.FL_DBZ_EVENTS || []).slice();
  const FIGHT_EVENTS = (window.FL_DBZ_FIGHT_EVENTS || []).slice();

  // Las capas dbzNN/dbzbald entran al HAIR_PACK del juego (si no estan ya).
  try {
    if (typeof HAIR_PACK !== "undefined")
      for (const h of HAIR_ART) if (!HAIR_PACK.some((x) => x[0] === h[0])) HAIR_PACK.push(h);
  } catch (e) {
    console.warn("[dbz] hair pack", e);
  }

  // ------------------------------------------------------------------ estado

  const D = () => (typeof state !== "undefined" && state ? state.dbz : null);
  const raceOfState = () => {
    try {
      return typeof state !== "undefined" && state ? SPECIES[state.species] || null : null;
    } catch {
      return null;
    }
  };
  // "es de DBZ" = su especie es una de las 4 razas (nombre viejo: isSaiyan)
  const isDbz = () => !!raceOfState();
  const curRace = () => (D() && D().race) || raceOfState() || "saiyan";
  const formOf = (id) => (id ? formsOf(curRace()).find((f) => f.id === id) : null);
  const activeForm = () => {
    const d = D();
    return d && d.form ? formOf(d.form) : null;
  };
  // bonos del equipo comprado en Shopping: pow = % de poder de pelea, train = % de ganancia al entrenar
  const bonus = (d = D()) => {
    const b = { pow: 0, train: 0 };
    if (!d) return b;
    for (const a of ACCESSORIES) if (d.gear && d.gear[a.id]) {
      b.pow += a.pow || 0;
      b.train += a.train || 0;
    }
    b.train += ((d.up && d.up.gravity) || 0) * 0.08;
    return b;
  };
  const power = (d = D()) =>
    d ? Math.round((d.pl || 0) * ((formOf(d.form) || {}).mult || 1) * (1 + bonus(d).pow) * (d.injury > 0 ? 0.85 : 1)) : 0;
  const kiFull = (d = D()) => !!d && d.ki >= d.kiMax - 0.5;
  const skillLvl = (d, id) => Math.min(5, 1 + Math.floor(((d.skx && d.skx[id]) || 0) / 8));
  const hasSkill = (d, id) => {
    if (!d || !SKILLS[id]) return false;
    if ((d.skills || []).includes(id)) return true;
    const g = SKILLS[id].gear;
    return !!(g && d.gear && d.gear[g]);
  };
  const skillsOf = (d) => SKILL_ORDER.filter((id) => hasSkill(d, id));
  const passive = (d, key) => skillsOf(d).reduce((a, id) => a + (SKILLS[id][key] || 0), 0);
  const formReady = (f, d = D()) => !!f && !!d && power(d) >= f.req && kiFull(d);

  function initLife() {
    const race = raceOfState() || "saiyan";
    const r = RACES[race];
    usedKin.clear();
    state.dbz = {
      v: 2,
      race,
      birthYear: state.birthYear,
      pl: r.base,
      hp: r.hp,
      hpMax: r.hp,
      ki: r.kiMax,
      kiMax: r.kiMax,
      master: null,
      train: {},
      skills: race === "namek" ? ["regen"] : [],
      origin: null,
      skx: {},
      form: null,
      forms: [],
      balls: 0,
      wishes: 0,
      beaten: [],
      seen: [],
      lastYear: -1,
      log: [],
      orig: null,
    };
    const og = pickOrigin(race);
    state.dbz.origin = og.id;
    state.dbz.pl = Math.max(1, Math.round(state.dbz.pl * (og.pl || 1)));
    state.dbz.hpMax += og.hp || 0;
    state.dbz.hp = state.dbz.hpMax;
    state.dbz.kiMax += og.ki || 0;
    state.dbz.ki = state.dbz.kiMax;
    try {
      if (BODY[race]) {
        // razas sin pelo: cuerpo de la raza desde el nacimiento
        Object.assign(state.look, { skin: BODY[race].skin, eyes: BODY[race].eyes, xHair: BODY[race].xHair });
        redrawHair();
      }
      retouchFamily(true);
    } catch (e) {
      warn("init", e);
    }
  }

  // Aprende una skill. Si ya la tienes, sube su maestria. quiet = sin log.
  function learn(d, id, quiet) {
    const k = SKILLS[id];
    if (!d || !k) return "";
    d.skills = d.skills || [];
    d.skx = d.skx || {};
    if (d.skills.includes(id)) {
      d.skx[id] = (d.skx[id] || 0) + 3;
      return `${k.name} mastery up.`;
    }
    d.skills.push(id);
    if (k.hp) {
      d.hpMax += k.hp;
      d.hp += k.hp;
    }
    if (!quiet) sayLine(`I learned ${k.name}.`);
    return `Learned ${k.name}!`;
  }

  function ensure() {
    if (!isDbz()) return null;
    const d = D();
    // vida nueva aunque nazca el mismo año: la edad vuelve a 0 y el año anterior ya corrió
    if (!d || d.birthYear !== state.birthYear || (state.age === 0 && d.lastYear >= 0)) {
      initLife();
      return D();
    }
    if (d.race !== raceOfState()) d.race = raceOfState();
    if (!d.skills) {
      // vida anterior a las skills: reponer lo que ya ganaste
      d.skills = d.race === "namek" ? ["regen"] : [];
      d.skx = d.skx || {};
      for (const m of MASTERS) if ((d.train[m.id] || 0) >= m.sessions) learn(d, m.sk, true);
      for (const f of FOES) if (f.learn && (d.beaten || []).includes(f.id)) learn(d, f.learn, true);
    }
    if (!d.skx) d.skx = {};
    if (!d.origin) d.origin = pickOrigin(d.race).id; // vida anterior a los origenes: sin bonos, solo la etiqueta
    return d;
  }

  function save() {
    try {
      if (typeof saveLife === "function") saveLife();
    } catch {}
  }

  function sayLine(text) {
    try {
      if (typeof say === "function") say(esc(text));
    } catch {}
    const d = D();
    if (d) {
      d.log.unshift(text);
      d.log = d.log.slice(0, 40);
    }
  }

  function repaint() {
    try {
      const d9 = D();
      if (d9 && !d9.o9k && power(d9) > 9000) {
        d9.o9k = 1;
        sfx("over9000");
        sayLine("My power level... it's over 9000!");
      }
    } catch {}
    try {
      if (typeof renderStats === "function") renderStats();
    } catch {}
  }

  // El juego cachea la cara por etapa/estado, no por color de pelo: hay que
  // botar la cache para que el dorado se vea al transformarse.
  function redrawHair() {
    try {
      if (typeof faceCache === "object" && faceCache) for (const k of Object.keys(faceCache)) delete faceCache[k];
    } catch {}
    try {
      if (typeof renderAvatar === "function") renderAvatar();
    } catch {}
  }

  // Aplica el aspecto de la forma activa. Antes de la primera transformacion guarda
  // el aspecto de verdad (d.orig) y al volver a la base lo devuelve tal cual.
  function applyLook() {
    const d = D();
    if (!d || !state.look) return;
    const patch = (d.form && (LOOK[d.race] || {})[d.form]) || null;
    const L = state.look;
    if (patch) {
      if (!d.orig) d.orig = { skin: L.skin, eyes: L.eyes, xHair: L.xHair || null, hair: L.hair };
      const base = BODY[d.race] || {};
      L.skin = patch.skin || d.orig.skin || L.skin;
      L.eyes = patch.eyes || d.orig.eyes || L.eyes;
      if (patch.xHair) L.xHair = patch.xHair;
      else if (base.xHair) L.xHair = base.xHair;
    } else if (d.orig) {
      L.skin = d.orig.skin;
      L.eyes = d.orig.eyes;
      if (d.orig.xHair) L.xHair = d.orig.xHair;
      else delete L.xHair;
      d.orig = null;
    }
    redrawHair();
  }
  const applyHair = applyLook; // nombre viejo

  // ------------------------------------------------------------------ Shopping: accesorios y mejoras

  const ACCESSORIES = [
    { id: "scouter", name: "Scouter", art: "dbz/items/item-02.png", price: 2500, desc: "+8% battle power. Grants Scan.", pow: 0.08 },
    { id: "turban", name: "Turban", art: "dbz/items/item-05.png", price: 3500, desc: "+30 max ki.", ki: 30 },
    { id: "kanji", name: "Turtle School Badge", art: "dbz/items/item-06.png", price: 4500, desc: "+10% training gains.", train: 0.1 },
    { id: "armor", name: "Battle Armor", art: "dbz/items/item-04.png", price: 6000, desc: "+25 max health.", hp: 25 },
    { id: "sash", name: "Warrior Sash", art: "dbz/items/item-11.png", price: 7000, desc: "+10% training gains.", train: 0.1 },
    { id: "cape", name: "Royal Cape", art: "dbz/items/item-09.png", price: 9000, desc: "+6% battle power.", pow: 0.06 },
    { id: "pole", name: "Power Pole", art: "dbz/items/item-10.png", price: 15000, desc: "+10% battle power. Grants Pole Strike.", pow: 0.1 },
    { id: "armor2", name: "Elite Armor", art: "dbz/items/item-12.png", price: 30000, desc: "+60 max health.", hp: 60 },
    { id: "halo", name: "Halo", art: "dbz/items/item-08.png", price: 50000, desc: "+12% battle power and +50 max ki.", pow: 0.12, ki: 50 },
  ];
  const UPGRADES = [
    { id: "gravity", name: "Gravity Chamber", art: "dbz/items/item-01.png", base: 3000, mult: 1.7, max: 8, desc: "+8% training gains per level." },
    { id: "amplifier", name: "Ki Amplifier", art: "dbz/items/item-07.png", base: 2500, mult: 1.6, max: 8, desc: "+20 max ki per level.", ki: 20 },
    { id: "medical", name: "Healing Capsule", art: "dbz/fx/fx-38.png", base: 3500, mult: 1.6, max: 8, desc: "+15 max health per level.", hp: 15 },
  ];
  const SENZU = { name: "Senzu Bean", art: "dbz/fx/fx-36.png", price: 800, max: 10, desc: "Fully restores health and ki." };

  const money = () => Number(state.money) || 0;
  const upPrice = (u, lvl) => Math.round(u.base * Math.pow(u.mult, lvl));
  const priceStr = (n) => (typeof usd === "function" ? usd(n) : "$" + n);

  function shopCard(opts) {
    try {
      jCard({ tag: "Shopping", ...opts });
    } catch (e) {
      warn("shop", e);
    }
  }

  function dbzShopHTML(d) {
    const row = (id, art, title, sub, locked) =>
      `<div class="row${locked ? " locked" : ""}" data-dz="${id}"><img src="${art}" alt=""><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${
        locked ? "" : typeof CHEV !== "undefined" ? CHEV : ""
      }</div>`;
    d.gear = d.gear || {};
    d.up = d.up || {};
    let h = '<div class="sec">Accessories</div>';
    for (const a of ACCESSORIES)
      h += d.gear[a.id]
        ? row("a:" + a.id, a.art, a.name, "Owned · " + a.desc, true)
        : row("a:" + a.id, a.art, a.name, `${priceStr(a.price)} · ${a.desc}`, false);
    h += '<div class="sec">Upgrades</div>';
    for (const u of UPGRADES) {
      const lvl = d.up[u.id] || 0;
      h += lvl >= u.max
        ? row("u:" + u.id, u.art, `${u.name} (max)`, u.desc, true)
        : row("u:" + u.id, u.art, `${u.name} · Lv ${lvl}/${u.max}`, `${priceStr(upPrice(u, lvl))} · ${u.desc}`, false);
    }
    h += '<div class="sec">Skill manuals</div>';
    for (const m of MANUALS) {
      const k = SKILLS[m.id];
      h += hasSkill(d, m.id)
        ? row("k:" + m.id, "dbz/items/item-03.png", k.name, "Learned \u00b7 " + k.desc, true)
        : row("k:" + m.id, "dbz/items/item-03.png", `${k.name} manual`, `${priceStr(m.price)} \u00b7 needs ${fmt(m.req)} power \u00b7 ${k.desc}`, false);
    }
    h += '<div class="sec">Supplies</div>';
    h += row("s:senzu", SENZU.art, `${SENZU.name} (${d.senzu || 0}/${SENZU.max})`, `${priceStr(SENZU.price)} · ${SENZU.desc}`, (d.senzu || 0) >= SENZU.max);
    return h;
  }

  function dbzShop() {
    const d = ensure();
    if (!d || !sList) return;
    sList.innerHTML = dbzShopHTML(d);
    sList.scrollTop = 0;
    sList.querySelectorAll("[data-dz]").forEach((el) => {
      if (el.classList.contains("locked")) return;
      el.onclick = () => {
        try {
          if (typeof play === "function") play("choice");
        } catch {}
        confirmBuy(el.dataset.dz);
      };
    });
  }

  function itemOf(key) {
    const [kind, id] = key.split(":");
    const d = D();
    if (kind === "a") {
      const a = ACCESSORIES.find((x) => x.id === id);
      return a && { kind, a, name: a.name, art: a.art, price: a.price, desc: a.desc };
    }
    if (kind === "u") {
      const u = UPGRADES.find((x) => x.id === id);
      return u && { kind, a: u, name: `${u.name} Lv ${(d.up[u.id] || 0) + 1}`, art: u.art, price: upPrice(u, d.up[u.id] || 0), desc: u.desc };
    }
    if (kind === "k") {
      const m = MANUALS.find((x) => x.id === id);
      const k = SKILLS[id];
      return m && { kind, a: m, name: `${k.name} manual`, art: "dbz/items/item-03.png", price: m.price, desc: k.desc, skill: id };
    }
    if (kind === "s") return { kind, a: SENZU, name: SENZU.name, art: SENZU.art, price: SENZU.price, desc: SENZU.desc };
    return null;
  }

  function confirmBuy(key) {
    const d = ensure();
    const it = d && itemOf(key);
    if (!it) return;
    shopCard({
      iconSrc: it.art,
      title: it.name,
      lead: esc(it.desc),
      rows: [
        ["Price", priceStr(it.price)],
        ["Your money", priceStr(money())],
      ],
      choices: [
        ["Buy", () => buy(key), "green"],
        ["Back", () => dbzShop(), "gray"],
      ],
    });
  }

  function buy(key) {
    const d = ensure();
    const it = d && itemOf(key);
    if (!it) return;
    if (state.age < 5) {
      shopCard({ iconSrc: it.art, title: "Too young", lead: "You are too young to go shopping.", ok: () => dbzShop() });
      return;
    }
    if (money() < it.price) {
      shopCard({
        iconSrc: it.art,
        title: "Not enough money",
        lead: `${esc(it.name)} costs ${priceStr(it.price)} and you have ${priceStr(money())}.`,
        ok: () => dbzShop(),
      });
      return;
    }
    d.gear = d.gear || {};
    d.up = d.up || {};
    if (it.kind === "k") {
      if (hasSkill(d, it.skill)) return dbzShop();
      if (power(d) < it.a.req) {
        shopCard({ iconSrc: it.art, title: "Out of your league", lead: `${esc(it.name)} needs ${fmt(it.a.req)} power.`, ok: () => dbzShop() });
        return;
      }
      learn(d, it.skill, true);
    } else if (it.kind === "a") {
      if (d.gear[it.a.id]) return dbzShop();
      d.gear[it.a.id] = 1;
      if (it.a.hp) {
        d.hpMax += it.a.hp;
        d.hp += it.a.hp;
      }
      if (it.a.ki) {
        d.kiMax += it.a.ki;
        d.ki += it.a.ki;
      }
    } else if (it.kind === "u") {
      const u = it.a;
      if ((d.up[u.id] || 0) >= u.max) return dbzShop();
      d.up[u.id] = (d.up[u.id] || 0) + 1;
      if (u.hp) {
        d.hpMax += u.hp;
        d.hp += u.hp;
      }
      if (u.ki) {
        d.kiMax += u.ki;
        d.ki += u.ki;
      }
    } else {
      if ((d.senzu || 0) >= SENZU.max) return dbzShop();
      d.senzu = (d.senzu || 0) + 1;
    }
    state.money = Math.max(0, money() - it.price);
    sayLine(`I bought ${it.name} for ${priceStr(it.price)}.`);
    save();
    repaint();
    shopCard({
      iconSrc: it.art,
      title: "Purchased",
      lead: `${esc(it.name)}. ${esc(it.desc)}`,
      rows: [["Power level", fmt(power(d))]],
      ok: () => dbzShop(),
    });
  }

  function eatSenzu() {
    const d = ensure();
    if (!d || !(d.senzu > 0)) return;
    d.senzu--;
    d.hp = d.hpMax;
    d.ki = d.kiMax;
    d.injury = 0;
    sayLine("I ate a senzu bean and felt completely recovered.");
    save();
    repaint();
    try {
      jCard({
        tag: "Supplies",
        iconSrc: SENZU.art,
        title: "Senzu bean",
        lead: "Health and ki fully restored.",
        rows: [["Beans left", String(d.senzu)]],
        ok: () => hub(),
      });
    } catch {}
  }

  // ------------------------------------------------------------------ introduccion

  function showIntro() {
    const d = D();
    if (!d || d.intro || state.dead || state.age > 0) return;
    const W = WORLD && WORLD.races[d.race];
    if (!W) return;
    if (eventOpen() || typeof jCard !== "function") return setTimeout(showIntro, 600);
    d.intro = 1;
    sfx("dbzintro", 0.6);
    save();
    const par = (state.parents || []).map((m) => m.first).filter(Boolean);
    try {
      jCard({
        tag: "Dragon Ball Z",
        iconSrc: "dbz/items/item-03.png",
        title: W.title,
        lead:
          `<img src="${WORLD.banner}" alt="" style="width:100%;border-radius:12px;display:block;margin:0 0 10px">` +
          esc(W.story) +
          (originOf(d) ? `<br><br><b>${esc(originOf(d).name)}</b>: ${esc(originOf(d).desc)}` : ""),
        rows: [
          ["Race", W.species],
          ["Birthplace", `${state.city || ""}, ${W.planet}`],
          ["Family", par.length ? par.join(" & ") : "Unknown"],
          ["Starting power", fmt(d.pl)],
        ],
        ok: () => {},
      });
    } catch (e) {
      warn("intro", e);
    }
  }

  // ------------------------------------------------------------------ familia de la raza

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // nombres de la familia sin repetir mientras alcance la lista
  const usedKin = new Set();
  const pickName = (list) => {
    const free = list.filter((n) => !usedKin.has(n));
    const n = pick(free.length ? free : list);
    usedKin.add(n);
    return n;
  };
  const isKin = (n) => n && typeof n === "object" && typeof n.first === "string" && n.look && typeof n.look === "object";

  // Cara de pariente segun la raza: mismo tono de piel que tu avatar base.
  function kinLook(m, race) {
    const L = m.look;
    const mine = (D() && D().orig) || state.look || {};
    const base = BODY[race];
    if (race === "saiyan") {
      L.skin = mine.skin || L.skin;
      L.hair = "#241a15";
      L.eyes = "#2a1c14";
      L.xHair = pick(SAIYAN_BLACK);
    } else if (base) {
      L.skin = base.skin;
      L.eyes = base.eyes;
      L.xHair = base.xHair;
      L.beard = 0;
    }
    delete L.faceTat;
  }

  function renameInLog(from, to) {
    try {
      if (typeof log === "undefined" || !log || !from || from === to) return;
      for (const p of log.querySelectorAll("p")) {
        const re = new RegExp("\\b" + from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g");
        if (re.test(p.textContent)) p.innerHTML = p.innerHTML.replace(re, to);
      }
    } catch {}
  }

  // names=true solo al nacer (nadie conocia todavia a esa gente); despues solo la cara.
  function retouchKin(m, race, names) {
    if (!isKin(m) || m._dbz === race) return;
    m._dbz = race;
    if (names && NAMES[race]) {
      const old = m.first;
      m.first = pickName(NAMES[race][m.g === "f" || m.gender === "f" ? "f" : "m"]);
      renameInLog(old, m.first);
    }
    kinLook(m, race);
  }

  function walkTree(node, fn, depth = 0) {
    if (!node || depth > 8) return;
    if (Array.isArray(node)) return node.forEach((n) => walkTree(n, fn, depth + 1));
    if (typeof node !== "object") return;
    if (isKin(node)) fn(node);
    for (const k of ["p", "m", "gp", "kids", "children", "parents"])
      if (node[k] && typeof node[k] === "object") walkTree(node[k], fn, depth + 1);
  }

  function retouchFamily(names) {
    const race = (D() && D().race) || raceOfState();
    if (!race || race === "human") return; // el terricola ya es humano
    try {
      (state.parents || []).forEach((m) => retouchKin(m, race, names));
      (state.family || []).forEach((m) => retouchKin(m, race, names));
      if (state.ft) walkTree(state.ft, (m) => retouchKin(m, race, names));
    } catch (e) {
      warn("family", e);
    }
  }

  // Pelo DBZ solo para tu familia: los NPC random no deben salir con pelo dorado.
  function guardRandomLook() {
    const f = window.FL_GET_LOCAL_LOOK;
    if (typeof f !== "function" || f._dbz) return;
    const g = function () {
      const l = f.apply(this, arguments);
      if (l && typeof l.xHair === "string" && /^dbz/.test(l.xHair)) delete l.xHair;
      return l;
    };
    g._dbz = true;
    window.FL_GET_LOCAL_LOOK = g;
  }

  // ------------------------------------------------------------------ eventos

  function eventEligible(e, d) {
    const n = e.need;
    // de bebe solo pasan cosas de bebe; los eventos viejos (sin maxAge) empiezan a los 8
    if (state.age < 8 && !(n && n.maxAge != null)) return false;
    if (!n) return true;
    if (n.minAge != null && state.age < n.minAge) return false;
    if (n.maxAge != null && state.age > n.maxAge) return false;
    if (n.origin && [].concat(n.origin).indexOf(d.origin) < 0) return false;
    if (n.beaten && !(d.beaten || []).includes(n.beaten)) return false;
    if (n.pl && power(d) < n.pl) return false;
    if (n.race) {
      const list = [].concat(n.race);
      if (list.indexOf(d.race) < 0) return false;
    }
    if (n.form && d.form !== n.form) return false;
    if (n.noForm && d.form) return false;
    if (n.hasForm && !d.forms.includes(n.hasForm)) return false;
    if (n.master) {
      const m = MASTERS.find((x) => x.id === n.master);
      if (!m || (d.train[m.id] || 0) < m.sessions) return false;
    }
    if (n.balls && d.balls < n.balls) return false;
    if (n.skill && !hasSkill(d, n.skill)) return false;
    if (n.noSkill && hasSkill(d, n.noSkill)) return false;
    return true;
  }

  function pickEvent(d) {
    if (!EVENTS.length) return null;
    const ready = EVENTS.filter((e) => eventEligible(e, d));
    if (!ready.length) return null;
    const seen = d.seen || (d.seen = []);
    let pool = ready.filter((e) => seen.indexOf(e.i) < 0);
    if (pool.length < 10) pool = ready;
    const weightOf = (e) => (e.fx.unlock ? 0.18 : e.fx.ball ? 0.3 : e.fx.skill ? 0.35 : 1);
    let total = 0;
    for (const e of pool) total += weightOf(e);
    let r = Math.random() * total;
    for (const e of pool) {
      r -= weightOf(e);
      if (r <= 0) return e;
    }
    return pool[pool.length - 1];
  }

  function applyEvent(e, d) {
    const fx = e.fx || {};
    const out = [];
    if (fx.g) {
      const gain = Math.round(d.pl * fx.g);
      d.pl = Math.max(1, d.pl + gain);
      out.push(`${gain >= 0 ? "+" : ""}${fmt(gain)} power`);
    }
    if (fx.flat) {
      d.pl = Math.max(1, d.pl + fx.flat);
      out.push(`${fx.flat >= 0 ? "+" : ""}${fmt(fx.flat)} power`);
    }
    if (fx.ki) {
      const before = d.ki;
      d.ki = clamp(d.ki + fx.ki * d.kiMax, 0, d.kiMax);
      const diff = Math.round(d.ki - before);
      if (diff) out.push(`${diff > 0 ? "+" : ""}${diff} ki`);
    }
    if (fx.kiMax) {
      d.kiMax += fx.kiMax;
      out.push(`+${fx.kiMax} max ki`);
    }
    if (fx.hp) {
      d.hp = clamp(d.hp + fx.hp * d.hpMax, 1, d.hpMax);
      out.push(`${fx.hp > 0 ? "+" : ""}${Math.round(fx.hp * 100)}% health`);
    }
    if (fx.ball && d.balls < 7) {
      d.balls++;
      sfx("dragonball");
      out.push("+1 dragon ball");
    }
    if (fx.formOff && d.form) {
      d.form = null;
      applyHair();
      out.push("back to base form");
    }
    if (fx.unlock) {
      const f = formOf(fx.unlock);
      if (f && !d.forms.includes(f.id)) {
        if (power(d) >= f.req) {
          d.forms.push(f.id);
          d.form = f.id;
          applyHair();
          out.push(`awakened ${f.name}!`);
        } else out.push(`felt ${f.name}, but you need more power`);
      }
    }
    if (fx.skill && SKILLS[fx.skill]) out.push(learn(d, fx.skill, true));
    if (fx.mastery && SKILLS[fx.mastery] && hasSkill(d, fx.mastery)) {
      d.skx = d.skx || {};
      d.skx[fx.mastery] = (d.skx[fx.mastery] || 0) + 4;
      out.push(`${SKILLS[fx.mastery].name} mastery up`);
    }
    if (fx.train && d.master) {
      const m = MASTERS.find((x) => x.id === d.master);
      if (m && (d.train[m.id] || 0) < m.sessions) {
        d.train[m.id] = (d.train[m.id] || 0) + 1;
        out.push(`free session with ${m.name}`);
      }
    }
    return out;
  }

  function fireEvent() {
    const d = ensure();
    if (!d || state.dead || d.fight) return null;
    const e = pickEvent(d);
    if (!e) return null;
    if (!d.seen) d.seen = [];
    d.seen.push(e.i);
    if (d.seen.length > 240) d.seen = d.seen.slice(-120);
    const bits = applyEvent(e, d);
    sayLine(`【${e.cat}】 ${e.title}. ${e.text}`);
    save();
    repaint();
    try {
      if (typeof jCard === "function")
        jCard({
          tag: e.cat,
          iconSrc: EVENT_ICON[e.cat] || "dbz/items/item-02.png",
          title: e.title,
          lead: `${esc(e.text)}${bits.length ? `<br><small>${esc(bits.join(" · "))}</small>` : ""}`,
          rows: [
            ["Power level", fmt(power(d))],
            ["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`],
          ],
          ok: () => {},
        });
    } catch (err) {
      warn("evento", err);
    }
    return e;
  }

  // ------------------------------------------------------------------ año

  function yearly() {
    const d = ensure();
    if (!d || !isDbz() || state.dead) return;
    if (d.lastYear === state.age) return;
    d.lastYear = state.age;
    if (d.injury > 0) d.injury--;
    d.hp = Math.min(d.hpMax, d.hp + (d.race === "namek" ? 30 : 12)); // el namekiano regenera
    // al cumplir 16 el juego pone el pelo elegido en New Life: reaplicar la raza/forma
    try {
      if (BODY[d.race] && !d.form && state.look.xHair !== BODY[d.race].xHair) state.look.xHair = BODY[d.race].xHair;
      applyLook();
      retouchFamily(false);
    } catch (e) {
      warn("look", e);
    }
    const target = 100 + rankIndex(power(d)) * 40;
    d.kiMax = Math.max(d.kiMax, target);
    d.ki = Math.min(d.kiMax, d.ki + d.kiMax * 0.5);
    if (d.balls < 7 && Math.random() < 0.12) {
      d.balls++;
      sfx("dragonball");
      sayLine("I found a dragon ball lying in a field.");
    }
    save();
    repaint();
    if (!d.fight && !eventOpen()) {
      let shown = false;
      try {
        shown = worldYear(d);
      } catch (e) {
        warn("world", e);
      }
      if (!shown && Math.random() < 0.55) fireEvent();
    }
  }

  const eventOpen = () => {
    const w = document.getElementById("evWrap");
    return !!w && w.classList.contains("open");
  };

  // ------------------------------------------------------------------ tarjetas

  function rowsOf(d) {
    const f = activeForm();
    return [
      ["Power level", fmt(power(d))],
      ["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`],
      ["Rank", rankOf(power(d)).name],
      ["Origin", (originOf(d) || {}).name || "Unknown"],
      ...(d.injury > 0 ? [["Condition", `Injured (${d.injury} yr) · -15% power`]] : []),
      ["Transformation", f ? `${f.name} ×${f.mult}` : "Base form"],
      ["Dragon balls", `${d.balls}/7`],
      ["Skills", `${skillsOf(d).length}/${SKILL_ORDER.length}`],
    ];
  }

  function hub() {
    const d = ensure();
    if (!d) return;
    const choices = [
      ["Train", () => trainMenu(), "green"],
      ["Meditate (restore ki)", () => meditate(), "tgreen"],
    ];
    choices.push(["Skills", () => skillsCard(), "dark"]);
    if (d.forms.length) choices.push(["Transform", () => formMenu(), "gold"]);
    if (d.fight) choices.push(["Continue fight", () => fightCard(), "dark"]);
    else choices.push(["Find a fight", () => fightMenu(), "dark"]);
    if (d.senzu > 0) choices.push([`Eat a senzu bean (${d.senzu})`, () => eatSenzu(), "tgreen"]);
    if (d.balls >= 7) choices.push(["Summon Shenron", () => wishMenu(), "gold"]);
    choices.push(["Close", () => {}, "gray"]);
    try {
      jCard({
        tag: "Dragon Ball Z",
        iconSrc: "dbz/items/item-02.png",
        title: "Ki Warrior",
        lead: "Your warrior life, inside the usual game.",
        rows: rowsOf(d),
        choices,
        close: () => {},
      });
    } catch (e) {
      warn("hub", e);
    }
  }

  const stars = (n) => "\u2605".repeat(n) + "\u2606".repeat(5 - n);
  const typeTag = (k) => (k.type === "atk" ? `${k.ki} ki` : k.type === "util" ? `${k.ki} ki \u00b7 special` : "passive");

  function skillsCard() {
    const d = ensure();
    if (!d) return;
    const rows = [];
    for (const id of SKILL_ORDER) {
      const k = SKILLS[id];
      if (hasSkill(d, id)) {
        const gear = k.gear && !(d.skills || []).includes(id) ? " \u00b7 gear" : "";
        rows.push([k.name, `${typeTag(k)} \u00b7 Lv ${skillLvl(d, id)} ${stars(skillLvl(d, id))}${gear}`]);
      } else rows.push([k.name, `Locked \u00b7 ${k.src}`]);
    }
    try {
      jCard({
        tag: "Skills",
        iconSrc: MASTER_IMG.roshi,
        title: "Skills",
        lead: "Learn them from masters, manuals, gear, events and fights. Using them in combat levels them up.",
        rows,
        choices: [["Back", () => hub(), "gray"]],
      });
    } catch (e) {
      warn("skillsCard", e);
    }
  }

  function skillFightMenu() {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f) return;
    const choices = [];
    for (const id of SKILL_ORDER) {
      const k = SKILLS[id];
      if (k.type === "passive" || !hasSkill(d, id)) continue;
      choices.push([`${k.name} (${k.ki} ki) Lv ${skillLvl(d, id)}`, () => turn("sk:" + id), k.type === "util" ? "tgreen" : "gold"]);
    }
    if (!choices.length) choices.push(["You have no combat skills yet", () => fightCard(), "gray"]);
    choices.push(["Back", () => fightCard(), "gray"]);
    try {
      jCard({
        tag: "Skills",
        iconSrc: MASTER_IMG.roshi,
        title: "Which skill?",
        rows: [["Ki", `${Math.round(f.ki)}/${Math.round(d.kiMax)}`]],
        choices,
      });
    } catch (e) {
      warn("skillFightMenu", e);
    }
  }

  function trainMenu() {
    const d = ensure();
    if (!d) return;
    const choices = [];
    for (const m of MASTERS) {
      const done = d.train[m.id] || 0;
      if (power(d) >= m.req && done < m.sessions)
        choices.push([`${m.name} (${done}/${m.sessions})`, () => train(m.id), "green"]);
    }
    choices.push(["Train alone (+power)", () => solo(), "dark"]);
    choices.push(["Back", () => hub(), "gray"]);
    try {
      jCard({
        tag: "Training",
        iconSrc: MASTER_IMG.roshi,
        title: "Who do you train with?",
        rows: [["Power level", fmt(power(d))]],
        choices,
      });
    } catch (e) {
      warn("trainMenu", e);
    }
  }

  function train(masterId) {
    const d = ensure();
    const m = MASTERS.find((x) => x.id === masterId);
    if (!d || !m) return;
    const done = d.train[m.id] || 0;
    if (power(d) < m.req || done >= m.sessions) return;
    const left = m.sessions - done;
    const gain = left === 1 ? m.cap - d.pl : Math.max(1, Math.round((m.cap - d.pl) * BAL.trainGain));
    d.train[m.id] = done + 1;
    d.pl = Math.round(d.pl + Math.max(1, gain));
    d.ki = d.kiMax;
    d.master = m.id;
    const text =
      left === 1
        ? `I finished training with ${m.name}. I learned ${m.skill} and my power reached ${fmt(d.pl)}.`
        : `I trained with ${m.name} (${done + 1}/${m.sessions}). Power: ${fmt(d.pl)}.`;
    if (left === 1) learn(d, m.sk, true);
    sayLine(text);
    save();
    repaint();
    try {
      jCard({
        tag: "Training",
        iconSrc: m.art,
        title: m.name,
        lead: esc(text),
        rows: [
          ["Power level", fmt(power(d))],
          ["Rank", rankOf(power(d)).name],
        ],
        ok: () => hub(),
      });
    } catch {}
  }

  function solo() {
    const d = ensure();
    if (!d) return;
    const gain = Math.max(1, Math.round(d.pl * 0.06 * (1 + bonus(d).train)));
    d.pl += gain;
    d.ki = d.kiMax;
    d.hp = Math.min(d.hpMax, d.hp + 10);
    let text = `I trained alone until I ran out of breath. +${fmt(gain)} power.`;
    const chance = d.race === "namek" ? 0.16 : 0.07;
    if (!hasSkill(d, "masenko") && power(d) >= 100 && Math.random() < chance) {
      learn(d, "masenko", true);
      text += " Out of nowhere I figured out the Masenko.";
    }
    sayLine(text);
    save();
    repaint();
    try {
      jCard({
        tag: "Training",
        iconSrc: MASTER_IMG.popo,
        title: "Training",
        lead: esc(text),
        rows: [["Power level", fmt(power(d))], ["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`]],
        ok: () => hub(),
      });
    } catch {}
  }

  function meditate() {
    const d = ensure();
    if (!d) return;
    d.ki = d.kiMax;
    d.hp = Math.min(d.hpMax, d.hp + 15);
    const text = "I meditated until my ki was full again.";
    sayLine(text);
    save();
    repaint();
    try {
      jCard({
        tag: "Ki",
        iconSrc: MASTER_IMG.kami,
        title: "Meditation",
        lead: esc(text),
        rows: [["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`]],
        ok: () => hub(),
      });
    } catch {}
  }

  function formMenu() {
    const d = ensure();
    if (!d) return;
    const choices = d.forms.map((id) => {
      const f = formOf(id);
      return [
        `${f.name}${d.form === id ? " (active)" : ""}`,
        () => setForm(id),
        d.form === id ? "gray" : "gold",
      ];
    });
    if (d.form) choices.push(["Return to base form", () => setForm(null), "gray"]);
    choices.push(["Back", () => hub(), "gray"]);
    try {
      jCard({
        tag: "Transformation",
        iconSrc: (activeForm() || {}).id ? "dbz/bosses/boss-05-ozaru.png" : "dbz/items/item-02.png",
        title: "Transformations",
        lead: "To activate a form you need its minimum power and full ki.",
        rows: [["Power level", fmt(power(d))], ["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`]],
        choices,
      });
    } catch {}
  }

  function setForm(id) {
    const d = ensure();
    if (!d) return;
    if (!id) {
      d.form = null;
      applyHair();
      sayLine("I returned to base form.");
      save();
      repaint();
      return hub();
    }
    const f = formOf(id);
    if (!f || !d.forms.includes(id)) return;
    if (!formReady(f, d)) {
      const text = `I can't activate ${f.name}: I need ${fmt(f.req)} power and full ki (${Math.round(d.ki)}/${Math.round(d.kiMax)}).`;
      sayLine(text);
      try {
        jCard({
          tag: "Transformation",
          iconSrc: "dbz/bosses/boss-05-ozaru.png",
          title: f.name,
          lead: esc(text),
          ok: () => formMenu(),
        });
      } catch {}
      return;
    }
    d.form = id;
    applyHair();
    sfx(formSnd(d.race, id), 0.8);
    sayLine(`${f.name}! Power ×${f.mult}.`);
    save();
    repaint();
    try {
      jCard({
        tag: "Transformation",
        iconSrc: "dbz/bosses/boss-05-ozaru.png",
        title: f.name,
        lead: f.desc,
        rows: [["Total power", fmt(power(d))]],
        ok: () => hub(),
      });
    } catch {}
  }

  // ------------------------------------------------------------------ combate

  function fightMenu() {
    const d = ensure();
    if (!d) return;
    const choices = FOES.map((f) => {
      const young = state.age < (f.minAge || 0);
      const locked = young || power(d) < f.req;
      return [
        young ? `${f.name} · needs age ${f.minAge}` : locked ? `${f.name} · needs ${fmt(f.req)} power` : `${f.name} · ${fmt(f.pl)}`,
        () => startFight(f.id),
        locked ? "gray" : power(d) >= f.pl ? "green" : "dark",
      ];
    });
    if (state.age >= 6)
      SPARS.slice()
        .reverse()
        .forEach((sp, i) =>
          choices.unshift([
            `Spar: ${sp.name} · ${fmt(Math.max(2, Math.round(power(d) * sp.mult)))}`,
            () =>
              startGenerated(
                { id: "s:" + sp.name, name: sp.name, art: sp.art, pl: Math.max(2, Math.round(power(d) * sp.mult)), saga: "Sparring" },
                { kind: "spar" },
              ),
            i === 0 ? "dark" : "green",
          ]),
        );
    choices.push(["Back", () => hub(), "gray"]);
    try {
      jCard({
        tag: "Combat",
        iconSrc: "dbz/bosses/boss-09.png",
        title: "Pick your fight",
        rows: [["Your power", fmt(power(d))]],
        choices,
      });
    } catch {}
  }

  function startFight(foeId, opt) {
    const d = ensure();
    const foe = FOES.find((f) => f.id === foeId);
    if (!d || !foe || state.dead) return;
    opt = opt || {};
    if (!opt.force && state.age < (foe.minAge || 0)) {
      try {
        jCard({
          tag: "Combat",
          iconSrc: foe.art,
          title: "Too young",
          lead: `${esc(foe.name)} is way beyond a kid like you. Come back at ${foe.minAge}. For now: spar, train and enter the junior tournaments.`,
          ok: () => fightMenu(),
        });
      } catch {}
      return;
    }
    if (!opt.force && power(d) < foe.req) {
      try {
        jCard({
          tag: "Combat",
          iconSrc: foe.art,
          title: `${foe.name} is out of your league`,
          lead: `You need at least ${fmt(foe.req)} power to even face ${foe.name}. You have ${fmt(power(d))}. Train more, then come back.`,
          ok: () => fightMenu(),
        });
      } catch {}
      return;
    }
    d.fight = { id: foe.id, hp: 100, ki: 40, turn: 0, log: [] };
    if (opt.kind) d.fight.kind = opt.kind;
    if (opt.skip) d.fight.skip = true;
    save();
    fightCard();
  }

  // pelea contra un rival generado (sparring / torneo): el rival vive dentro del estado de la pelea
  function startGenerated(foe, extra) {
    const d = ensure();
    if (!d || state.dead) return;
    d.fight = Object.assign({ id: foe.id, foe, hp: 100, ki: 40, turn: 0, log: [] }, extra || {});
    save();
    fightCard();
  }

  // Sonidos: usa los de /sounds del juego. Para cambiar uno: window.FL_DBZ_SFX = { hit: "dbz/sfx/hit.mp3" } (antes de cargar dbz.js)
  const SFX = {
    hit: ["sounds/a16_SFX_UFM_Hit.wav", "sounds/a16_SFX_UFM_Hit_2.wav"],
    block: ["sounds/a16_SFX_UFM_BlockedHit.wav", "sounds/a16_SFX_UFM_BlockedHit_2.wav", "sounds/a16_SFX_UFM_BlockedHit_3.wav"],
    ko: ["sounds/a16_SFX_UFM_Knockout.wav"],
    beam: "sounds/laser-hum.mp3",
    boom: "sounds/explosion-real.ogg",
    charge: "sounds/a16_sndBugleCharge.wav",
    thunder: "sounds/a16_sndThunder.wav",
    tick: "sounds/clock-tick.mp3",
    siren: "sounds/siren.mp3",
    bell: "sounds/a16_sndClosingBell.wav",
    win: "sounds/a16_sndCasinoWin1.wav",
    lose: "sounds/a16_sndCasinoLose1.wav",
    champ: "sounds/a16_sndBugleSuccess.wav",
    jeer: "sounds/crowd-jeer.wav",
    level: "sounds/a16_sndAchievement.wav",
  };
  const sfx = (k, vol) => {
    try {
      if (window.SETTINGS_UI && window.SETTINGS_UI.settings && !window.SETTINGS_UI.settings.sound) return;
      const o = (window.FL_DBZ_SFX || {})[k];
      const v = o || SFX[k];
      const src = Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
      if (!src) return;
      const a = new Audio(src);
      a.volume = vol || 0.7;
      a.play().catch(() => {});
    } catch {}
  };

  // Problemas en pelea (bleed/dazed/weak) y lesion que dura anos
  const STATUS = {
    bleed: { name: "Bleeding", turns: 3, desc: "-4% health each turn" },
    dazed: { name: "Dazed", turns: 2, desc: "attacks can miss" },
    weak: { name: "Weakened", turns: 3, desc: "-25% damage" },
  };
  function addStatus(f, kind, log) {
    const st = STATUS[kind];
    if (!st) return;
    f.st = f.st || {};
    f.st[kind] = st.turns;
    if (log) log(`${st.name}! (${st.desc})`);
  }
  const stText = (f) =>
    Object.keys(f.st || {})
      .filter((k) => f.st[k] > 0 && STATUS[k])
      .map((k) => `${STATUS[k].name} (${f.st[k]})`)
      .join(", ");
  const randStatus = () => ["bleed", "dazed", "weak"][Math.floor(Math.random() * 3)];

  // Sonido de cada skill y de cada forma (dbz/dbz-sfx.js trae los archivos y su duracion real en window.FL_DBZ_SFX_LEN)
  const SKILL_SND = {
    kamehameha: "kamehameha", masenko: "masenko", galick: "galick", death_beam: "deathbeam", kienzan: "kienzan",
    spirit_bomb: "spiritbomb", solar_flare: "solarflare", instant: "teleport", pole_strike: "hit",
  };
  const RAID_SND = { buu: "mus_buu", cell: "mus_cell" };
  const formSnd = (race, id) => ["transform", "transform2", "transform3", "transform4"][Math.min(3, Math.max(0, formsOf(race).findIndex((x) => x.id === id)))];
  const sfxLen = (k) => Number((window.FL_DBZ_SFX_LEN || {})[k]) || 0;

  // Cinematica corta: muestra la tecnica mientras suena, espera lo que dura el audio (entre 0.9 y 3.2 s) y sigue.
  // Tocando OK se salta. Si no hay audio para esa clave o estan apagados los eventos (tests), solo suena y sigue.
  function playCine(c, next) {
    const len = sfxLen(c.key);
    if (!len || window.FL_DBZ_NO_FEVENTS || window.FL_DBZ_NO_CINE || typeof jCard !== "function") {
      sfx(c.key, 0.8);
      return next();
    }
    sfx(c.key, 0.8);
    const token = Math.random();
    window.__dbzCine = token;
    const go = () => {
      if (window.__dbzCine !== token) return;
      window.__dbzCine = null;
      next();
    };
    try {
      jCard({ tag: c.tag || "Technique", iconSrc: c.art, title: c.title, lead: esc(c.lead || ""), ok: go });
    } catch {
      window.__dbzCine = null;
      return next();
    }
    setTimeout(() => {
      if (window.__dbzCine !== token) return;
      const w = document.getElementById("evWrap");
      if (w) w.classList.remove("open");
      go();
    }, clamp(len * 1000, 900, 3200) + 250);
  }

  const foeOf = (f) => f.foe || FOES.find((x) => x.id === f.id);
  const eff = (a, b) => Math.pow(clamp(a / Math.max(1, b), 0.05, 20), 0.42);

  function fightCard() {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f) return;
    const foe = foeOf(f);
    const p = power(d);
    const choices = [
      ["Punch", () => turn("hit"), "gray"],
      ["Ki blast (40 ki)", () => turn("ki"), "tgreen"],
      ["Charge ki", () => turn("charge"), "dark"],
    ];
    if (skillsOf(d).some((id) => SKILLS[id].type !== "passive")) choices.push(["Skills", () => skillFightMenu(), "gold"]);
    if (d.forms.length && !d.form) choices.push(["Transform", () => turn("form"), "gold"]);
    choices.push(["Flee", () => flee(), "tred"]);
    try {
      jCard({
        tag: foe.saga,
        iconSrc: foe.art,
        title: foe.name,
        lead: (f.log[f.log.length - 1] || "The fight begins.") + (activeForm() ? `<br><small>${esc(activeForm().name)} active.</small>` : ""),
        rows: [
          ["You", `${fmt(p)} · ${Math.max(0, Math.round(d.hp))}% health`],
          [foe.name, `${fmt(foe.pl)} · ${Math.max(0, Math.round(f.hp))}% health`],
          ["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`],
          ...(stText(f) ? [["Status", stText(f)]] : []),
        ],
        choices,
      });
    } catch (e) {
      warn("fightCard", e);
    }
  }

  function turn(action) {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f) return;
    const foe = foeOf(f);
    const log = (t) => {
      f.log.push(t);
      if (f.log.length > 6) f.log.shift();
    };
    const p = Math.round(power(d) * (f.st && f.st.weak > 0 ? 0.75 : 1));
    let dealt = 0;
    if (f.st && f.st.dazed > 0 && /^(hit|ki|sk:)/.test(action) && Math.random() < 0.4) {
      f.st.dazed--;
      log("I'm dazed and my attack missed.");
      action = "miss";
    }

    if (action === "miss") {
      // turno perdido por aturdimiento
    } else if (action === "charge") {
      sfx("kicharge", 0.6);
      const rate = d.race === "human" ? 60 : 45; // el terricola controla mejor el ki
      f.ki = Math.min(d.kiMax, f.ki + rate);
      d.ki = Math.min(d.kiMax, d.ki + rate * 0.5);
      log(`Charged ki (+${rate}).`);
    } else if (action === "form") {
      const next = formsOf(d.race).find((x) => d.forms.includes(x.id) && x.id !== d.form);
      if (!next) log("No other transformation.");
      else if (!formReady(next, d)) log(`I can't use ${next.name}: not enough power or full ki.`);
      else {
        d.form = next.id;
        applyHair();
        f.cine = { key: formSnd(d.race, next.id), tag: "Transformation", title: next.name, art: "dbz/bosses/boss-05-ozaru.png" };
        log(`${next.name}! Power ×${next.mult}.`);
      }
    } else if (action.indexOf("sk:") === 0) {
      const id = action.slice(3);
      const k = SKILLS[id];
      if (!k || k.type === "passive" || !hasSkill(d, id)) log("I don't know that skill.");
      else if (f.ki < k.ki) {
        log(`Not enough ki for ${k.name}.`);
        return fightCard();
      } else {
        f.ki -= k.ki;
        f.cine = { key: SKILL_SND[id] || "hit", title: `${k.name}!`, art: foe.art };
        d.skx = d.skx || {};
        d.skx[id] = (d.skx[id] || 0) + 1;
        const lv = 1 + (skillLvl(d, id) - 1) * 0.1;
        if (k.mult) {
          dealt = Math.round(14 * eff(p * k.mult * lv, foe.pl));
          f.hp -= dealt;
        }
        if (id === "solar_flare") {
          f.skip = true;
          log(`${k.name}! ${foe.name} is blinded.`);
        } else if (id === "instant") {
          f.skip = true;
          log(`${k.name}: I appear behind ${foe.name}. ${dealt}% damage.`);
        } else log(`${k.name}: ${dealt}% damage.`);
      }
    } else if (action === "ki") {
      if (f.ki < 40) log("Not enough ki.");
      else {
        f.ki -= 40;
        sfx("kiblast");
        dealt = Math.round(14 * eff(p * 1.6, foe.pl));
        f.hp -= dealt;
        log(`Ki blast: ${dealt}% damage.`);
      }
    } else {
      sfx("hit");
      dealt = Math.round(14 * eff(p, foe.pl));
      f.hp -= dealt;
      log(`Punch: ${dealt}% damage.`);
    }

    const c = f.cine;
    delete f.cine;
    const cont = () => (f.hp <= 0 ? win() : foePhase(d, f, foe, p, action, log));
    if (c) {
      c.lead = f.log[f.log.length - 1] || "";
      return playCine(c, cont);
    }
    return cont();
  }

  function foePhase(d, f, foe, p, action, log) {
    if (f.skip) {
      f.skip = false;
      log(`${foe.name} can't counter.`);
    } else if (action !== "form" || Math.random() < 0.5) {
      const cut = clamp(passive(d, "cut"), 0, 0.6);
      const hit = Math.max(1, Math.round(11 * eff(foe.pl, p) * (1 - cut)));
      const drill = f.kind === "spar" || f.kind === "tourney";
      // contragolpe: a veces el ataque del rival se anuncia y tienes segundos para reaccionar
      if (f.hp > 0 && d.hp - hit > 0 && !window.FL_DBZ_NO_FEVENTS && Math.random() < (drill ? 0.45 : 0.3)) {
        if (attackPrompt(d, f, foe, p, hit)) return;
      }
      d.hp -= hit;
      sfx("hit", 0.55);
      log(`${foe.name} fires back: ${hit}% damage.`);
    }
    return endTurn(d, f, foe, p);
  }

  function endTurn(d, f, foe, p) {
    const log = (t) => {
      f.log.push(t);
      if (f.log.length > 6) f.log.shift();
    };
    if (f.hp <= 0) return win();
    const rg = passive(d, "regen");
    if (rg && d.hp > 0) d.hp = Math.min(d.hpMax, d.hp + Math.round(d.hpMax * rg));
    if (f.st) {
      if (f.st.bleed > 0) {
        const bl = Math.max(1, Math.round(d.hpMax * 0.04));
        d.hp -= bl;
        log(`I'm bleeding: -${bl}% health.`);
      }
      for (const k of Object.keys(f.st)) if (f.st[k] > 0) f.st[k]--;
    }
    f.turn++;
    if (d.hp <= 0) return lose();
    if (maybeFightEvent(d, f, foe, p)) return;
    save();
    fightCard();
  }

  // ---------------------------------------------------------- contragolpes (el rival ataca, tu reaccionas)
  function attackPrompt(d, f, foe, p, hit) {
    const what = pick(["throws a flurry of punches", "fires a ki blast", "lunges with a kick", "dives straight at me", "charges a heavy strike"]);
    const token = Math.random();
    window.__dbzFe = token;
    // el aviso fuerte (carga de Vegeta) solo suena con ataques de ki; los fisicos no llevan sonido, el contador ya marca el tiempo
    if (/ki blast|heavy strike/.test(what)) sfx(/ki blast/.test(what) ? "kicharge" : "warn", 0.5);
    const e = eff(p, foe.pl);
    const dodgeP = clamp(0.5 * e, 0.2, 0.85);
    const counterP = clamp(0.42 * e, 0.15, 0.7);
    const opts = [
      ["Dodge", "dodge", dodgeP, "gray"],
      ["Block", "block", 1, "gray"],
      ["Counter-strike", "counter", counterP, "tred"],
    ];
    if (hasSkill(d, "ki_sense")) opts.push(["Read it (Ki Sense)", "sense", 0.85, "gold"]);
    if (hasSkill(d, "instant") && f.ki >= 30) opts.push(["Instant Transmission (30 ki)", "instant", 0.85, "gold"]);
    if (hasSkill(d, "kamehameha") && f.ki >= 40) opts.push(["Beam clash (40 ki)", "clash", 0.6, "gold"]);
    const choices = opts.map((o) => [o[0], () => attackResolve(d, f, foe, p, hit, o[1], o[2]), o[3]]);
    try {
      jCard({
        tag: "Counter",
        iconSrc: foe.art,
        title: `${foe.name} attacks!`,
        lead: esc(`${foe.name} ${what}. React!`),
        rows: [["You", `${Math.max(0, Math.round(d.hp))}% health`], [foe.name, `${Math.max(0, Math.round(f.hp))}% health`]],
        choices,
      });
    } catch {
      return false;
    }
    fevTimer(3, token, () => attackResolve(d, f, foe, p, hit, "late", 0));
    return true;
  }

  function attackResolve(d, f, foe, p, hit, kind, prob) {
    const dd = ensure();
    if (!dd || !dd.fight) return;
    d = dd;
    f = d.fight;
    const log = (t) => {
      f.log.push(t);
      if (f.log.length > 6) f.log.shift();
    };
    const ok = kind === "block" || Math.random() < prob;
    const hurt = (mult, stChance) => {
      const v = Math.max(1, Math.round(hit * mult));
      d.hp -= v;
      sfx("hit", 0.6);
      if (stChance && Math.random() < stChance) addStatus(f, randStatus(), log);
      return v;
    };
    if (kind === "late") log(`I froze and ${foe.name} landed it: -${hurt(1.3, 0.5)}% health.`);
    else if (kind === "block") {
      sfx("block");
      log(`I blocked it: -${Math.max(1, Math.round(hit * 0.5))}% health.`);
      d.hp -= Math.max(1, Math.round(hit * 0.5));
    } else if (kind === "dodge") {
      if (ok) {
        f.ki = Math.min(d.kiMax, f.ki + 5);
        log("I slipped past it. No damage.");
      } else log(`Too slow: -${hurt(1, 0.25)}% health.`);
    } else if (kind === "counter") {
      if (ok) {
        const c = Math.max(1, Math.round(14 * 1.3 * eff(p, foe.pl)));
        f.hp -= c;
        sfx("hit");
        log(`Counter-strike! ${foe.name} -${c}% health, and I took nothing.`);
      } else log(`The counter failed: -${hurt(1.4, 0.4)}% health.`);
    } else if (kind === "sense") {
      if (ok) log("I felt it coming and stepped aside.");
      else log(`I read it wrong: -${hurt(1, 0.2)}% health.`);
    } else if (kind === "instant") {
      f.ki -= 30;
      sfx("teleport");
      if (ok) {
        const c = Math.max(1, Math.round(12 * eff(p, foe.pl)));
        f.hp -= c;
        sfx("hit");
        log(`I teleported behind ${foe.name}. -${c}% health.`);
      } else log(`I mistimed it: -${hurt(1, 0.2)}% health.`);
    } else if (kind === "clash") {
      f.ki -= 40;
      sfx("kamefire");
      if (ok) {
        const c = Math.max(1, Math.round(18 * eff(p, foe.pl)));
        f.hp -= c;
        d.hp -= Math.max(1, Math.round(hit * 0.4));
        log(`Beam clash! ${foe.name} -${c}% health.`);
      } else log(`The beam lost: -${hurt(1.2, 0.35)}% health.`);
    }
    d.skx = d.skx || {};
    if (kind === "instant") d.skx.instant = (d.skx.instant || 0) + 1;
    if (kind === "clash") d.skx.kamehameha = (d.skx.kamehameha || 0) + 1;
    if (kind === "sense") d.skx.ki_sense = (d.skx.ki_sense || 0) + 1;
    return endTurn(d, f, foe, p);
  }

  // ---------------------------------------------------------- sparring y torneos
  function winKind(d, f, foe) {
    const base = d.pl;
    delete d.fight;
    sfx(f.kind === "spar" ? "sparwin" : "win");
    if (f.kind === "spar") {
      const gain = Math.max(1, Math.round(base * 0.03 * clamp(foe.pl / Math.max(1, power(d)), 0.4, 1.6)));
      d.pl += gain;
      d.hp = Math.max(d.hp, Math.round(d.hpMax * 0.6));
      sayLine(`I beat ${foe.name} in sparring. +${fmt(gain)} power.`);
      save();
      repaint();
      try {
        jCard({ tag: "Victory", iconSrc: foe.art, title: `You beat ${foe.name}`, lead: `Good session. +${fmt(gain)} power.`, rows: [["Power level", fmt(power(d))]], ok: () => hub() });
      } catch {}
      return;
    }
    d.pl += Math.max(1, Math.round(base * 0.04));
    if (f.round >= f.rounds) return endTour(d, f, true);
    d.tour = { kind: f.tkind, round: f.round, rounds: f.rounds };
    d.hp = Math.min(d.hpMax, d.hp + Math.round(d.hpMax * 0.25));
    d.ki = Math.min(d.kiMax, d.ki + d.kiMax * 0.3);
    sayLine(`I won round ${f.round} of the ${f.tname}.`);
    save();
    repaint();
    try {
      jCard({
        tag: f.tname,
        iconSrc: foe.art,
        title: `Round ${f.round} won`,
        lead: `${esc(foe.name)} is out. ${f.rounds - f.round} round${f.rounds - f.round > 1 ? "s" : ""} to go.`,
        rows: [["Health", `${Math.round(d.hp)}%`], ["Ki", `${Math.round(d.ki)}/${Math.round(d.kiMax)}`]],
        choices: [
          ["Next round", () => tourRound(), "green"],
          ["Withdraw", () => { delete d.tour; save(); }, "gray"],
        ],
      });
    } catch {}
  }

  function endTour(d, f, champ) {
    const cfg = TOURS[f.tkind];
    delete d.tour;
    if (!champ) return;
    sfx("champ");
    const prize = Math.round(cfg.prize * (1 + rankIndex(power(d)) * 0.6));
    const gain = Math.max(1, Math.round(d.pl * 0.08));
    d.pl += gain;
    state.money = money() + prize;
    d.titles = (d.titles || 0) + 1;
    sayLine(`I won the ${cfg.name}! Prize: ${priceStr(prize)}. +${fmt(gain)} power.`);
    save();
    repaint();
    try {
      jCard({
        tag: cfg.name,
        iconSrc: MASTER_IMG.whis,
        title: "Champion!",
        lead: `The crowd chants my name. Prize: ${esc(priceStr(prize))}. +${esc(fmt(gain))} power.`,
        rows: [["Titles", String(d.titles)], ["Power level", fmt(power(d))]],
        ok: () => {},
      });
    } catch {}
  }

  function tourRound() {
    const d = ensure();
    const t = d && d.tour;
    if (!t || d.fight) return;
    const cfg = TOURS[t.kind];
    t.round++;
    const mult = cfg.mult[t.round - 1] * (0.92 + Math.random() * 0.16);
    const foe = { id: "t:" + t.round, name: pick(FIGHTER_NAMES), art: pick(FIGHTER_ART), pl: Math.max(2, Math.round(power(d) * mult)), saga: `${cfg.name} · Round ${t.round}/${t.rounds}` };
    startGenerated(foe, { kind: "tourney", round: t.round, rounds: t.rounds, tname: cfg.name, tkind: t.kind });
  }

  function startTour(kind) {
    const d = ensure();
    if (!d || !TOURS[kind] || d.fight) return;
    d.tour = { kind, round: 0, rounds: TOURS[kind].rounds };
    sfx("bell");
    d.hp = Math.max(d.hp, Math.round(d.hpMax * 0.7));
    d.ki = Math.max(d.ki, Math.round(d.kiMax * 0.7));
    tourRound();
  }

  function showTourInvite(kind) {
    const d = ensure();
    const cfg = TOURS[kind];
    if (!d || !cfg) return false;
    try {
      jCard({
        tag: cfg.name,
        iconSrc: MASTER_IMG.whis,
        title: `${cfg.name} is open`,
        lead: kind === "junior" ? "The junior bracket has room for one more kid. Three rounds, no mercy." : "The big tournament is back. Four rounds against the strongest fighters around.",
        rows: [["Rounds", String(cfg.rounds)], ["Your power", fmt(power(d))]],
        choices: [
          ["Enter", () => startTour(kind), "green"],
          ["Skip it", () => {}, "gray"],
        ],
      });
    } catch {
      return false;
    }
    return true;
  }

  // ---------------------------------------------------------- raids de jefes de saga
  function nextRaidFoe(d) {
    let i = d.raidIdx || 0;
    while (i < RAID_ORDER.length && (d.beaten || []).includes(RAID_ORDER[i])) i++;
    if (i >= RAID_ORDER.length) {
      d.raidIdx = RAID_ORDER.length;
      return null;
    }
    d.raidIdx = i + 1;
    return RAID_ORDER[i];
  }

  function raidFight(foe, protect) {
    const d = ensure();
    if (!d || d.fight) return;
    if (protect) sayLine(`I stood in front of my family while ${foe.name} came down.`);
    startFight(foe.id, { force: true, kind: "raid", skip: !!protect });
  }

  function raidFlee(foe, late) {
    const d = ensure();
    if (!d) return;
    const lost = Math.round(money() * (late ? 0.2 : 0.1));
    state.money = Math.max(0, money() - lost);
    sayLine(late ? `I froze while ${foe.name} wrecked everything. I lost ${priceStr(lost)}.` : `I got my family out and ran from ${foe.name}. The place was wrecked. I lost ${priceStr(lost)}.`);
    save();
    repaint();
    try {
      jCard({ tag: "Raid", iconSrc: foe.art, title: late ? "You froze" : "You ran", lead: `${esc(foe.name)} wrecked the place. You lost ${esc(priceStr(lost))}. Get stronger before the next one.`, ok: () => {} });
    } catch {}
  }

  function raidServe(foe) {
    const d = ensure();
    if (!d) return;
    const gain = Math.max(1, Math.round(d.pl * 0.05));
    d.pl += gain;
    sayLine(`I knelt to ${foe.name} and joined the raid. +${fmt(gain)} power. I'm not proud of it.`);
    save();
    repaint();
    try {
      jCard({ tag: "Raid", iconSrc: foe.art, title: `You serve ${foe.name}`, lead: `Power flows to the ones who side with the strong. +${esc(fmt(gain))} power.`, ok: () => {} });
    } catch {}
  }

  function showRaid(id) {
    const d = ensure();
    const foe = FOES.find((x) => x.id === id);
    if (!d || !foe || d.fight) return false;
    const token = Math.random();
    window.__dbzFe = token;
    sfx(RAID_SND[foe.id] || "siren");
    const place = state.city || "my home";
    const ch = [
      ["Fight", () => raidFight(foe, false), "tred"],
      ["Protect my family", () => raidFight(foe, true), "gold"],
      ["Flee", () => raidFlee(foe, false), "gray"],
    ];
    if (d.race === "frost" && (foe.id === "frieza" || foe.id === "ginyu")) ch.push([`Serve ${foe.name}`, () => raidServe(foe), "dark"]);
    try {
      jCard({
        tag: "Raid",
        iconSrc: foe.art,
        title: `${foe.name} attacks ${place}!`,
        lead: esc(`${foe.saga}. The sky goes dark and the ground shakes. ${foe.name} is tearing ${place} apart and everyone is looking at me.`),
        rows: [[foe.name, fmt(foe.pl)], ["Your power", fmt(power(d))]],
        choices: ch,
      });
    } catch {
      return false;
    }
    fevTimer(8, token, () => raidFlee(foe, true));
    return true;
  }

  // a cada cumpleanos: raid > torneo > evento normal
  function worldYear(d) {
    if (state.age >= 18) {
      if (d.nextRaid == null) d.nextRaid = state.age + irand(0, 2);
      if (state.age >= d.nextRaid) {
        const id = nextRaidFoe(d);
        d.nextRaid = id ? state.age + irand(2, 4) : 9999;
        if (id) return showRaid(id);
      }
    }
    const kind = state.age >= 18 ? "adult" : state.age >= 8 ? "junior" : null;
    if (kind) {
      const key = kind === "adult" ? "nextTourA" : "nextTourJ";
      if (d[key] == null) d[key] = state.age + irand(0, 2);
      if (state.age >= d[key]) {
        d[key] = state.age + TOURS[kind].every;
        return showTourInvite(kind);
      }
    }
    return false;
  }

  // ---------------------------------------------------------- eventos de pelea (con cuenta atras)
  // Evento: { title, text ({foe}), secs, opts:[{l, n:{skill}, k(ki), p(prob), c(color), ok:{}, fail:{}}], late:{}, need:{foe,race,skill,minTurn,noForm} }
  // Resultado: { t(texto), foe(% vida rival, negativo=dano), me(% vida tuya), ki, skip, g, mastery }
  function fevOk(e, d, f, foe) {
    const n = e.need;
    if (!n) return true;
    if (n.foe && [].concat(n.foe).indexOf(foe.id) < 0) return false;
    if (n.race && [].concat(n.race).indexOf(d.race) < 0) return false;
    if (n.skill && !hasSkill(d, n.skill)) return false;
    if (n.noSkill && hasSkill(d, n.noSkill)) return false;
    if (n.minTurn && f.turn < n.minTurn) return false;
    if (n.tourney && f.kind !== "tourney") return false;
    if (n.raid && f.kind !== "raid") return false;
    if (n.spar && f.kind !== "spar") return false;
    if (n.minAge != null && state.age < n.minAge) return false;
    if (n.maxAge != null && state.age > n.maxAge) return false;
    if (n.origin && [].concat(n.origin).indexOf(d.origin) < 0) return false;
    if (n.noForm && d.form) return false;
    if (n.form && d.form !== n.form) return false;
    if (n.pl && power(d) < n.pl) return false;
    return true;
  }

  function maybeFightEvent(d, f, foe, p) {
    if (window.FL_DBZ_NO_FEVENTS || window.FL_DBZ_NO_FIGHT_EVENTS || !FIGHT_EVENTS.length) return false;
    f.evN = f.evN || 0;
    f.evSeen = f.evSeen || [];
    const drill = f.kind === "spar" || f.kind === "tourney";
    if (f.evN >= (drill ? 5 : 3) || f.turn < 1 || (f.evLast != null && f.turn - f.evLast < (drill ? 1 : 2))) return false;
    if (Math.random() > (drill ? 0.5 : 0.24)) return false;
    let pool = FIGHT_EVENTS.filter((e) => f.evSeen.indexOf(e.i) < 0 && fevOk(e, d, f, foe));
    if (!pool.length) return false;
    const wt = (e) => (e.need && (e.need.skill || e.need.foe) ? 2 : 1);
    let r = Math.random() * pool.reduce((a, e) => a + wt(e), 0);
    let pick = pool[pool.length - 1];
    for (const e of pool) {
      r -= wt(e);
      if (r <= 0) {
        pick = e;
        break;
      }
    }
    return showFightEvent(pick);
  }

  function fevTimer(secs, token, onTimeout) {
    const box = document.getElementById("ev");
    const wrap = document.getElementById("evWrap");
    const btn = box && box.querySelector("[data-c]");
    if (!box || !wrap || !btn) return;
    const bar = document.createElement("div");
    bar.id = "dbzFeBar";
    bar.style.cssText = "height:8px;border-radius:6px;background:rgba(128,128,128,.28);margin:12px 0 4px;overflow:hidden";
    const fill = document.createElement("div");
    fill.style.cssText = `height:100%;width:100%;background:#e8b923;transition:width ${secs}s linear`;
    bar.appendChild(fill);
    const lab = document.createElement("div");
    lab.style.cssText = "text-align:center;font-weight:700;font-size:13px;margin-bottom:8px";
    btn.parentNode.insertBefore(lab, btn);
    btn.parentNode.insertBefore(bar, lab);
    const end = Date.now() + secs * 1000;
    let lastSec = -1;
    const tick = () => {
      const left = Math.max(0, (end - Date.now()) / 1000);
      lab.textContent = `${left.toFixed(1)}s`;
      const sec = Math.ceil(left);
      if (sec !== lastSec && sec > 0 && sec <= 3) sfx("tick", 0.4);
      lastSec = sec;
    };
    tick();
    setTimeout(() => (fill.style.width = "0%"), 30);
    const iv = setInterval(() => {
      if (window.__dbzFe !== token) return clearInterval(iv);
      tick();
      if (Date.now() >= end) {
        clearInterval(iv);
        window.__dbzFe = null;
        wrap.classList.remove("open");
        onTimeout();
      }
    }, 100);
    box.querySelectorAll("[data-c]").forEach((b) =>
      b.addEventListener("click", () => {
        window.__dbzFe = null;
        clearInterval(iv);
      }),
    );
  }

  function showFightEvent(e, o) {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f || !e) return false;
    const foe = foeOf(f);
    const opts = (e.opts || []).filter((x) => (!x.n || !x.n.skill || hasSkill(d, x.n.skill)) && (!x.k || f.ki >= x.k));
    if (!opts.length) return false;
    f.evSeen = f.evSeen || [];
    f.evSeen.push(e.i);
    const secs = (o && o.secs) || e.secs || 4;
    const token = Math.random();
    window.__dbzFe = token;
    const choices = opts.map((x) => [x.l + (x.k ? ` (${x.k} ki)` : ""), () => resolveFightEvent(e, x), x.c || (x.n ? "gold" : "gray")]);
    try {
      jCard({
        tag: "Combat",
        iconSrc: foe.art,
        title: e.title,
        lead: esc(String(e.text).replace(/\{foe\}/g, foe.name)),
        rows: [
          [foe.name, `${Math.max(0, Math.round(f.hp))}% health`],
          ["You", `${Math.max(0, Math.round(d.hp))}% health · ${Math.round(f.ki)} ki`],
        ],
        choices,
      });
    } catch (err) {
      warn("fightEvent", err);
      return false;
    }
    fevTimer(secs, token, () => resolveFightEvent(e, null));
    return true;
  }

  function resolveFightEvent(e, x) {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f) return;
    const foe = foeOf(f);
    const p = power(d);
    let out;
    if (!x) out = e.late || { t: "I froze. The moment passed.", me: -8 };
    else {
      if (x.k) f.ki = Math.max(0, f.ki - x.k);
      if (x.n && x.n.skill) {
        d.skx = d.skx || {};
        d.skx[x.n.skill] = (d.skx[x.n.skill] || 0) + 2;
      }
      out = x.p != null && Math.random() >= x.p ? x.fail || { t: "It didn't work." } : x.ok || {};
    }
    const bits = [];
    const snd = out.snd || (x && x.n && x.n.skill && SKILL_SND[x.n.skill]) || (out.foe < 0 || out.me < 0 ? "hit" : null);
    if (snd) sfx(snd, snd === "hit" ? 0.6 : 0.8);
    if (out.foe) {
      const v = out.foe < 0 ? -Math.max(1, Math.round(-out.foe * eff(p, foe.pl))) : out.foe;
      f.hp = clamp(f.hp + v, 0, 100);
      bits.push(`${foe.name} ${v > 0 ? "+" : ""}${v}%`);
    }
    if (out.me) {
      const v = out.me < 0 ? -Math.max(1, Math.round(-out.me * eff(foe.pl, p))) : Math.round(out.me);
      d.hp = clamp(d.hp + v, v < 0 ? -999 : 0, d.hpMax);
      bits.push(`you ${v > 0 ? "+" : ""}${v}%`);
    }
    if (out.ki) {
      f.ki = clamp(f.ki + out.ki, 0, d.kiMax);
      bits.push(`${out.ki > 0 ? "+" : ""}${out.ki} ki`);
    }
    if (out.skip) f.skip = true;
    if (out.st) {
      addStatus(f, out.st);
      bits.push(STATUS[out.st] ? STATUS[out.st].name : out.st);
    }
    if (out.g) {
      const gain = Math.round(d.pl * out.g);
      d.pl = Math.max(1, d.pl + gain);
      bits.push(`${gain >= 0 ? "+" : ""}${fmt(gain)} power`);
    }
    if (out.mastery && hasSkill(d, out.mastery)) {
      d.skx = d.skx || {};
      d.skx[out.mastery] = (d.skx[out.mastery] || 0) + 3;
    }
    f.log.push(`${String(out.t || "").replace(/\{foe\}/g, foe.name)}${bits.length ? ` (${bits.join(", ")})` : ""}`);
    if (f.log.length > 6) f.log.shift();
    f.evN = (f.evN || 0) + 1;
    f.evLast = f.turn;
    if (f.hp <= 0) return win();
    if (d.hp <= 0) return lose();
    save();
    fightCard();
  }

  function win() {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f) return;
    const foe = foeOf(f);
    if (f.kind === "spar" || f.kind === "tourney") return winKind(d, f, foe);
    const first = !d.beaten.includes(foe.id);
    if (first) d.beaten.push(foe.id);
    // solo la primera victoria absorbe poder del rival; repetirla solo da el % normal (nada de farmear a Buu)
    const gain = first
      ? Math.max(Math.round(d.pl * BAL.winGain), Math.round(foe.pl * BAL.winFoePart))
      : Math.round(d.pl * BAL.winGain);
    d.pl += gain;
    d.hp = d.hpMax;
    let ball = 0;
    if (d.balls < 7 && (first || Math.random() < BAL.ballChance)) {
      d.balls++;
      ball = 1;
      sfx("dragonball");
    }
    delete d.fight;
    sfx("win");
    let learnt = f.kind === "raid" ? " My home is safe." : "";
    if (first && foe.learn && !hasSkill(d, foe.learn)) {
      learn(d, foe.learn, true);
      learnt += ` I copied ${SKILLS[foe.learn].name}.`;
    }
    sayLine(`I beat ${foe.name}. My power rose to ${fmt(d.pl)}.${ball ? " It dropped a dragon ball." : ""}${learnt}`);
    save();
    repaint();
    try {
      jCard({
        tag: "Victory",
        iconSrc: foe.art,
        title: `You beat ${foe.name}`,
        lead: `+${fmt(gain)} power.${ball ? "<br>You got a dragon ball." : ""}${learnt ? `<br>${esc(learnt.trim())}` : ""}`,
        rows: [
          ["Power level", fmt(power(d))],
          ["Dragon balls", `${d.balls}/7`],
        ],
        ok: () => hub(),
      });
    } catch {}
  }

  function lose() {
    const d = ensure();
    const f = d && d.fight;
    if (!d || !f) return;
    const foe = foeOf(f);
    const zenkai = d.race === "saiyan";
    // perder solo da un % de TU poder (antes sumaba un % del rival: perder contra Buu regalaba 1MM)
    const gain = Math.max(1, Math.round(d.pl * (zenkai ? BAL.zenkaiLoss : BAL.lossPart)));
    d.pl += gain;
    d.hp = Math.max(10, Math.round(d.hpMax * 0.35));
    delete d.fight;
    d.form = null;
    applyHair();
    let extra = "";
    sfx("ko");
    if (f.kind === "raid" || (f.kind === "tourney" && Math.random() < 0.25)) {
      d.injury = 2;
      extra = " I'm injured and my power is down for a while (a senzu bean fixes it).";
    }
    if (f.kind === "raid") {
      const lost = Math.round(money() * 0.15);
      state.money = Math.max(0, money() - lost);
      extra += ` ${foe.name} wrecked my home. I lost ${priceStr(lost)}.`;
    } else if (f.kind === "tourney") {
      extra += ` I was knocked out in round ${f.round} of the ${f.tname}.`;
      delete d.tour;
    }
    sayLine(`I lost to ${foe.name} and woke up in the infirmary. ${zenkai ? "Zenkai boosted me" : "I learned from the defeat and got stronger"} to ${fmt(d.pl)}.${extra}`);
    save();
    repaint();
    try {
      jCard({
        tag: "Defeat",
        iconSrc: foe.art,
        title: `${foe.name} beat you`,
        lead: `You survived. ${zenkai ? "The Saiyan Zenkai made you stronger." : "Every defeat teaches you something."}<br>+${fmt(gain)} power.${extra ? `<br>${esc(extra.trim())}` : ""}`,
        ok: () => hub(),
      });
    } catch {}
  }

  function flee() {
    const d = ensure();
    if (!d) return;
    const f = d.fight;
    delete d.fight;
    if (f && f.kind === "raid") {
      const lost = Math.round(money() * 0.1);
      state.money = Math.max(0, money() - lost);
      sayLine(`I ran from ${foeOf(f).name} and my home paid for it. I lost ${priceStr(lost)}.`);
    } else if (f && f.kind === "tourney") {
      delete d.tour;
      sayLine(`I quit the ${f.tname} in round ${f.round}.`);
    } else sayLine("I escaped from the fight.");
    save();
    repaint();
  }

  // ------------------------------------------------------------------ esferas

  function wishMenu() {
    const d = ensure();
    if (!d || d.balls < 7) return;
    sfx("shenron");
    const choices = formsOf(d.race).filter((f) => !d.forms.includes(f.id)).map((f) => [
      `${f.name} (${fmt(f.req)} power)`,
      () => wish(f.id),
      "gold",
    ]);
    if (!choices.length) choices.push(["I already have every form", () => hub(), "gray"]);
    choices.push(["Back", () => hub(), "gray"]);
    try {
      jCard({
        tag: "Shenron",
        iconSrc: "dbz/bosses/boss-01-frieza.png",
        title: "The 7 dragon balls shine",
        lead: "“Speak, and your wish will be granted.”",
        rows: [["Dragon balls", "7/7"]],
        choices,
      });
    } catch {}
  }

  function wish(id) {
    const d = ensure();
    const f = formOf(id);
    if (!d || !f || d.balls < 7) return;
    if (power(d) < f.req) {
      const t = `Shenron can't give me ${f.name} yet: not enough power (${fmt(f.req)}).`;
      sayLine(t);
      try {
        jCard({ tag: "Shenron", iconSrc: "dbz/bosses/boss-01-frieza.png", title: f.name, lead: esc(t), ok: () => hub() });
      } catch {}
      return;
    }
    if (!kiFull(d)) {
      const t = `Shenron can't give me ${f.name}: need full ki (${Math.round(d.ki)}/${Math.round(d.kiMax)}).`;
      sayLine(t);
      try {
        jCard({ tag: "Shenron", iconSrc: "dbz/bosses/boss-01-frieza.png", title: f.name, lead: esc(t), ok: () => hub() });
      } catch {}
      return;
    }
    d.balls = 0;
    d.wishes++;
    d.forms.push(f.id);
    d.form = f.id;
    applyHair();
    sayLine(`Shenron! I wish for the power of ${f.name}.`);
    save();
    repaint();
    try {
      jCard({
        tag: "Shenron",
        iconSrc: "dbz/bosses/boss-01-frieza.png",
        title: f.name,
        lead: `“Your wish has been granted.”<br>${esc(f.desc)}`,
        rows: [["Total power", fmt(power(d))]],
        ok: () => hub(),
      });
    } catch {}
  }

  // ------------------------------------------------------------------ UI normal

  const barHTML = (label, value, pct, colorClass) =>
    `<div class="stat-l">${label}<span class="e" style="font-size:11px;font-weight:900;width:auto;height:auto">${value}</span></div>` +
    `<div class="bar"><div class="bi"><div class="fill ${colorClass || ""}" style="width:${pct}%"><span class="fin">${pct}%</span></div></div><span class="pct">${pct}%</span></div>`;

  function paintStats() {
    const d = ensure();
    if (!d || !isDbz()) return;
    const total = power(d);
    const next = formsOf(d.race).find((f) => !d.forms.includes(f.id));
    const pct = next
      ? clamp(Math.round((100 * Math.log10(Math.max(total, 1))) / Math.log10(Math.max(next.req, 10))), 0, 100)
      : 100;
    const kiPct = clamp(Math.round((100 * d.ki) / d.kiMax), 0, 100);
    try {
      stats.insertAdjacentHTML(
        "beforeend",
        barHTML("Power", fmt(total), pct, "") + barHTML("Ki", `${Math.round(d.ki)}`, kiPct, ""),
      );
    } catch (e) {
      warn("stats", e);
    }
  }

  const kiRowHTML = (d) =>
    `<img src="dbz/items/item-02.png" alt=""><div class="t"><b>Ki Warrior</b><span>${esc(rankOf(power(d)).name)} · Power ${esc(fmt(power(d)))}</span></div>${
      typeof CHEV !== "undefined" ? CHEV : ""
    }`;

  const kiClick = () => {
    try {
      if (typeof play === "function") play("choice");
    } catch {}
    hub();
  };

  function paintRow() {
    const d = ensure();
    if (!d || !isDbz() || !sList) return;
    const sec = document.createElement("div");
    sec.className = "sec";
    sec.textContent = "Dragon Ball";
    const row = document.createElement("div");
    row.className = "row";
    row.id = "actKi";
    row.innerHTML = kiRowHTML(d);
    row.onclick = kiClick;
    sList.insertBefore(row, sList.firstChild);
    sList.insertBefore(sec, sList.firstChild);
  }

  // Mismo boton en el menu principal, para no tener que entrar a Actividades.
  function paintMainRow() {
    const d = ensure();
    if (!d || !isDbz() || !sList) return;
    const sec = document.createElement("div");
    sec.className = "sec";
    sec.textContent = "Dragon Ball";
    const row = document.createElement("div");
    row.className = "row mm";
    row.id = "mmKi";
    row.dataset.mm = "dbzKi";
    row.innerHTML = kiRowHTML(d);
    row.onclick = kiClick;
    sList.insertBefore(row, sList.firstChild);
    sList.insertBefore(sec, sList.firstChild);
  }

  // ------------------------------------------------------------------ arranque

  let booted = false;
  function boot() {
    if (
      typeof state === "undefined" ||
      typeof jCard !== "function" ||
      typeof openActivities !== "function" ||
      typeof renderStats !== "function" ||
      !document.getElementById("ageBtn")
    )
      return setTimeout(boot, 80);
    if (booted) return;
    booted = true;

    // Theme Dragon Ball: se activa solo al empezar una vida DBZ (una vez por vida; si luego eliges otro, se respeta)
    // y al pasar a una vida normal se devuelve el theme que tenias.
    const THEME_KEY = "bitlifepp-theme";
    const lsGet = (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    };
    const lsSet = (k, v) => {
      try {
        if (v == null) localStorage.removeItem(k);
        else localStorage.setItem(k, v);
      } catch {}
    };
    const setTheme = (t) => {
      lsSet(THEME_KEY, t);
      if (typeof applyTheme === "function") applyTheme(t);
      if (typeof syncProfile === "function") syncProfile();
    };
    function syncTheme() {
      const cur = lsGet(THEME_KEY) || "dark";
      if (isDbz()) {
        const d = D();
        if (!d || d.themed) return;
        d.themed = 1;
        if (/^dbz/.test(cur)) return;
        lsSet("dbz-prev-theme", cur);
        setTheme(/dark/.test(cur) ? "dbz-dark" : "dbz");
      } else if (lsGet("dbz-prev-theme")) {
        const prev = lsGet("dbz-prev-theme");
        lsSet("dbz-prev-theme", null);
        if (/^dbz/.test(cur)) setTheme(prev);
      }
    }

    const prevStats = renderStats;
    renderStats = function () {
      const r = prevStats.apply(this, arguments);
      try {
        syncTheme();
      } catch (e) {
        warn("theme", e);
      }
      try {
        paintStats();
      } catch (e) {
        warn("paintStats", e);
      }
      return r;
    };

    // Bajo el nombre: el rango Ki Warrior en vez de "Infant / Adolescent..."
    const paintRank = () => {
      const el = document.getElementById("pjob");
      if (!el || !isDbz() || !D() || state.dead) return;
      const txt = rankOf(power(D())).name;
      if (el.textContent !== txt) el.textContent = txt;
    };
    const pjobEl = document.getElementById("pjob");
    if (pjobEl && typeof MutationObserver === "function")
      new MutationObserver(() => {
        try {
          paintRank();
        } catch (e) {}
      }).observe(pjobEl, { childList: true, characterData: true, subtree: true });
    try {
      paintRank();
    } catch (e) {}

    // Shopping de una vida DBZ: accesorios y mejoras en vez de carros, casas y joyas
    if (typeof openShopping === "function") {
      const prevShop = openShopping;
      openShopping = function () {
        const r = prevShop.apply(this, arguments);
        try {
          if (isDbz()) dbzShop();
        } catch (e) {
          warn("shopping", e);
        }
        return r;
      };
    }

    const prevActs = openActivities;
    openActivities = function () {
      const r = prevActs.apply(this, arguments);
      try {
        paintRow();
      } catch (e) {
        warn("paintRow", e);
      }
      return r;
    };

    if (typeof openMainMenu === "function") {
      const prevMain = openMainMenu;
      openMainMenu = function () {
        const r = prevMain.apply(this, arguments);
        try {
          paintMainRow();
        } catch (e) {
          warn("paintMainRow", e);
        }
        return r;
      };
    }

    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          if (isDbz()) {
            ensure();
            yearly();
          }
        } catch (e) {
          warn("year", e);
        }
      }, 500),
    );

    // game-features-v2.js define FL_GET_LOCAL_LOOK despues de este script: reintentar
    let tries = 0;
    const tryGuard = () => {
      guardRandomLook();
      const f = window.FL_GET_LOCAL_LOOK;
      if (!(f && f._dbz) && ++tries < 100) setTimeout(tryGuard, 150);
    };
    tryGuard();
    ensure();
    setTimeout(showIntro, 900);
    window.FL_DBZ = {
      open: hub,
      state: () => state.dbz,
      tick: yearly,
      event: fireEvent,
      events: EVENTS,
      setForm,
      forms: (r) => formsOf(r || curRace()),
      races: RACES,
      intro: showIntro,
      shop: dbzShop,
      lose,
      win,
      buy,
      foes: FOES,
      power,
      skills: SKILLS,
      syncTheme,
      origins: ORIGINS,
      sfx,
      statuses: STATUS,
      raid: showRaid,
      tour: startTour,
      world: () => worldYear(ensure()),
      fightEvents: FIGHT_EVENTS,
      fightEvent: (i, o) => showFightEvent(FIGHT_EVENTS[i], o),
      learn: (id) => learn(ensure(), id),
      hasSkill: (id) => hasSkill(D(), id),
    };
  }

  boot();
})();
