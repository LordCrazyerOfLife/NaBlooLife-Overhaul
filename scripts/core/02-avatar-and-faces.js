// =====================================================================================================
// AVATAR AND FACES
// =====================================================================================================
// The second game file. It draws every face in the game and finishes setting up the new life:
//  - birth traits that change how you look (odd eyes, fur, a second head) and illness marks
//  - the player's look, hair pack styles, face tattoos, accessories (hats, glasses, scars, eye patches)
//  - composeFace(): stacks the face layer images (faces/, hair/, tattoo/, acc/) into one picture
//  - faces of other people (npcFace) and of the player (renderAvatar), plus animated hair effects
//  - 1800s helpers: modern words and jobs that don't fit the era, old-era money, the old job lists
//  - the birth itself: age, money, stats, era, birth year, country, genes and talent of the new life
//  - shared UI bits used everywhere: X_ICON, BACK_ICON, CHEV, DOTS, the job lists, usd(), syncProfile()
//
// HOW IT FITS IN
//  - A plain <script> (no modules), loaded by game.html right after 01-setup-and-stats.js.
//    Every top-level name here is visible to the other game files, and many are used elsewhere
//    (npcFace, randomLook's HAIR_PACK, isOldEra, eraCash, oldWage, OLD_JOBS, X_ICON, BACK_ICON, CHEV,
//    DOTS, screen, sList, usd, syncProfile, renderAvatar, ...). Search the whole project before renaming one.
//  - FACE_LAYERS / FACE_LAYERS_F (faces/manifest*.js) list which layer images exist for each life stage.
//    ACCESSORIES and ACC_BOX come from an earlier script; mods, notice, say, any, rint, LAST, JOB_DATA,
//    COUNTRIES, eraTheme and sProfile come from other files.
//  - This file replaces renderStats (from 01) with a version that also redraws the avatar.
//  - Text the player sees must stay in English exactly as written: the translation system (i18n.js)
//    matches these sentences word for word.
//
// CONTENTS
//   1. Birth traits on the face (genes, fur, pox, pink eye, twin head)
//   2. The player's starting look
//   3. Life stages and layer images
//   4. Hair pack styles
//   5. Face tattoos
//   6. Tattoo, face tattoo and addiction layers
//   7. composeFace: building a face from layers
//   8. Accessories (hats, glasses, scars, eye patches)
//   9. The 1800s: modern words, money, and old jobs
//  10. What accessories people wear
//  11. Faces of other people (npcFace)
//  12. Hair and color mods, animated hair effects
//  13. The player's avatar (renderAvatar)
//  14. The new life is born
//  15. Shared icons and the job lists
//  16. Money format and the profile card
// =====================================================================================================

// =====================================================================================================
// 1. BIRTH TRAITS ON THE FACE (GENES, FUR, POX, PINK EYE, TWIN HEAD)
// =====================================================================================================

/** True once birth traits (genes) are known, so they show on faces. */
let btShow = false;

/**
 * Tells the player about their birth traits (once) and applies their stat changes.
 * atBirth: true at birth (the sentences go into the first year, before the news), false after a DNA test.
 */
function revealGenes(atBirth) {
  if (state.genesShown || !state.genes.length) return;
  state.genesShown = true;
  const lastYear = document.getElementById("log").lastElementChild;
  const firstNews = lastYear.querySelector(".news");
  state.genes.forEach((geneId) => {
    const trait = BT[geneId];
    for (const [stat, change] of Object.entries(trait.fx || {})) {
      state.stats[stat] = Math.max(0, Math.min(100, state.stats[stat] + change));
    }
    // where it came from: the parents who passed it on, and the odds
    const condition = (state.conds || []).find((cond) => cond.id === geneId);
    const parents =
      condition && condition.par && condition.par.length
        ? condition.par.map((parent) => (parent.role ? `my ${parent.role.toLowerCase()}` : parent.first)).join(" and ")
        : null;
    const odds = condition && condition.odds != null ? Math.round(1e3 * condition.odds) / 10 : null;
    let origin = "";
    if (parents) {
      origin = ` I inherited it from ${parents}${odds != null ? ` (a ${odds}% chance)` : ""}.`;
    } else if (odds != null) {
      origin = ` Nobody in my family had it before me (a ${odds}% chance).`;
    }
    const sentence = (atBirth ? trait.born : `A DNA test showed ${trait.born}`) + origin;
    if (atBirth && firstNews) {
      firstNews.insertAdjacentHTML("beforebegin", `<p>${sentence}</p>`);
    } else {
      lastYear.insertAdjacentHTML("beforeend", `<p>${sentence}</p>`);
    }
  });
}

/** The icon of a birth trait. */
const btIcon = (geneId) => `genes/${geneId}.png`;

/** Sets the look's gene marks for a list of gene ids: eye2 (heterochromia), fur (hypertrichosis), twin (chimera). */
function geneLook(look, genes) {
  if (!look) return;
  const has = (geneId) => genes.includes(geneId);
  const toRgb = (hex) =>
    hex
      .slice(1)
      .match(/../g)
      .map((pair) => parseInt(pair, 16));
  const colorDistance = (colorA, colorB) =>
    toRgb(colorA).reduce((sum, value, i) => sum + (value - toRgb(colorB)[i]) ** 2, 0);
  if (has("heterochromia")) {
    // the second eye: one of the two colors most different from the first eye (50/50 which)
    look.eye2 ||= ["#3f9fe0", "#2fae5a", "#6b4226", "#a8742e", "#8fa3b5", "#1f5fbf"]
      .sort((colorA, colorB) => colorDistance(colorB, look.eyes) - colorDistance(colorA, look.eyes))
      .slice(0, 2)[Math.floor(2 * Math.random())];
  } else {
    delete look.eye2;
  }
  if (has("hypertrichosis")) {
    look.fur = 1;
  } else {
    delete look.fur;
  }
  if (has("chimera")) {
    look.twin = 1;
  } else {
    delete look.twin;
  }
}

/** A repeatable random number generator (0 to 1) for a seed, so drawings look the same every time. */
const seededRand = (seed) => () => {
  seed = (seed + 1831565813) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};

/** Werewolf syndrome: 2600 short hair strokes in shades of the hair color, over the head but mostly not the face. */
function drawFur(ctx, headImg, hairColor, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const furCtx = canvas.getContext("2d");
  if (!/^#[0-9a-f]{6}$/i.test(hairColor)) hairColor = "#5b3a22";
  const rand = seededRand(7919 * seed + 13);
  const shades = [shade(hairColor, 0.6), shade(hairColor, 0.75), shade(hairColor, 0.9), hairColor];
  furCtx.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = 10 + 230 * rand();
    const y = 10 + 240 * rand();
    // inside the oval around the eyes, nose and mouth, skip 75% of the strokes
    const ovalX = (x - 125) / 32;
    const ovalY = (y - 170) / 44;
    if (ovalX * ovalX + ovalY * ovalY < 1 && rand() < 0.75) continue;
    // strokes point roughly away from the middle of the head
    const angle = 0.55 * Math.atan2(y - 95, x - 125) + (Math.PI / 2) * 0.45 + 0.7 * (rand() - 0.5);
    const length = 5 + 8 * rand();
    furCtx.strokeStyle = shades[Math.floor(rand() * shades.length)];
    furCtx.globalAlpha = 0.55 + 0.4 * rand();
    furCtx.lineWidth = 1.2 + 1.3 * rand();
    furCtx.beginPath();
    furCtx.moveTo(x, y);
    furCtx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    furCtx.stroke();
  }
  furCtx.globalAlpha = 1;
  // keep only what's on (a slightly bigger copy of) the head
  furCtx.globalCompositeOperation = "destination-in";
  furCtx.drawImage(headImg, -6.25, -5, 262.5, 262.5);
  ctx.drawImage(canvas, 0, 0);
}

/** Chickenpox: 46 red spots with a light shine, on the skin only. */
function drawPox(ctx, headImg, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const poxCtx = canvas.getContext("2d");
  const rand = seededRand(104729 * seed + 7);
  for (let i = 0; i < 46; i++) {
    const x = 55 + 140 * rand();
    const y = 70 + 150 * rand();
    const radius = 2.2 + 2.6 * rand();
    poxCtx.globalAlpha = 0.9;
    poxCtx.fillStyle = "#e0575b";
    poxCtx.beginPath();
    poxCtx.arc(x, y, radius, 0, 2 * Math.PI);
    poxCtx.fill();
    poxCtx.globalAlpha = 0.55;
    poxCtx.fillStyle = "#ffb3a8";
    poxCtx.beginPath();
    poxCtx.arc(x - 0.3 * radius, y - 0.3 * radius, 0.45 * radius, 0, 2 * Math.PI);
    poxCtx.fill();
  }
  poxCtx.globalAlpha = 1;
  poxCtx.globalCompositeOperation = "destination-in";
  poxCtx.drawImage(headImg, 0, 0, 250, 250);
  ctx.drawImage(canvas, 0, 0);
}

/** Pink eye: the whites of the eyes turn pink with 70 little red veins. */
function drawPinkEye(ctx, eyesImg, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const eyeCtx = canvas.getContext("2d");
  const rand = seededRand(7727 * seed + 3);
  eyeCtx.fillStyle = "rgba(226,58,82,.6)";
  eyeCtx.fillRect(0, 0, 250, 250);
  eyeCtx.strokeStyle = "rgba(170,10,35,.9)";
  eyeCtx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    let x = 250 * rand();
    let y = 60 + 120 * rand();
    eyeCtx.lineWidth = 0.7 + 0.8 * rand();
    eyeCtx.beginPath();
    eyeCtx.moveTo(x, y);
    // each vein wiggles in 3 short steps
    for (let step = 0; step < 3; step++) {
      x += 16 * (rand() - 0.5);
      y += 10 * (rand() - 0.5);
      eyeCtx.lineTo(x, y);
    }
    eyeCtx.stroke();
  }
  eyeCtx.globalCompositeOperation = "destination-in";
  eyeCtx.drawImage(eyesImg, 0, 0, 250, 250);
  ctx.drawImage(canvas, 0, 0);
}

/** Chimera: calls drawFace twice, as two smaller heads tilted left and right, side by side. */
function drawTwin(ctx, drawFace) {
  // [x position, tilt]
  for (const [x, tilt] of [
    [162, 0.24],
    [88, -0.24],
  ]) {
    ctx.save();
    ctx.translate(x, 222);
    ctx.rotate(tilt);
    ctx.scale(0.64, 0.64);
    ctx.translate(-125, -250);
    drawFace(ctx);
    ctx.restore();
  }
}

/** A new canvas with a face drawn as two heads. */
function twinFace(face) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  drawTwin(canvas.getContext("2d"), (ctx) => ctx.drawImage(face, 0, 0));
  return canvas;
}

// =====================================================================================================
// 2. THE PLAYER'S STARTING LOOK
// =====================================================================================================

state.look = randomLook(PG(), 0);
if (PICK && PICK.look) {
  const pickedLook = PICK.look;
  if (PICK.heir) {
    // continuing as your heir: they look exactly like that
    Object.assign(state.look, pickedLook);
  } else {
    // a picked look for a new baby: no beard, the baby's own hair cut, and the grown-up style,
    // tattoos, scar and eye patch are saved for later (applyLookLater, at 16)
    const babyHairCut = state.look.hairCut;
    Object.assign(state.look, pickedLook, { beard: 0 });
    state.lookLater = {
      hairCut: pickedLook.hairCut,
      xHair: pickedLook.xHair || null,
      tats: pickedLook.tats || null,
      faceTat: pickedLook.faceTat || null,
      scar: pickedLook.scar || 0,
      patch: pickedLook.patch || 0,
    };
    state.look.hairCut = babyHairCut;
    delete state.look.xHair;
    delete state.look.tats;
    delete state.look.faceTat;
  }
}

/** At 16 (and alive), the player finally gets the look picked at the start. */
function applyLookLater() {
  const later = state.lookLater;
  if (!later || state.age < 16 || state.dead) return;
  delete state.lookLater;
  if (later.hairCut != null) state.look.hairCut = later.hairCut;
  if (later.xHair) state.look.xHair = later.xHair;
  if (later.tats) state.look.tats = later.tats;
  if (later.faceTat) state.look.faceTat = later.faceTat;
  if (later.scar) state.acc.scar = `scar${later.scar}`;
  if (later.patch) state.acc.patch = "patch" + (later.patch - 1);
  if (typeof renderAvatar == "function") renderAvatar();
  say(`I turned 16 and finally got the look I always wanted${later.tats || later.faceTat ? ", tattoos and all" : ""}.`);
}

/** The player's accessories (ids from ACCESSORIES, or null). */
state.acc = { eyewear: null, headwear: null, mask: null, scar: null, patch: null };
delete state.look.scar;
delete state.look.patch;

// =====================================================================================================
// 3. LIFE STAGES AND LAYER IMAGES
// =====================================================================================================

/** The face stage for an age: 0 baby (under 3), 1 child, 2 teen (13+), 3 young adult (18+), 4 adult (35+), 5 old (60+). */
const stage = (age) => {
  if (age < 3) return 0;
  if (age < 13) return 1;
  if (age < 18) return 2;
  if (age < 35) return 3;
  if (age < 60) return 4;
  return 5;
};

/** The life stage shown under the player's name. */
const stageName = (age) => {
  if (age < 3) return "Baby";
  if (age < 13) return "Child";
  if (age < 18) return "Teen";
  if (age < 60) return "Adult";
  return "Retired";
};

/** Loaded layer images (promises), by layer name. */
const layerImgs = {};

/** Loads a layer image once; the promise gives the image, or null when it's missing. */
const loadLayer = (name) =>
  (layerImgs[name] ||= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    // the ?v= numbers make browsers fetch new versions of changed pictures
    if (name.startsWith("acc/")) {
      img.src = `${name}.png${/^acc\/(scar|patch)/.test(name) ? "?v=6" : /^acc\/cowboy/.test(name) ? "?v=2" : ""}`;
    } else if (/^hair\/west/.test(name)) {
      img.src = `${name}.png?v=9`;
    } else if (/^(hair|tattoo)\//.test(name)) {
      img.src = `${name}.png?v=10`;
    } else {
      img.src = `faces/${name}.png`;
    }
  }));

// =====================================================================================================
// 4. HAIR PACK STYLES
// =====================================================================================================

/**
 * Extra hairstyles (pictures in hair/). [id, name, ownColors]
 * ownColors: true when the picture has its own colors (it isn't tinted with the hair color).
 */
const HAIR_PACK = [
  ...[1, 2, 3, 4, 5].map((n) => [`hhc${n}`, `Hip-Hop Hair ${n}`]),
  ...[1, 2, 3].map((n) => [`long${n}`, `Long Hair ${n}`]),
  ...[1, 2, 3, 4, 5].map((n) => [`short${n}`, `Short Hair ${n}`]),
  ["buzz", "Buzz Cut"],
  ...Array.from({ length: 48 }, (unused, i) => [`tx${String(i + 1).padStart(2, "0")}`, `Textured Hair ${i + 1}`, true]),
  ["dread-green", "Green Dreads", true],
  ["dread-blonde", "Blonde & Black Dreads", true],
  ["dread-red", "Red Dreads", true],
  ["dread-black", "Black Dreads", true],
  ["emo-pink1", "Pink & Black Emo", true],
  ["emo-pink2", "Pink & Black Emo 2", true],
  ["rainbow-long", "Rainbow Hair", true],
  ["braids-bw", "Box Braids", true],
  ...Array.from({ length: 10 }, (unused, i) => [`west${i + 1}`, `Shaggy Hair ${i + 1}`]),
  ["nh01", "Wave Cap", true],
  ["nh02", "Curly Top", true],
  ["nh03", "Spiky Fluff", true],
  ["nh04", "Slick Side Part", true],
  ["nh05", "Cornrow Fan", true],
  ["nh06", "Tight Curls", true],
  ["nh07", "Low Waves", true],
  ["nh08", "Loose Curls", true],
  ["nh09", "Textured Quiff", true],
  ["nh10", "Waves & Part", true],
  ["nh11", "Short Twists", true],
  ["nh12", "Blond Curls", true],
  ["nh13", "Box Braids Part", true],
  ["nh14", "High Ponytail", true],
  ["nh15", "Curly Afro", true],
  ["nh16", "Blonde Bob", true],
  ["nh17", "Long Waves", true],
  ["nh18", "Messy Bun", true],
  ["nh19", "Cornrow Cap", true],
  ["nh20", "Long Twists", true],
  ["nh21", "Curly Space Buns", true],
  ["nh22", "Long Straight Blonde", true],
  ["nh23", "Short Black Spikes", true],
  ["nh24", "Layered Brown", true],
];

/** The shaggy "west" styles are always available. */
const freeHair = (id) => /^west\d+$/.test(id || "");

/** The hair pack styles you can choose from. */
const hairPackList = () => (hairPackOn() ? HAIR_PACK : HAIR_PACK.filter((style) => freeHair(style[0])));

/** True when a mod setting is on (from `mods`, or from the saved settings before `mods` exists). */
const modFlag = (flag) => {
  try {
    return !!mods[flag];
  } catch {
    try {
      return !!(JSON.parse(localStorage.getItem("bitlifepp-mods")) || {})[flag];
    } catch {
      return false;
    }
  }
};

/** The hair pack is always on now. */
const hairPackOn = () => true;

// =====================================================================================================
// 5. FACE TATTOOS
// =====================================================================================================

/**
 * Tattoo sets. mod: the mod setting that unlocks the set (sets without one are always available,
 * sets with one need any of those mods on). fh / cl / cr: [id, name] designs for the forehead,
 * left cheek and right cheek (pictures in tattoo/).
 */
const TAT_GANGS = [
  {
    mod: "gangTats",
    name: "Compton Varrio Locos 38St",
    fh: [
      ["cvlocos", "CV Locos"],
      ["els13", "ELS 13"],
      ["locos", "Locos"],
      ["oldenglish", "Old English"],
    ],
    cl: [["38st", "38th St"]],
    cr: [["streetgang", "Street Gang"]],
  },
  {
    mod: "pardinosTats",
    name: "Barrio Los Pardinos 13",
    fh: [
      ["blptrece", "BLP Trece"],
      ["barriopardinos", "Barrio Pardinos X3"],
      ["gotbarriop", "Got Barrio P"],
    ],
    cl: [["blsp", "BLSP"]],
    cr: [["cblsp", "C BLSP"]],
  },
  {
    mod: "bloodelTats",
    name: "Bloodel Street Piru",
    fh: [
      ["bloodelstreet", "Bloodel Street Piru"],
      ["killagangstaz", "Everybody Killa Gangstaz"],
      ["wblst", "WBLST Piru"],
      ["spybp", "SPY BP"],
    ],
    cl: [["blstpiru", "BLST Piru"]],
    cr: [["bloodelpiru", "Bloodel Piru"]],
  },
  {
    name: "Six Nine",
    fh: [
      ["sn-gothic69", "Gothic 69"],
      ["sn-bold69", "Bold 69"],
      ["sn-sixnine", "SIX NINE"],
      ["sn-script1", "Six nine Script"],
      ["sn-script2", "Sixnine Script"],
      ["sn-small69", "Small 69"],
    ],
    cl: [
      ["sn-rose", "Rose"],
      ["sn-web-l", "Spider Web"],
      ["sn-wings", "69 Wings"],
      ["sn-jigsaw", "Jigsaw"],
      ["sn-small69", "Small 69"],
      ["sn-bold69", "Bold 69"],
    ],
    cr: [
      ["sn-rose", "Rose"],
      ["sn-web-r", "Spider Web"],
      ["sn-wings", "69 Wings"],
      ["sn-jigsaw", "Jigsaw"],
      ["sn-small69", "Small 69"],
      ["sn-bold69", "Bold 69"],
    ],
  },
  {
    name: "Tribal & Script",
    fh: [
      ["ts-1212", "1212"],
      ["ts-tally", "Tally Marks"],
      ["ts-big69", "Big 69"],
      ["ts-3e", "3E"],
      ["ts-swirls", "Swirls"],
      ["ts-cmmf", "CMMF"],
      ["ts-arabic1", "Arabic Script"],
      ["ts-arabic2", "Arabic Script 2"],
      ["ts-stars", "Two Stars"],
      ["ts-cross", "Red Cross"],
    ],
    cl: [
      ["ts-cross", "Red Cross"],
      ["ts-slash", "Red Slash"],
      ["ts-claw", "Red Claw"],
      ["ts-star", "Red Star"],
      ["ts-bang", "Exclamation"],
      ["ts-heart", "Heart"],
      ["ts-flame", "Tribal Flame"],
      ["ts-spine", "Tribal Spine"],
      ["ts-stars", "Two Stars"],
      ["ts-3e", "3E"],
    ],
    cr: [
      ["ts-cross", "Red Cross"],
      ["ts-slash", "Red Slash"],
      ["ts-claw", "Red Claw"],
      ["ts-star", "Red Star"],
      ["ts-bang", "Exclamation"],
      ["ts-heart", "Heart"],
      ["ts-flame", "Tribal Flame"],
      ["ts-spine", "Tribal Spine"],
      ["ts-stars", "Two Stars"],
      ["ts-3e", "3E"],
    ],
  },
];

/** Tattoos drawn bigger than the normal size. */
const TAT_SCALE = {
  "sn-web-l": 1.8,
  "sn-web-r": 1.8,
  "sn-wings": 1.8,
  "sn-rose": 1.6,
  "sn-jigsaw": 1.2,
  "ts-slash": 1.4,
  "ts-claw": 1.3,
  "ts-flame": 1.5,
  "ts-spine": 1.6,
  "ts-cross": 1.3,
};

/** Tattoo places: [slot, name]. */
const TAT_SLOTS = [
  ["fh", "Forehead Tattoo"],
  ["cl", "Left Cheek Tattoo"],
  ["cr", "Right Cheek Tattoo"],
  ["td", "Teardrop Tattoo"],
];

/** Teardrop choices: [bits (1 = left eye, 2 = right eye), name]. */
const TEARDROPS = [
  [0, "None"],
  [1, "Left eye"],
  [2, "Right eye"],
  [3, "Both eyes"],
];

/** True when any of the gang tattoo mods is on. */
const gangModOn = () => TAT_GANGS.some((set) => set.mod && modFlag(set.mod));

/** True when any tattoo set is available. */
const gangTatsOn = () => TAT_GANGS.some((set) => !set.mod || modFlag(set.mod));

/** The tattoo sets available now. */
const tatGangsOn = () => TAT_GANGS.filter((set) => !set.mod || gangModOn());

/** The [id, name] choices for a tattoo slot ("None" first). */
const tatOpts = (slot) => (slot === "td" ? TEARDROPS : [[null, "None"], ...tatGangsOn().flatMap((set) => set[slot])]);

/** The name of the tattoo in a slot. */
const tatLabel = (slot, id) =>
  (tatOpts(slot).find((option) => option[0] === (id ?? (slot === "td" ? 0 : null))) || [, "None"])[1];

/** A look's tattoos that can be shown { fh, cl, cr, td }, or null when there are none. */
const myTats = (look) => {
  const tats = gangTatsOn() && look && look.tats;
  if (!tats) return null;
  // the design in a slot, if it's still available. Old saves used "ck" bits: 1 = "38st" left, 2 = "streetgang" right.
  const designIn = (slot) => {
    let id;
    if (slot === "cl") id = tats.cl ?? (1 & tats.ck ? "38st" : null);
    else if (slot === "cr") id = tats.cr ?? (2 & tats.ck ? "streetgang" : null);
    else id = tats[slot];
    return id && tatOpts(slot).some((option) => option[0] === id) ? id : null;
  };
  const shown = { fh: designIn("fh"), cl: designIn("cl"), cr: designIn("cr"), td: tats.td || 0 };
  return shown.fh || shown.cl || shown.cr || shown.td ? shown : null;
};

/** A short text naming a look's tattoos (part of face cache keys). */
const tatKey = (look) => {
  const tats = myTats(look);
  return tats ? `${tats.fh || ""}.${tats.cl || ""}.${tats.cr || ""}.${tats.td}` : "";
};

/** Saved bounding boxes of layer images, by layer name. */
const alphaBoxes = {};

/** The box [left, top, right, bottom] around the visible pixels of a layer image (saved by name). */
const alphaBox = (name, img) =>
  (alphaBoxes[name] ||= (() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 250;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 250, 250);
    const pixels = ctx.getImageData(0, 0, 250, 250).data;
    let left = 250;
    let top = 250;
    let right = 0;
    let bottom = 0;
    for (let y = 0; y < 250; y++) {
      for (let x = 0; x < 250; x++) {
        if (pixels[4 * (250 * y + x) + 3] > 40) {
          if (x < left) left = x;
          if (x > right) right = x;
          if (y < top) top = y;
          if (y > bottom) bottom = y;
        }
      }
    }
    return [left, top, right, bottom];
  })());

/** True when a tattoo picture is colorful (over 30% of its visible pixels are not gray). Saved on the image. */
const tatColored = (img) =>
  (img._colored ??= (() => {
    const canvas = document.createElement("canvas");
    canvas.width = 60;
    canvas.height = Math.max(1, Math.round((60 * img.height) / img.width));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let visible = 0;
    let colorful = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] > 60) {
        visible++;
        const max = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
        const min = Math.min(pixels[i], pixels[i + 1], pixels[i + 2]);
        if (max - min > 60) colorful++;
      }
    }
    return visible > 0 && colorful / visible > 0.3;
  })());

// =====================================================================================================
// 6. TATTOO, FACE TATTOO AND ADDICTION LAYERS
// =====================================================================================================
// Each of these makes a 250x250 picture placed using the eyes, kept on the skin and off the eyes.

/**
 * The tattoos of a look as one picture.
 * headImg / eyesImg: the head and eyes layers (eyesName is the eyes layer's name, for alphaBox),
 * browImg / browName: the eyebrows layer (the forehead tattoo goes above it).
 */
async function tattooLayer(tats, headImg, eyesImg, eyesName, browImg, browName) {
  const [eyesLeft, , eyesRight, eyesBottom] = alphaBox(eyesName, eyesImg);
  const browTop = browImg ? alphaBox(browName, browImg)[1] : alphaBox(eyesName, eyesImg)[1] - 16;
  const centerX = (eyesLeft + eyesRight) / 2;
  const eyesWidth = eyesRight - eyesLeft;
  const designs = [tats.fh, tats.cl, tats.cr, tats.td && "teardrop"].filter(Boolean);
  const images = Object.fromEntries(
    await Promise.all(
      designs.map(async (design) => {
        const img = await loadLayer("tattoo/" + design);
        if (img) img._tat = design;
        return [design, img];
      }),
    ),
  );
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const ctx = canvas.getContext("2d");

  // [width, height] of a tattoo: `width` wide but at most `maxHeight` tall (both times its TAT_SCALE)
  const fit = (img, width, maxHeight) => {
    const scale = TAT_SCALE[img._tat] || 1;
    maxHeight *= scale;
    width *= scale;
    let height = (width * img.height) / img.width;
    if (height > maxHeight) {
      height = maxHeight;
      width = (height * img.width) / img.height;
    }
    return [width, height];
  };
  // draws a tattoo twice (for strong ink); black ones get a blue-gray tint like real ink under skin
  const stamp = (img, x, y, width, height) => {
    const layer = document.createElement("canvas");
    layer.width = layer.height = 250;
    const layerCtx = layer.getContext("2d");
    for (let i = 0; i < 2; i++) layerCtx.drawImage(img, x, y, width, height);
    if (!tatColored(img)) {
      layerCtx.globalCompositeOperation = "source-atop";
      layerCtx.fillStyle = "rgba(16,20,32,.45)";
      layerCtx.fillRect(0, 0, 250, 250);
    }
    ctx.drawImage(layer, 0, 0);
  };

  // forehead: centered above the eyebrows
  if (tats.fh && images[tats.fh]) {
    const [width, height] = fit(images[tats.fh], 0.84 * eyesWidth, 36);
    stamp(images[tats.fh], centerX - width / 2, browTop - 3 - height, width, height);
  }
  // cheeks: under the outer corner of each eye
  if (tats.cl && images[tats.cl]) {
    const [width, height] = fit(images[tats.cl], 0.32 * eyesWidth, 32);
    stamp(images[tats.cl], eyesLeft + 0.03 * eyesWidth, eyesBottom + 5, width, height);
  }
  if (tats.cr && images[tats.cr]) {
    const [width, height] = fit(images[tats.cr], 0.32 * eyesWidth, 32);
    stamp(images[tats.cr], eyesRight - 0.03 * eyesWidth - width, eyesBottom + 5, width, height);
  }
  // teardrops: under the left eye, and mirrored under the right one
  if (images.teardrop) {
    const height = 0.1 * eyesWidth;
    const width = (height * images.teardrop.width) / images.teardrop.height;
    const x = eyesLeft + 0.12 * eyesWidth;
    const y = eyesBottom + 2;
    if (1 & tats.td) ctx.drawImage(images.teardrop, x - width / 2, y, width, height);
    if (2 & tats.td) {
      ctx.save();
      ctx.translate(2 * centerX - x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(images.teardrop, -width / 2, y, width, height);
      ctx.restore();
    }
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(headImg, 0, 0, 250, 250);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(eyesImg, 0, 0, 250, 250);
  return canvas;
}

/**
 * Full face tattoos: [where the eyes' middle is, from the top, as a part of the picture's height,
 * how wide the eyes are as a part of the picture's width].
 */
const FACE_TATS = {
  "ct-818": [0.39, 0.82],
  "ct-xv3": [0.41, 0.86],
  "ct-666": [0.4, 0.64],
  "ct-hated": [0.45, 0.6],
  "ft-thorncross": [0.62, 0.5],
  "ft-tribal": [0.35, 0.7],
};

/** The full face tattoo choices: [id, name]. */
const FULL_FACE_TATS = [
  [null, "None"],
  ["ft-thorncross", "Thorns & Cross"],
  ["ft-tribal", "Tribal Mask"],
];

/** A full face tattoo, stretched so its eyes line up with the face's eyes. Null if it's unknown or missing. */
async function faceTatLayer(tattooId, headImg, eyesImg, eyesName) {
  const img = await loadLayer("tattoo/" + tattooId);
  const fitInfo = FACE_TATS[tattooId];
  if (!img || !fitInfo) return null;
  const [eyesLeft, eyesTop, eyesRight, eyesBottom] = alphaBox(eyesName, eyesImg);
  const width = (eyesRight - eyesLeft) / fitInfo[1];
  const height = (width * img.height) / img.width;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const ctx = canvas.getContext("2d");
  ctx.globalAlpha = 0.85;
  ctx.drawImage(img, (eyesLeft + eyesRight) / 2 - width / 2, (eyesTop + eyesBottom) / 2 - fitInfo[0] * height, width, height);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(headImg, 0, 0, 250, 250);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(eyesImg, 0, 0, 250, 250);
  return canvas;
}

/**
 * Signs of drug addiction on the face. addict: { seed, bags (0-1 strength of dark bags under the eyes),
 * hollow (sunken cheeks), sores (how many), red (bloodshot eyes) }.
 */
async function addictLayer(addict, headImg, eyesImg, eyesName, irisImg) {
  const [eyesLeft, eyesTop, eyesRight, eyesBottom] = alphaBox(eyesName, eyesImg);
  const eyesWidth = eyesRight - eyesLeft;
  const eyeHeight = Math.max(8, eyesBottom - eyesTop);
  let seed = addict.seed || 7;
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const ctx = canvas.getContext("2d");
  // a soft oval blob; `color` has an "A" where the alpha goes
  const blob = (x, y, radiusX, radiusY, color, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, radiusY / radiusX);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radiusX);
    gradient.addColorStop(0, color.replace("A", alpha));
    gradient.addColorStop(1, color.replace("A", 0));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, radiusX, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  };
  const eyeCenters = [eyesLeft + 0.22 * eyesWidth, eyesRight - 0.22 * eyesWidth];
  if (addict.bags) {
    eyeCenters.forEach((x) => {
      blob(x, eyesBottom + 0.25 * eyeHeight, 0.19 * eyesWidth, 0.45 * eyeHeight, "rgba(80,40,70,A)", 0.35 + 0.3 * addict.bags);
      blob(x, eyesBottom + 0.1 * eyeHeight, 0.14 * eyesWidth, 0.22 * eyeHeight, "rgba(60,25,50,A)", 0.25 * addict.bags);
    });
  }
  if (addict.hollow) {
    // a shadow in each cheek with a little highlight above it
    [eyesLeft + 0.1 * eyesWidth, eyesRight - 0.1 * eyesWidth].forEach((x) => {
      blob(x, eyesBottom + 2.3 * eyeHeight, 0.15 * eyesWidth, 1.1 * eyeHeight, "rgba(70,40,30,A)", 0.32);
      blob(x, eyesBottom + 0.9 * eyeHeight, 0.14 * eyesWidth, 0.4 * eyeHeight, "rgba(255,240,225,A)", 0.18);
    });
  }
  for (let i = 0; i < (addict.sores || 0); i++) {
    const x = eyesLeft + eyesWidth * (0.05 + 0.9 * rand());
    const y = eyesTop - 1.2 * eyeHeight + rand() * eyeHeight * 5.5;
    const size = 1.6 + 2.4 * rand();
    blob(x, y, 2.2 * size, 2.2 * size, "rgba(190,60,50,A)", 0.45);
    ctx.fillStyle = "rgba(120,35,30,.85)";
    ctx.beginPath();
    ctx.arc(x, y, 0.7 * size, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(headImg, 0, 0, 250, 250);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(eyesImg, 0, 0, 250, 250);
  if (addict.red) {
    // bloodshot eyes: pink whites with 6 red veins per eye, not over the iris
    const redCanvas = document.createElement("canvas");
    redCanvas.width = redCanvas.height = 250;
    const redCtx = redCanvas.getContext("2d");
    redCtx.fillStyle = "rgba(225,70,70,.32)";
    redCtx.fillRect(0, 0, 250, 250);
    redCtx.strokeStyle = "rgba(200,20,20,.75)";
    redCtx.lineWidth = 1;
    eyeCenters.forEach((x) => {
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1;
        const y = eyesTop + eyeHeight * (0.25 + 0.5 * rand());
        redCtx.beginPath();
        redCtx.moveTo(x + side * eyesWidth * 0.2, y);
        redCtx.quadraticCurveTo(
          x + side * eyesWidth * (0.12 + 0.05 * rand()),
          y + (rand() - 0.5) * eyeHeight * 0.4,
          x + side * eyesWidth * (0.05 + 0.05 * rand()),
          y + (rand() - 0.5) * eyeHeight * 0.3,
        );
        redCtx.stroke();
      }
    });
    redCtx.globalCompositeOperation = "destination-in";
    redCtx.drawImage(eyesImg, 0, 0, 250, 250);
    if (irisImg) {
      redCtx.globalCompositeOperation = "destination-out";
      redCtx.drawImage(irisImg, 0, 0, 250, 250);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(redCanvas, 0, 0);
  }
  return canvas;
}

// =====================================================================================================
// 7. COMPOSEFACE: BUILDING A FACE FROM LAYERS
// =====================================================================================================

/** A hair pack style id if it exists and can be used, else null. */
const packHair = (id) => (id && (hairPackOn() || freeHair(id)) && HAIR_PACK.some((style) => style[0] === id) ? id : null);

/** The name of a hair pack style ("" if unknown). */
const packHairName = (id) => (HAIR_PACK.find((style) => style[0] === id) || [, ""])[1];

/** A "#rrggbb" color made darker (factor under 1) or lighter. */
const shade = (hex, factor) =>
  "#" +
  hex
    .slice(1)
    .match(/../g)
    .map((pair) =>
      Math.round(parseInt(pair, 16) * factor)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

/** Finished faces of the player (promises), by faceKey. */
const faceCache = {};

/**
 * Builds a face: stacks the layer images of a life stage (skin, eyes, iris, lighting, eyebrows,
 * glasses, beard, hair, ...), each tinted with its color, plus tattoos, gene marks and accessories.
 *  stageNum  face stage (see stage())        mood    "happy", "angry" or "sad"
 *  look      the person's look               gender  "m" or "f"
 *  acc       accessories { eyewear, headwear, mask, scar, patch } or null
 *  opts      { hair: hair number, xHair: pack style (null = none), glasses, tats, genes: show gene marks,
 *              split: return the parts as separate canvases [{ type, c }] for animated effects }
 * Returns (a promise of) a 250x250 canvas, or the list of parts when opts.split is set.
 */
async function composeFace(stageNum, mood, look = state.look, gender = "m", acc = null, opts = {}) {
  if (noAccLife()) acc = eraAcc(acc);
  const layers = (gender === "f" ? FACE_LAYERS_F : FACE_LAYERS)[stageNum];
  const bySeed = (list) => list[look.seed % list.length];
  const prefix = gender === "f" ? "f-" : "";
  // gene marks (fur, odd eyes, two heads) only show once genes are known
  const genes = btShow || opts.genes ? look : {};
  const isPlayer = look === state.look;
  // old people (stage 5) have gray hair and eyebrows
  const hairColor = isPlayer && state.mod && state.mod.color ? state.mod.color : stageNum === 5 ? "#c9c9c9" : look.hair;
  const browColor = stageNum === 5 ? "#9a9a9a" : shade(look.hair, 0.8);
  const playerMod = isPlayer && state.mod;
  const skinColor = (playerMod && state.mod.skinColor) || look.skin;
  const eyeColor = (playerMod && state.mod.eyeColor) || look.eyes;
  const lighting = layers["lighting-" + mood] ? "lighting-" + mood : mood === "happy" ? "lighting-happy" : "lighting-angry-sad";
  const hairBases = layers["hair-base"];
  let hairNum;
  if (opts.hair && hairBases.includes(opts.hair)) hairNum = opts.hair;
  else if (look.hairCut != null) hairNum = hairBases[look.hairCut % hairBases.length];
  else hairNum = bySeed(hairBases);
  const hairAccessoryBases = layers["hair-accessory-base"] || [];
  const hairAccessoryLights = layers["hair-accessory-lighting"] || [];
  const brows = layers["eyebrows-" + mood];
  const glasses = opts.glasses ?? look.glasses;
  // the glasses picture with the nearest number when this stage doesn't have the exact one
  const glassesNum = () =>
    layers.glasses.includes(glasses)
      ? glasses
      : layers.glasses.reduce((best, num) => (Math.abs(num - glasses) < Math.abs(best - glasses) ? num : best));

  // the layers, bottom first: [name, tint color, y (accessories: where the eyes are), extra options]
  const parts = [
    [`stage${stageNum}-base`, skinColor],
    [`stage${stageNum}-eye-base`],
    [`stage${stageNum}-iris-base`, eyeColor],
    [`stage${stageNum}-iris-lighting`],
    [`stage${stageNum}-${lighting}`],
    [`stage${stageNum}-eyebrows-${mood}${look.brow != null ? brows[look.brow % brows.length] : bySeed(brows)}`, browColor],
    glasses && layers.glasses && layers.glasses.length ? [`stage${stageNum}-glasses${glassesNum()}`, "#1d1d1f"] : null,
    // fur shows as beard number 7
    (genes.fur || look.beard) && layers["facial-hair"] ? [`stage${stageNum}-facial-hair${genes.fur ? 7 : look.beard}`, hairColor] : null,
    [`stage${stageNum}-hair-base${hairNum}`, hairColor],
    layers["hair-lighting"].includes(hairNum) ? [`stage${stageNum}-hair-lighting${hairNum}`] : null,
    hairAccessoryBases.includes(hairNum) ? [`stage${stageNum}-hair-accessory-base${hairNum}`] : null,
    hairAccessoryLights.includes(hairNum) ? [`stage${stageNum}-hair-accessory-lighting${hairNum}`] : null,
    layers["mouth-accessory-base"] ? [`stage${stageNum}-mouth-accessory-base`] : null,
  ]
    .filter(Boolean)
    .map(([name, color]) => [prefix + name, color]);

  // a hair pack style replaces the normal hair layers
  let packStyleWanted;
  if (opts.xHair !== undefined) packStyleWanted = opts.xHair;
  else if (opts.hair) packStyleWanted = null;
  else if (isPlayer && state.mod) packStyleWanted = myXHair();
  else packStyleWanted = look.xHair;
  const packStyle = packHair(packStyleWanted);
  if (packStyle) {
    const hairIndex = parts.findIndex((part) => part[0].includes("-hair-base"));
    for (let i = parts.length - 1; i >= 0; i--) {
      if (/-hair-(base|lighting|accessory)/.test(parts[i][0])) parts.splice(i, 1);
    }
    if (HAIR_PACK.find((style) => style[0] === packStyle)[2]) {
      parts.splice(hairIndex, 0, [`hair/${packStyle}-hair-base`]);
    } else {
      parts.splice(hairIndex, 0, [`hair/${packStyle}-hair-base`, hairColor], [`hair/${packStyle}-hair-lighting`]);
    }
  }

  // accessories: scars, eye patches and glasses go under the hair, masks and hats on top
  if (acc) {
    if (acc.patch && acc.eyewear) acc = { ...acc, eyewear: null }; // no glasses over an eye patch
    const eyeY = ACCESSORIES.eyeY[gender][stageNum];
    const eyewearInfo = (acc.eyewear && ACCESSORIES.eyewear.find((item) => item.id === acc.eyewear)) || {};
    const hairIndex = () => parts.findIndex((part) => part[0].includes("-hair-base"));
    if (acc.scar) parts.splice(hairIndex(), 0, [`acc/${acc.scar}`, null, eyeY, { clip: true }]);
    if (acc.patch) parts.splice(hairIndex(), 0, [`acc/${acc.patch}`, null, eyeY, { clip: true }]);
    if (acc.eyewear) parts.splice(hairIndex(), 0, [`acc/${acc.eyewear}`, null, eyeY, eyewearInfo]);
    if (acc.mask) parts.push([`acc/${acc.mask}`]);
    if (acc.headwear) parts.push([`acc/${acc.headwear}`]);
  }

  const images = await Promise.all(parts.map(([name]) => loadLayer(name)));
  const tats = opts.tats !== undefined ? myTats({ tats: opts.tats }) : myTats(look);
  const indexEndingWith = (suffix) => parts.findIndex((part) => part[0].endsWith(suffix));
  const browIndex = parts.findIndex((part) => part[0].includes("-eyebrows-"));
  if (window.FL_HAIRFIT) FL_HAIRFIT(parts, images, stageNum); // hairfit.js: keep pack hair on the head (follows head/eye position)
  const headIndex = indexEndingWith(`stage${stageNum}-base`);
  const eyesIndex = indexEndingWith(`stage${stageNum}-eye-base`);
  const headImg = images[headIndex];
  const eyesImg = images[eyesIndex];

  // tattoos, a full face tattoo and addiction marks are combined into one overlay
  let overlay =
    tats && headImg && eyesImg
      ? await tattooLayer(tats, headImg, eyesImg, parts[eyesIndex][0], images[browIndex], browIndex >= 0 && parts[browIndex][0])
      : null;
  if (look.faceTat && stageNum >= 3 && headImg && eyesImg) {
    const faceTat = await faceTatLayer(look.faceTat, headImg, eyesImg, parts[eyesIndex][0]);
    if (faceTat) {
      if (overlay) overlay.getContext("2d").drawImage(faceTat, 0, 0);
      else overlay = faceTat;
    }
  }
  if (look.addict && stageNum >= 2 && headImg && eyesImg) {
    const marks = await addictLayer(look.addict, headImg, eyesImg, parts[eyesIndex][0], images[indexEndingWith(`stage${stageNum}-iris-base`)]);
    if (overlay) overlay.getContext("2d").drawImage(marks, 0, 0);
    else overlay = marks;
  }

  const face = document.createElement("canvas");
  face.width = face.height = 250;
  const faceCtx = face.getContext("2d");
  const tintCanvas = document.createElement("canvas");
  tintCanvas.width = tintCanvas.height = 250;
  const tintCtx = tintCanvas.getContext("2d");

  // the head and eyes together, used to keep scars and eye patches on the skin (made when first needed)
  let skinMask = null;
  const getSkinMask = () => {
    if (skinMask) return skinMask;
    skinMask = document.createElement("canvas");
    skinMask.width = skinMask.height = 250;
    const maskCtx = skinMask.getContext("2d");
    parts.forEach(([name], i) => {
      if (images[i] && (name.endsWith(`stage${stageNum}-base`) || name.endsWith(`stage${stageNum}-eye-base`))) {
        maskCtx.drawImage(images[i], 0, 0, 250, 250);
      }
    });
    return skinMask;
  };

  // draws one layer onto ctx. With y: an accessory centered on height y (clipped to the skin, or glowing).
  // Otherwise the full picture, tinted with `color` when there is one.
  const drawLayer = (ctx, img, color, y, extra) => {
    if (y != null && extra && extra.clip) {
      const clipped = document.createElement("canvas");
      clipped.width = clipped.height = 250;
      const clippedCtx = clipped.getContext("2d");
      clippedCtx.drawImage(img, 0, y - img.height / 2);
      clippedCtx.globalCompositeOperation = "destination-in";
      clippedCtx.drawImage(getSkinMask(), 0, 0);
      ctx.drawImage(clipped, 0, 0);
      return;
    }
    if (y != null && extra && extra.glow) {
      const top = y - img.height / 2;
      ctx.save();
      ctx.shadowColor = extra.glow;
      for (const blur of [22, 10]) {
        ctx.shadowBlur = blur;
        ctx.drawImage(img, 0, top);
      }
      ctx.restore();
      ctx.drawImage(img, 0, top);
      return;
    }
    if (y != null) {
      ctx.drawImage(img, 0, y - img.height / 2);
      return;
    }
    if (color) {
      tintCtx.globalCompositeOperation = "source-over";
      tintCtx.clearRect(0, 0, 250, 250);
      tintCtx.drawImage(img, 0, 0, 250, 250);
      tintCtx.globalCompositeOperation = "source-in";
      tintCtx.fillStyle = color;
      tintCtx.fillRect(0, 0, 250, 250);
      ctx.drawImage(tintCanvas, 0, 0);
      return;
    }
    ctx.drawImage(img, 0, 0, 250, 250);
  };

  // a hat hides the hair under it (crowns and a few hats sit on top of the hair instead)
  const headwear = acc && acc.headwear;
  const headwearIndex = headwear ? parts.findIndex((part) => part[0] === `acc/${headwear}`) : -1;
  const hatCutsHair = headwearIndex >= 0 && images[headwearIndex] && !/^headwear100(00[123]|10[123]|301)$/.test(headwear);

  let hairCanvas = null; // hair layers are collected here, then drawn together
  let target = faceCtx; // where the next layer is drawn
  const pieces = opts.split ? [] : null; // with opts.split: the separate parts [{ type, c }]
  let lastPieceType = null;

  // finishes the collected hair: cut away under the hat, puffed up for fur, then drawn (or stored as a part)
  const flushHair = () => {
    if (!hairCanvas) return;
    if (hatCutsHair) {
      const hatImg = images[headwearIndex];
      const [, hatTop, , hatBottom] = ACC_BOX[headwear] || [0, 0, 250, 120];
      // the hat smeared upwards, plus everything above 62% of the way down the hat
      const cut = document.createElement("canvas");
      cut.width = cut.height = 250;
      const cutCtx = cut.getContext("2d");
      for (let shift = 0; shift <= 250; shift += 4) cutCtx.drawImage(hatImg, 0, -shift, 250, 250);
      cutCtx.fillRect(0, 0, 250, hatTop + 0.62 * (hatBottom - hatTop));
      const hairCtx = hairCanvas.getContext("2d");
      hairCtx.globalCompositeOperation = "destination-out";
      hairCtx.drawImage(cut, 0, 0);
    }
    if (genes.fur && !hatCutsHair) {
      const puffed = document.createElement("canvas");
      puffed.width = puffed.height = 250;
      const puffedCtx = puffed.getContext("2d");
      puffedCtx.drawImage(hairCanvas, -14, -10, 278, 278);
      puffedCtx.drawImage(hairCanvas, 0, 0);
      hairCanvas = puffed;
    }
    if (pieces) {
      pieces.push({ type: "hair", c: hairCanvas });
      lastPieceType = "hair";
    } else {
      faceCtx.drawImage(hairCanvas, 0, 0);
    }
    hairCanvas = null;
  };

  parts.forEach(([name, color, y, extra], index) => {
    // the overlay goes on right before the face lighting (or the eyebrows)
    if (overlay && (name.includes(`stage${stageNum}-lighting`) || name.includes("-eyebrows-"))) {
      if (pieces) {
        pieces.push({ type: "plain", c: overlay });
        lastPieceType = "plain";
        const next = document.createElement("canvas");
        next.width = next.height = 250;
        pieces.push({ type: "plain", c: next });
        target = next.getContext("2d");
      } else {
        faceCtx.drawImage(overlay, 0, 0);
      }
      overlay = null;
    }
    const img = images[index];
    if (!img) return;
    if (name.includes("-hair-")) {
      if (!hairCanvas) {
        hairCanvas = document.createElement("canvas");
        hairCanvas.width = hairCanvas.height = 250;
      }
      drawLayer(hairCanvas.getContext("2d"), img, color, y);
      return;
    }
    flushHair();
    // split mode: a new part starts whenever the kind of layer changes (skin / iris / anything else)
    if (pieces) {
      const type = name.endsWith(`stage${stageNum}-base`) ? "skin" : name.endsWith("-iris-base") ? "iris" : "plain";
      if (type !== lastPieceType) {
        const next = document.createElement("canvas");
        next.width = next.height = 250;
        pieces.push({ type: type, c: next });
        lastPieceType = type;
        target = next.getContext("2d");
      }
    }
    drawLayer(target, img, color, y, extra);
    // heterochromia: the right half of the iris again in the second color
    if (genes.eye2 && name.endsWith("-iris-base")) {
      target.save();
      target.beginPath();
      target.rect(125, 0, 125, 250);
      target.clip();
      drawLayer(target, img, genes.eye2);
      target.restore();
    }
    if (genes.fur && name.endsWith(`stage${stageNum}-base`)) drawFur(target, img, hairColor, look.seed);
    if (look.pox && name.endsWith(`stage${stageNum}-base`)) drawPox(target, img, look.seed);
    if (look.pinkEye && name.endsWith(`stage${stageNum}-eye-base`)) drawPinkEye(target, img, look.seed);
  });
  flushHair();
  if (pieces) return pieces;
  // the player's jewelry (from the jewelry pack) goes on last
  const dressed =
    isPlayer && window.FL_DRESS_JEWELRY
      ? await FL_DRESS_JEWELRY(face, {
          stage: stageNum,
          g: gender,
          mood: mood,
          skin: skinColor,
          base: images[indexEndingWith(`stage${stageNum}-base`)],
          eyeY: (ACCESSORIES.eyeY[gender] || [])[stageNum],
        })
      : face;
  return genes.twin ? twinFace(dressed) : dressed;
}

/** Finished faces of other people (promises), by cache key. */
const npcCache = {};

// =====================================================================================================
// 8. ACCESSORIES (HATS, GLASSES, SCARS, EYE PATCHES)
// =====================================================================================================

// Cowboy hats (cowboy1 to cowboy10). ACC_BOX is the box [left, top, right, bottom] of each hat picture.
[
  "Brown Cowboy Hat",
  "Black Studded Cowboy Hat",
  "Cream Lone Star Cowboy Hat",
  "Braided Brown Cowboy Hat",
  "Black Embroidered Cowboy Hat",
  "Straw Cowboy Hat",
  "Red Star Cowboy Hat",
  "Cream Rope Cowboy Hat",
  "Gunslinger Cowboy Hat",
  "Brown Buckle Cowboy Hat",
].forEach((name, i) => {
  ACCESSORIES.headwear.push({ id: `cowboy${i + 1}`, name: name });
  ACC_BOX[`cowboy${i + 1}`] = [
    [7, 0, 243, 129],
    [0, 0, 250, 127],
    [4, 0, 246, 131],
    [0, 0, 240, 129],
    [4, 0, 246, 121],
    [7, 0, 243, 128],
    [1, 0, 249, 127],
    [7, 0, 243, 131],
    [0, 0, 250, 129],
    [7, 0, 243, 131],
  ][i];
});

/** Hats other people may wear. */
const NPC_HATS = ACCESSORIES.headwear
  .filter((item) => /Baseball Cap|Beanie|Newsboy Cap|Bucket Hat|Fedora|Cowboy/.test(item.name))
  .map((item) => item.id);

/** Glasses other people may wear. */
const NPC_GLASSES = ACCESSORIES.eyewear
  .filter((item) => /Aviators|Round Glasses|Cat-Eye|Wayfarers|Oversized Shades/.test(item.name))
  .map((item) => item.id);

ACCESSORIES.eyewear.unshift({
  id: "bitlifepp-aviators",
  name: "BitLife++ Aviators",
  strip: 120,
  glow: "rgba(255,24,24,.95)",
});
ACCESSORIES.headwear.unshift({ id: "helmet-camo", name: "Camo Military Helmet" });
ACC_BOX["helmet-camo"] = [11, 0, 240, 157];
ACCESSORIES.headwear.unshift({ id: "helmet-cartel", name: "Cartel Helmet" });
ACC_BOX["helmet-cartel"] = [21, 0, 228, 146];

/** True when the player is in the Army or Marines with the Military Expanded mod. */
const landSoldier = () =>
  !!(mods.militaryExpanded && state.job && (state.job.c === "Army" || state.job.c === "Marines"));

/** True when a look belongs to the player's boss or a coworker. */
const inMyUnit = (look) => {
  const job = state.job;
  return !!job && ((job.boss && job.boss.look === look) || (job.coworkers || []).some((coworker) => coworker.look === look));
};

ACCESSORIES.scar = Array.from({ length: 75 }, (unused, i) => ({
  id: `scar${i + 1}`,
  name: `Scar ${i + 1}`,
}));
ACCESSORIES.patch = [
  "Classic",
  "Black",
  "Brown Leather",
  "Gray",
  "Round Black",
  "Slate",
  "Red Leather",
  "White",
  "Skull & Crossbones",
  "Gold Trim",
  "Silver",
  "Tactical",
  "Matte Black",
  "Cross",
  "Chained",
  "Red X",
  "Belted",
  "Spiked",
  "Camo",
  "Red Flame",
  "Bandage",
  "Fur",
  "Cyborg",
].map((name, i) => ({ id: `patch${i}`, name: `${name} Eye Patch` }));

/**
 * Battle scars (Battle Scars mod): fixed for each face seed. 30% get a scar, 8% an eye patch.
 * Returns { scar, patch } (ids or null), or {} when the mod is off.
 */
const battleMarks = (look) => {
  if (!mods.battleScars) return {};
  // a number from 0 to 1 that only depends on the seed and `n`
  const hash = (n) => {
    let value = (2654435761 * look.seed + 974711 * n) >>> 0;
    value ^= value >>> 16;
    value = Math.imul(value, 2246822507) >>> 0;
    value ^= value >>> 13;
    value = Math.imul(value, 3266489909) >>> 0;
    value ^= value >>> 16;
    return (value >>> 0) / 4294967296;
  };
  return {
    scar: hash(1) < 0.3 ? ACCESSORIES.scar[Math.floor(hash(2) * ACCESSORIES.scar.length)].id : null,
    patch: hash(3) < 0.08 ? ACCESSORIES.patch[Math.floor(hash(4) * ACCESSORIES.patch.length)].id : null,
  };
};

// =====================================================================================================
// 9. THE 1800S: MODERN WORDS, MONEY, AND OLD JOBS
// =====================================================================================================

/** True in the 1800s era (which goes on into the 1900s as you age). */
const isOldEra = () => state.era === "1800s";

/** Words that don't belong in the 1800s (events that mention them are skipped). */
const MODERN_TEXT =
  /\b(cell ?phones?|smart ?phones?|i?phones?|texted|texting|texts? (?:from|you|me|him|her)|voicemail|internet|online|websites?|e-?mails?|inbox|computers?|laptops?|ipads?|video ?games?|gamers?|gaming|xbox|playstation|nintendo|consoles?|tv|television|netflix|streaming|youtube|tiktok|instagram|facebook|twitter|snapchat|social media|selfies?|influencers?|followers|viral|memes?|hashtags?|apps?|wi-?fi|gps|headphones|earbuds|ipods?|podcasts?|spotify|crypto|bitcoin|nfts?|vap(?:e|es|ing)|microwave|fridge|refrigerator|movie theaters?|cinema|movies?|airplanes?|planes?|airports?|cars?|trucks?|driver'?s license|uber|lyft|taxis?|fast food|mcdonald'?s|burger king|walmart|amazon|starbucks|google|malls?|credit cards?|debit cards?|atms?|venmo|paypal|cash app|zoom|covid|helicopters?|rockets?|astronauts?|nuclear|terrorists?|tasers?|911|police cars?|skateboards?|hoverboards?|drones?|robots?|karaoke|nightclubs?|hip[- ]hop|rappers?|dj|tinder|dating apps?|photoshop|elevators?|escalators?|parking lots?|gas stations?|highways?|freeways?|subways?|school bus|antibiotics|chemo(?:therapy)?|ultrasounds?|mri|ct scan|energy drinks?|antidepressants?|adderall|opioids?|meth|fentanyl|weed|marijuana|ecstasy|drug use|vaccines?|plastic surgery|tattoo parlou?r|gym|yoga|adhd|dating coach(?:es)?|prank calls?|high scores?|white powder|zelle|sleepovers?|stink bombs?|science lab|trampolines?|fake ids?|road trips?|proms?|startups?|sports cars?|pickleball|bingo|cruise ships?|senior cruise|hearing aids?|video|early bird special|science fairs?|talent shows?|field trips?|juice box(?:es)?|stickers?|soap operas?|therapists?|therapy|skydiv(?:e|ing)|bungee|cheerleaders?|homecoming|ice cream trucks?|sneakers|hoodies?|t-shirts?|flashlights?|radios?|stereos?|cds?|dvds?|vending machines?|calculators?|electric guitars?|garage band|frisbees?|water parks?|theme parks?|roller coasters?|arcades?|laser tag|paintball|mini ?golf|golf carts?|lottery tickets?|scratch[- ]offs?|hollywood|paparazzi|reality (?:tv|shows?)|rehab|x-?rays?|emergency room|dating apps?|swip(?:e|ed|ing) right|one night stand|playdates?|minivans?|suvs?|motorcycles?|selfie|blogs?|vlogs?|superheroes?|pokemon|lego|barbie|fidget spinners?|emojis?|bff|bestie|gym buddy|game consoles?|board game night|concert tickets|sold-out concert|bucket list|empty nest|midlife crisis|red sports car|class reunion|high school reunion|nursing homes?|senior living|wheelchair van|cable|remote control|air condition(?:er|ing)|plastic|batteries|carpool|traffic jam|parking ticket|speeding ticket|pinterest|group chats?|youtubers?|parking tickets|las vegas|canc[uú]n|maldives|bora bora|daycare|strollers?|microchips?|talk shows?|guinness world|wiretaps?|the dea|secret service|drive-thru|doorbell cameras?|security cameras?|scratch tickets?|detention center|juvie|custody hearing|self-help|airbnb|filmed you|posted it online|blocked your number|music too loud|road rage|tailgat(?:e|ed|ing)|animal control|headshots?|box office|pizza|money market|apy)\b/i;

/** [year, words]: from that year on these words are fine again (they've been invented). */
const ERA_OK = [
  [1900, "phones?|cars?|trucks?|elevators?|escalators?|batteries|flashlights?|x-?rays?|subways?|roller coasters?"],
  [1903, "airplanes?|planes?"],
  [1905, "movies?|movie theaters?|cinema"],
  [
    1910,
    "driver'?s license|taxis?|highways?|motorcycles?|gas stations?|traffic jam|hollywood|parking tickets?|speeding ticket|police cars?|airports?",
  ],
  [
    1920,
    "radios?|cheerleaders?|homecoming|school bus|parking lots?|road trips?|proms?|field trips?|talent shows?|refrigerator|fridge|vending machines?|mini ?golf|nightclubs?|box office",
  ],
  [1930, "soap operas?|bingo|pizza|lottery tickets?"],
  [1939, "tv|television"],
  [1940, "helicopters?|antibiotics|nuclear|rockets?|science fairs?|vaccines?|plastic"],
  [
    1950,
    "credit cards?|fast food|mcdonald'?s|malls?|drive-thru|sleepovers?|frisbees?|remote control|air condition(?:er|ing)|stereos?|theme parks?|ice cream trucks?|dj|therapy|therapists?",
  ],
  [1960, "astronauts?|skateboards?|lego|barbie|yoga|electric guitars?|cable"],
  [1970, "video ?games?|arcades?|computers?|atms?|gym|calculators?|cds?"],
  [1975, "video"],
  [1980, "nintendo|minivans?|laser tag|cell ?phones?|karaoke|headphones"],
  [1990, "internet|online|websites?|e-?mails?|laptops?|dvds?|pokemon|playstation|suvs?"],
].map(([year, words]) => [year, new RegExp(`\\b(?:${words})\\b`, "gi")]);

/** True when a text (HTML allowed) mentions something not invented yet in this 1800s-era year. */
const isModernText = (text) => {
  if (!isOldEra()) return false;
  let plain = String(text || "").replace(/<[^>]+>/g, " ");
  const year = state && state.birthYear != null ? state.birthYear + state.age : 0;
  for (const [since, words] of ERA_OK) {
    if (year >= since) plain = plain.replace(words, " ");
  }
  return MODERN_TEXT.test(plain);
};

/** Old-era exchange rates: local money per dollar (only Britain's pound differs). */
const ERA_FX = { "£": 4.87 };

/** Rounds to cents. */
const cents = (amount) => Math.round(100 * amount) / 100;

/** In the 1800s, an amount in local money (pounds in Britain): whole from 20 up, else cents. Unchanged otherwise. */
const eraCash = (amount) => {
  if (!isOldEra()) return amount;
  const local = amount / (ERA_FX[cur()] || 1);
  return Math.abs(local) >= 20 ? Math.round(local) : cents(local);
};

/** True when nobody wears modern accessories: the 1800s, or running a cartel or the mafia. */
const noAccLife = () => isOldEra() || !!(state.cartel && state.cartel.active) || !!(state.mafia && state.mafia.active);

/** Job titles, categories and employers too modern for the 1800s. */
const MODERN_JOB =
  /Animat|Auto Mechanic|Auto Shop|Car Dealer|Car Wash|Telemarket|Call Center|Truck|Electric|Makeup Artist|Nail Tech|Engineer I+\b|Engineering|Biotech|Microbiolog|Analyst|Database|Computer|App Developer|Web Developer|IT Support|Technical Support|Tech Teacher|Graphic Designer|Interior Designer|Pilot|Airline|Airport|Flight Attendant|Baggage|Crime Scene|Forensic|Plastic Surgeon|Chiropractor|Physical Therapist|Psycholog|Mental Health|Marriage Counselor|Dental Hygienist|Environmental Scientist|Marine Biologist|Cameraman|Television|Film Studio|Voice ?[Oo]ver|Stunt|Disk Jockey|\bDJ\b|Exotic Dancer|Stripper|Strip Club|Porn|Adult Film|Modeling Agency|Mall|Water Slide|Water Park|Porta Potty|Lobbyist|Personal Trainer|Fitness|Yoga|Gym|PR Assistant|Public Relations|Communications Director|Cat Behavior|Bus Driver|Transit Authority|Ride Sharing|Rideshare|Wedding Planner|Background Vocalist|Record Label|Video|Beta Tester|Kiosk|Brand Ambassador|Pool|Grocery Bagger|Bike Shop|Arcade|Barista|Coffee Shop|Concessions|Movie Theater|Laser Tag|Social Media|Amusement Park|Product Tester|Armpit|Deodorant|Mystery Shopper|Survey Taker|Collections Specialist|Resident Assistant|Sign Holder|Lifeguard|Fast Food|Trooper|Roadkill|Space Agency|(Grocery|Food) Delivery|Car Washer|Mobile Mechanic/;

/** True when a job can exist in this era (old-era jobs with a start year, and composers and singers, are fine). */
const eraJobOk = (job) =>
  !isOldEra() || !!job.from || !MODERN_JOB.test(`${job.t}|${job.c || ""}|${job.emp || ""}`) || /Composer|Singer/.test(job.t);

/** University subjects that count as "academic". */
const ACADEMIC = ["Philosophy", "History", "Literature", "Classical Studies", "Mathematics", "Natural Philosophy"];

/**
 * What old-era jobs need: deg (one of these degrees), teach (teacher training or any degree),
 * horse ("ride" or "work" horse), pick (a pickaxe), appr (that apprenticeship). label: how it's shown.
 */
const OLD_REQ = {
  Doctor: { deg: ["Medicine"], label: "Medicine degree" },
  Surgeon: { deg: ["Medicine"], label: "Medicine degree" },
  Lawyer: { deg: ["Law"], label: "Law degree" },
  Priest: { deg: ["Theology"], label: "Theology degree" },
  Clergyman: { deg: ["Theology"], label: "Theology degree" },
  "Civil Engineer": { deg: ["Engineering"], label: "Engineering degree" },
  Scientist: {
    deg: ["Natural Philosophy", "Chemistry"],
    label: "Natural Philosophy or Chemistry degree",
  },
  Surveyor: { deg: ["Mathematics", "Engineering"], label: "Mathematics or Engineering degree" },
  Architect: { deg: ["Architecture"], label: "Architecture degree" },
  Dentist: { deg: ["Dentistry"], label: "Dentistry degree" },
  Pharmacist: { deg: ["Pharmacy", "Chemistry"], label: "Pharmacy or Chemistry degree" },
  "Veterinary Surgeon": { deg: ["Veterinary Medicine"], label: "Veterinary Medicine degree" },
  Chemist: { deg: ["Chemistry"], label: "Chemistry degree" },
  "Agricultural Specialist": { deg: ["Agriculture"], label: "Agriculture degree" },
  Historian: { deg: ["History"], label: "History degree" },
  Professor: { deg: ACADEMIC, label: "Degree in an academic subject" },
  Lecturer: { deg: ACADEMIC, label: "Degree in an academic subject" },
  Tutor: {
    deg: ["Classical Studies", "Literature", "Philosophy", "History", "Mathematics"],
    label: "Classics, Literature, Philosophy, History or Mathematics degree",
  },
  Schoolteacher: { teach: true, label: "Teacher training or a university degree" },
  "Bounty Hunter": { horse: "ride", label: "Must own a riding horse" },
  Farmer: { horse: "work", label: "Must own a workhorse" },
  "Cave Miner": { pick: true, label: "Must own a pickaxe" },
  ...Object.fromEntries(
    ["Blacksmith", "Carpenter", "Tailor", "Cobbler", "Printer", "Midwife", "Baker"].map((job) => [
      job,
      { appr: job, label: `${job} apprenticeship` },
    ]),
  ),
};

/** Full-time jobs of the 1800s: [title, icon, yearly pay (in 1800s dollars), minimum age, social class]. */
const OLD_JOBS = [
  ["Washerwoman", "emoji/1f9fa.png", 100, 10, "poor"],
  ["Chimney Sweep", "emoji/1f9f9.png", 60, 8, "poor"],
  ["Seamstress", "job-emoji/thread.png", 100, 12, "poor"],
  ["Housemaid", "emoji/1f9fc.png", 90, 12, "poor"],
  ["Farm Hand", "job-emoji/cow.png", 160, 10, "poor"],
  ["Shepherd", "2018/emoji/1f411.png", 150, 10, "poor"],
  ["Stable Hand", "2018/emoji/1f434.png", 150, 12, "poor"],
  ["Fisherman", "job-emoji/fish.png", 200, 14, "poor"],
  ["Servant", "job-emoji/broom.png", 120, 12, "poor"],
  ["Dock Worker", "emoji/2693.png", 300, 14, "poor"],
  ["Soldier", "freelife/apple/2694-fe0f.png", 156, 17, "poor"],
  ["Carpenter", "job-emoji/hammer.png", 450, 16, "middle"],
  ["Factory Worker", "emoji/2699-fe0f.png", 250, 10, "poor"],
  ["Lumberjack", "job-emoji/axe.png", 260, 16, "poor"],
  ["Baker", "job-emoji/croissant.png", 350, 16, "middle"],
  ["Tavern Keeper", "emoji/1f37a.png", 400, 18, "middle"],
  ["Coal Miner", "emoji/1f56f-fe0f.png", 300, 12, "poor"],
  ["Tailor", "emoji/2702-fe0f.png", 350, 16, "middle"],
  ["Blacksmith", "emoji/1f528.png", 450, 16, "middle"],
  ["Schoolteacher", "job-emoji/books.png", 300, 18, "middle"],
  ["Constable", "emoji/1f46e.png", 500, 18, "middle"],
  ["Shopkeeper", "emoji/1f3ea.png", 600, 18, "middle"],
  ["Clerk", "emoji/1f4dc.png", 500, 16, "middle"],
  ["Priest", "emoji/26ea.png", 400, 21, "middle"],
  ["Doctor", "emoji/1fa7a.png", 1200, 21, "rich"],
  ["Lawyer", "emoji/2696-fe0f.png", 1500, 21, "rich"],
  ["Merchant", "emoji/1f4b0.png", 2500, 16, "rich"],
  ["Banker", "emoji/1f3e6.png", 3e3, 21, "rich"],
  ["Cobbler", "emoji/1f9f5.png", 300, 16, "middle"],
  ["Printer", "emoji/1f4f0.png", 450, 16, "middle"],
  ["Midwife", "freelife/apple/1f469-200d-2695-fe0f.png", 200, 18, "middle"],
  ["Farmer", "2018/emoji/1f33d.png", 400, 16, "middle"],
  ["Railway Worker", "job-emoji/roadwork.png", 350, 15, "poor"],
  ["Sailor", "job-emoji/boat.png", 180, 13, "poor"],
  ["Bounty Hunter", "hunt/lever.png", 400, 18, "poor"],
  ["Cave Miner", "mining/pick2.png", 350, 14, "poor"],
  ["Surgeon", "emoji/1fa7a.png", 1800, 23, "rich"],
  ["Clergyman", "emoji/26ea.png", 600, 21, "middle"],
  ["Civil Engineer", "job-emoji/roadwork.png", 1500, 21, "rich"],
  ["Scientist", "emoji/1f52c.png", 900, 21, "middle"],
  ["Surveyor", "emoji/1f4d0.png", 700, 20, "middle"],
  ["Architect", "emoji/1f3db-fe0f.png", 1500, 21, "rich"],
  ["Dentist", "job-emoji/tooth.png", 1e3, 21, "middle"],
  ["Pharmacist", "emoji/1f48a.png", 700, 20, "middle"],
  ["Veterinary Surgeon", "2018/emoji/1f434.png", 700, 21, "middle"],
  ["Professor", "emoji/1f393.png", 1500, 25, "rich"],
  ["Lecturer", "emoji/1f4da.png", 900, 22, "middle"],
  ["Chemist", "freelife/apple/2697-fe0f.png", 800, 21, "middle"],
  ["Agricultural Specialist", "2018/emoji/1f33d.png", 600, 20, "middle"],
  ["Historian", "emoji/1f4dc.png", 600, 21, "middle"],
  ["Tutor", "emoji/1f4d6.png", 400, 19, "middle"],
].map(([title, icon, pay, minAge, socialClass]) => ({
  t: title,
  img: icon,
  pay: pay,
  minAge: minAge,
  cls: socialClass,
  c: "Trade",
  emp: "Local Employer",
  edu: (OLD_REQ[title] || {}).label || "None",
  req: OLD_REQ[title] || null,
  old: true,
}));

/** The last year some old jobs still exist. */
const OLD_JOB_TO = {
  "Chimney Sweep": 1935,
  Washerwoman: 1945,
  "Stable Hand": 1950,
  "Bounty Hunter": 1912,
  Servant: 1950,
  Blacksmith: 1955,
  "Cave Miner": 1940,
  Midwife: 1960,
  Shepherd: 1960,
  Tutor: 1950,
};
OLD_JOBS.forEach((job) => {
  if (OLD_JOB_TO[job.t]) job.to = OLD_JOB_TO[job.t];
});

/**
 * Jobs that appear as the 1800s era goes on: [title, emoji code (freelife/apple/), yearly pay,
 * minimum age, social class, first year, last year (none = still around)].
 */
const NEW_JOBS_1900 = [
  ["Telephone Operator", "1f4de", 280, 16, "poor", 1880, 1975],
  ["Typist", "2328-fe0f", 380, 16, "middle", 1885],
  ["Stenographer", "1f4dd", 450, 17, "middle", 1890],
  ["Streetcar Conductor", "1f68c", 420, 18, "poor", 1890, 1955],
  ["Electrician", "26a1", 650, 18, "middle", 1890],
  ["Lineman", "1f50c", 520, 18, "poor", 1890],
  ["Steelworker", "1f3ed", 480, 16, "poor", 1890],
  ["Plumber", "1f6bf", 560, 18, "middle", 1895],
  ["Nurse", "1f469-200d-2695-fe0f", 400, 18, "middle", 1890],
  ["Photographer", "1f4f8", 500, 18, "middle", 1890],
  ["Newspaper Reporter", "1f4f0", 480, 18, "middle", 1890],
  ["Accountant", "1f4c8", 900, 21, "middle", 1895],
  ["Insurance Salesman", "1f4b5", 700, 18, "middle", 1895],
  ["Elevator Operator", "1f6d7", 260, 16, "poor", 1900, 1975],
  ["Milkman", "1f95b", 300, 16, "poor", 1900, 1980],
  ["Iceman", "1f9ca", 280, 16, "poor", 1900, 1950],
  ["Hotel Bellhop", "1f3e8", 240, 15, "poor", 1900],
  ["Auto Mechanic", "1f468-200d-1f527", 550, 17, "middle", 1905],
  ["Chauffeur", "1f697", 480, 18, "middle", 1905, 1960],
  ["Movie Projectionist", "1f3ac", 400, 17, "middle", 1908],
  ["Film Actor", "1f3ad", 900, 18, "middle", 1910],
  ["Soda Jerk", "1f366", 200, 14, "poor", 1910, 1970],
  ["Radio Operator", "1f4fb", 520, 18, "middle", 1912],
  ["Assembly Line Worker", "1f527", 600, 17, "poor", 1913],
  ["Aviator", "2708-fe0f", 1600, 21, "rich", 1915],
  ["Truck Driver", "1f69a", 480, 18, "poor", 1915],
  ["Gas Station Attendant", "26fd", 300, 16, "poor", 1915],
  ["Bus Driver", "1f68c", 460, 18, "poor", 1920],
  ["Construction Foreman", "1f3d7-fe0f", 800, 21, "middle", 1920],
  ["Radio Announcer", "1f4fb", 1e3, 20, "middle", 1922],
  ["Flight Attendant", "2708-fe0f", 650, 20, "middle", 1930],
  ["Airline Pilot", "2708-fe0f", 2200, 23, "rich", 1930],
  ["Television Repairman", "1f4fa", 700, 18, "middle", 1948],
  ["Computer Programmer", "1f4bb", 1600, 21, "rich", 1955],
  ["Rocket Engineer", "1f680", 2600, 23, "rich", 1955],
].map(([title, emoji, pay, minAge, socialClass, fromYear, toYear]) => ({
  t: title,
  img: `freelife/apple/${emoji}.png`,
  pay: pay,
  minAge: minAge,
  cls: socialClass,
  from: fromYear,
  to: toYear,
  c: "Trade",
  emp: "Local Employer",
  edu: "None",
  req: null,
  old: true,
}));

/** Old-era pay rises with prices: the price level now compared to 0.0075 (at least 1). */
const oldWageScale = () => Math.max(1, eraLvl() / 0.0075);

/** An old job's yearly pay now. */
const oldWage = (pay) => eraCash(pay * oldWageScale());

// Every year from 1900 on in the 1800s era, the pay of your jobs rises with prices.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !isOldEra()) return;
  const level = eraLvl();
  const lastLevel = state.eraLvlSeen;
  state.eraLvlSeen = level;
  if (!lastLevel || level <= lastLevel || state.birthYear + state.age < 1900) return;
  for (const job of [state.job, state.partJob]) {
    if (job && job.pay > 0) job.pay = cents((job.pay * level) / lastLevel);
  }
});

/** The old-era full-time jobs that exist this year. */
const oldJobsNow = () => {
  const year = state.birthYear + state.age;
  return [...OLD_JOBS, ...NEW_JOBS_1900].filter((job) => (job.from || 0) <= year && (!job.to || year <= job.to));
};

/** The end of the employer's name for old jobs ("The Smith Estate"). Others get "Shop". */
const OLD_EMP = {
  "Farm Hand": "Estate",
  Shepherd: "Farm",
  "Stable Hand": "Stables",
  Servant: "Household",
  Housemaid: "Household",
  "Factory Worker": "Mill",
  "Coal Miner": "Colliery",
  "Dock Worker": "Shipping Co.",
  Soldier: "Regiment",
  Lumberjack: "Timber Co.",
  Clerk: "& Sons",
  Banker: "Bank",
  Merchant: "Trading Co.",
  Lawyer: "& Partners",
  Printer: "Print Works",
  "Railway Worker": "Railway Company",
  Sailor: "Shipping Line",
  "Bounty Hunter": "Sheriff's Office",
  "Cave Miner": "Mining Co.",
  Doctor: "Infirmary",
  Surgeon: "Infirmary",
  "Civil Engineer": "Engineering Works",
  Architect: "& Associates",
  Professor: "College",
  Lecturer: "College",
  Scientist: "Laboratory",
  Chemist: "Apothecary",
  Pharmacist: "Apothecary",
  Dentist: "Dental Rooms",
  Surveyor: "Survey Office",
  Priest: "Parish",
  Clergyman: "Parish",
  Farmer: "Farm",
  Midwife: "Parish",
};

/** Part-time jobs for kids in the 1800s: [title, icon, yearly pay, minimum age, category, employer name ending, first year]. */
const OLD_PART = [
  ["Newsboy", "emoji/1f4f0.png", 30, 8, "Newspaper", "Gazette", 1833],
  ["Bootblack", "freelife/apple/1f45e.png", 35, 8, "Street Trade", "Shoeshine Stand", 1800],
  ["Errand Runner", "freelife/apple/1f4e6.png", 25, 8, "Shop", "Dry Goods Store", 1800],
  ["Telegraph Messenger", "freelife/apple/1f4e8.png", 45, 12, "Telegraph Office", "Telegraph Office", 1846],
  ["Stable Helper", "2018/emoji/1f434.png", 30, 10, "Livery Stable", "Livery Stable", 1800],
  ["Bobbin Doffer", "freelife/apple/1f9f6.png", 50, 10, "Textile Mill", "Mill", 1814],
  ["Shop Sweeper", "emoji/1f9f9.png", 25, 9, "Shop", "General Store", 1800],
  ["Harvest Helper", "job-emoji/cow.png", 30, 8, "Farm", "Farm", 1800],
  ["Lamplighter", "emoji/1f56f-fe0f.png", 60, 14, "Town", "Gas Works", 1820],
  ["Grocer's Delivery Boy", "emoji/1f9fa.png", 35, 11, "Grocer", "Grocery", 1800],
  ["Iceman's Helper", "freelife/apple/1f9ca.png", 40, 12, "Ice House", "Ice Company", 1820],
  ["Nursemaid", "freelife/apple/1f37c.png", 30, 12, "Household", "Household", 1800],
  ["Laundry Helper", "emoji/1f9fc.png", 25, 10, "Laundry", "Laundry", 1800],
  ["Printer's Devil", "emoji/1f4f0.png", 40, 12, "Print Shop", "Print Works", 1800],
  ["Scullery Maid", "freelife/apple/1f37d-fe0f.png", 30, 11, "Household", "Household", 1800],
  ["Milk Delivery Boy", "freelife/apple/1f95b.png", 30, 10, "Dairy", "Dairy", 1800],
  ["Woodpile Splitter", "freelife/apple/1fab5.png", 25, 10, "Odd Jobs", "Woodyard", 1800],
  ["Rag Picker", "job-emoji/broom.png", 15, 7, "Street Trade", "Rag Shop", 1800],
].map(([title, icon, pay, minAge, category, employerEnding, fromYear]) => ({
  t: title,
  img: icon,
  pay: pay,
  minAge: minAge,
  c: category,
  empSuffix: employerEnding,
  from: fromYear,
  edu: "None",
  old: true,
  part: true,
}));

/** A random employer name for an old job ("The Smith Gazette", "The King's Regiment", ...). */
const oldEmpFor = (job) => {
  if (job.part) return `The ${any(LAST)} ${job.empSuffix}`;
  if (job.t === "Soldier") return `The ${pickR(["Royal", "King's", "Queen's", "1st", "4th", "9th"])} Regiment`;
  return `The ${any(LAST)} ${OLD_EMP[job.t] || "Shop"}`;
};

/** The jobs parents can have in the 1800s, by social class. */
const OLD_CLASS_JOBS = {
  poor: ["Unemployed", ...OLD_JOBS.filter((job) => job.cls === "poor").map((job) => job.t)],
  middle: OLD_JOBS.filter((job) => job.cls === "middle").map((job) => job.t),
  rich: ["Landowner", "Factory Owner", ...OLD_JOBS.filter((job) => job.cls === "rich").map((job) => job.t)],
};

/** Random money for a family of each social class in the 1800s. */
const OLD_CLASS_MONEY = {
  poor: () => eraCash(rint(0, 30)),
  middle: () => eraCash(rint(100, 800)),
  rich: () => eraCash(rint(5e3, 6e4)),
};

/** The "Not invented yet" popup for something that doesn't exist in the 1800s. */
const oldEraNo = (thing) => notice("Not invented yet", `There's no ${thing} in the 1800s.`, null, true);

// =====================================================================================================
// 10. WHAT ACCESSORIES PEOPLE WEAR
// =====================================================================================================

/** In the 1800s, only cowboy hats, scars and eye patches can be worn (null when nothing is left). */
const eraAcc = (acc) => {
  if (!isOldEra() || !acc) return null;
  const cowboyHat = /^cowboy\d+$/.test(acc.headwear || "") ? acc.headwear : null;
  if (!cowboyHat && !acc.scar && !acc.patch) return null;
  return { eyewear: null, headwear: cowboyHat, mask: null, scar: acc.scar || null, patch: acc.patch || null };
};

/** The accessories the player wears now (helmet for land soldiers, crown for royals, ...). */
const wornAcc = () => {
  if (noAccLife()) return eraAcc(state.acc);
  // land soldiers and Army/Marines veterans get battle scars once (Battle Scars mod)
  const landVeteran = () => !!(mods.militaryExpanded && state.veteran && /^(Army|Marines)$/.test(state.veteran.branch));
  if ((landSoldier() || landVeteran()) && mods.battleScars && !state.battleMarked) {
    state.battleMarked = true;
    const marks = battleMarks(state.look);
    if (marks.scar && !state.acc.scar) state.acc.scar = marks.scar;
    if (marks.patch && !state.acc.patch) state.acc.patch = marks.patch;
  }
  // scars and eye patches only show with the All Accessories or Battle Scars mod
  const worn = modFlag("allAccessories") || mods.battleScars ? state.acc : { ...state.acc, scar: null, patch: null };
  if (landSoldier()) return { ...worn, headwear: "helmet-camo" };
  const royal = state.royal;
  if (!royal || royal.abdicated || worn.headwear) return worn;
  return { ...worn, headwear: royCrown(royal.rank, PG()) };
};

/**
 * The accessories someone else wears, or null. Their chances are rolled once and saved on the look
 * (accRoll, hatRoll, scarRoll; accRoll === 1 means "never wears accessories"). No accessories for babies.
 */
function npcAcc(look, stageNum) {
  if (look === state.look) return wornAcc();
  if (noAccLife()) {
    // 1800s: 30% wear a cowboy hat, adults 10% have a scar
    if (!isOldEra() || stageNum < 2 || look.accRoll === 1 || (window.blSettings && !blSettings.npcAcc)) return null;
    if (look.accRoll == null) {
      look.accRoll = Math.random();
      look.hatRoll = Math.random();
    }
    if (look.scarRoll == null) look.scarRoll = Math.random();
    const hat = look.hatRoll < 0.3 ? "cowboy" + (1 + (look.seed % 10)) : null;
    const scar =
      stageNum >= 3 && look.scarRoll < 0.1
        ? ACCESSORIES.scar[Math.floor((look.scarRoll / 0.1) * ACCESSORIES.scar.length)].id
        : null;
    return hat || scar ? { eyewear: null, headwear: hat, mask: null, scar: scar, patch: null } : null;
  }
  if (look.crown) return { eyewear: null, headwear: look.crown, mask: null, scar: null, patch: null };
  if (stageNum < 2) return null;
  if (look.npcAcc) return look.npcAcc;
  if (look.milHat || look.milScar) {
    return {
      eyewear: null,
      headwear: look.milHat ? "helmet-camo" : null,
      mask: null,
      scar: look.milScar || null,
      patch: null,
    };
  }
  if (window.blSettings && !blSettings.npcAcc) return null;
  if (look.accRoll == null) {
    look.accRoll = Math.random();
    look.hatRoll = Math.random();
  }
  // glasses: 18% (40% when old); hats: 16% (10% when old); soldiers in your unit wear helmets and battle marks
  const glasses = look.accRoll < (stageNum === 5 ? 0.4 : 0.18) ? NPC_GLASSES[look.seed % NPC_GLASSES.length] : null;
  const inUnit = landSoldier() && inMyUnit(look);
  let hat = null;
  if (inUnit) hat = "helmet-camo";
  else if (look.hatRoll < (stageNum === 5 ? 0.1 : 0.16)) hat = NPC_HATS[(7 * look.seed) % NPC_HATS.length];
  const marks = inUnit ? battleMarks(look) : {};
  const patch = marks.patch || null;
  if (look.scarRoll == null) look.scarRoll = Math.random();
  // adults: 8% have a scar
  const scar =
    marks.scar ||
    (stageNum >= 3 && look.accRoll !== 1 && look.scarRoll < 0.08
      ? ACCESSORIES.scar[Math.floor((look.scarRoll / 0.08) * ACCESSORIES.scar.length)].id
      : null);
  return glasses || hat || scar || patch ? { eyewear: glasses, headwear: hat, mask: null, scar: scar, patch: patch } : null;
}

// =====================================================================================================
// 11. FACES OF OTHER PEOPLE (NPCFACE)
// =====================================================================================================

/** True with the "2018" look, where faces are plain emoji. */
const is2018 = () => document.querySelector(".phone").classList.contains("y2018");

/** The 2018-style emoji face for a gender and age (baby, child, adult, old). */
const oldFaceSrc = (gender, age) => {
  let code;
  if (age < 4) code = "1f476";
  else if (age < 13) code = gender === "f" ? "1f467" : "1f466";
  else if (age < 60) code = gender === "f" ? "1f469" : "1f468";
  else code = gender === "f" ? "1f475" : "1f474";
  return `2018/emoji/${code}.png`;
};

/** Loaded 2018-style face images, by file. */
const oldFaceImgs = {};

/** Draws a 2018-style emoji face on a canvas (when its image has loaded). */
const drawOldFace = (canvas, gender, age) => {
  const src = oldFaceSrc(gender, age);
  const img = (oldFaceImgs[src] ||= Object.assign(new Image(), { src: src }));
  const draw = () => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 250, 250);
    ctx.drawImage(img, 25, 25, 200, 200);
  };
  if (img.complete) draw();
  else img.addEventListener("load", draw, { once: true });
};

/**
 * A new 250x250 canvas with someone's face (drawn when ready). Faces are cached by everything that
 * changes them. mood: "happy", "angry" or "sad"; className: optional class for the canvas.
 */
function npcFace(look, gender, age, mood = "happy", className = "") {
  const stageNum = stage(age);
  const acc = npcAcc(look, stageNum);
  const extraKey =
    look === state.look
      ? myXHair() + tatKey(look) + (window.FL_JEWEL_KEY ? window.FL_JEWEL_KEY() : "")
      : tatKey(look) + (look.xHair ? packHair(look.xHair) : "");
  const cacheKey = JSON.stringify(look) + gender + stageNum + mood + JSON.stringify(acc) + btShow + extraKey;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  if (className) canvas.className = className;
  if (is2018()) {
    drawOldFace(canvas, gender, age);
    return canvas;
  }
  (npcCache[cacheKey] ||= composeFace(stageNum, mood, look, gender, acc)).then((face) =>
    canvas.getContext("2d").drawImage(face, 0, 0),
  );
  return canvas;
}

// =====================================================================================================
// 12. HAIR AND COLOR MODS, ANIMATED HAIR EFFECTS
// =====================================================================================================

/**
 * The player's look mods: style (hair number or null), xHair (pack style), effect (HAIR_FX id),
 * color / eyeColor / skinColor (null = natural), eyeFx / skinFx (HAIR_FX ids used on eyes and skin).
 */
state.mod = {
  style: null,
  xHair: null,
  effect: "none",
  color: null,
  eyeColor: null,
  skinColor: null,
  eyeFx: "none",
  skinFx: "none",
};

/** The pack hairstyle the player wears now (the modded one, or their own unless a normal style was picked). */
const myXHair = () => packHair(state.mod.xHair || (state.mod.style == null ? state.look.xHair : null));

/** Everything about the player's colors and styles, as text (part of the face cache key). */
const dyeKey = () =>
  [
    state.mod.color,
    state.mod.eyeColor,
    state.mod.skinColor,
    state.look.hairCut,
    state.look.glasses,
    state.look.brow,
    myXHair(),
    tatKey(state.look),
    state.look.faceTat || "",
  ].join(",");

/** Hair effects: [id, name, description]. The custom theme effects ("c:theme:animation") are added below. */
const HAIR_FX = [
  ["none", "Normal", "Your natural hair"],
  ["rainbow", "RGB Rainbow", "Cycles through every color"],
  ["lava", "Lava", "Molten, glowing and bubbling"],
  ["water", "Water", "Rippling ocean waves"],
  ["fade", "Disappearing", "Vanishes and comes back"],
  ["huge", "Overly Large", "Way too much hair"],
  ["tiny", "Tiny", "A miniature hairdo"],
  ["gold", "Solid Gold", "Shiny 24-karat hair"],
  ["neon", "Neon Glow", "Glows in changing neon colors"],
  ["ghost", "Ghost", "Spooky see-through floating hair"],
  ["glitch", "Glitch", "Corrupted and twitchy"],
  ["galaxy", "Galaxy", "A night sky full of stars"],
  ["frozen", "Frozen", "Icy and sparkling"],
  ["bouncy", "Bouncy", "Boings up and down"],
  ["spin", "Helicopter", "Spins around your head"],
  ["bald", "Bald", "No hair at all"],
];

/** Color themes for custom hair effects: [name, [three colors]]. */
const HAIR_THEMES = [
  ["Sunset", ["#ffcf5c", "#ff7e5f", "#c0392b"]],
  ["Ocean", ["#a8edea", "#2193b0", "#0b3d91"]],
  ["Mint", ["#e0fff4", "#3ee6a8", "#0f9d75"]],
  ["Cotton Candy", ["#ffd1f0", "#f78fd6", "#9bd3ff"]],
  ["Toxic", ["#f4ff61", "#7cff00", "#1c8c00"]],
  ["Blood Moon", ["#ff6b6b", "#b3001b", "#3d0008"]],
  ["Chrome", ["#ffffff", "#b8c2cc", "#59636e"]],
  ["Bronze", ["#f3c28b", "#b0703b", "#5c3317"]],
  ["Emerald", ["#a7f3c1", "#10b960", "#05522b"]],
  ["Ruby", ["#ff9aa8", "#e0115f", "#6d0028"]],
  ["Sapphire", ["#a9c7ff", "#1f5bd8", "#0a1f66"]],
  ["Amethyst", ["#e2c6ff", "#9b4dff", "#3d0f73"]],
  ["Pastel", ["#ffe3ec", "#d6f0ff", "#e8ffd6"]],
  ["Cyberpunk", ["#00f0ff", "#ff00c8", "#3a00ff"]],
  ["Aurora", ["#7bffb2", "#43c6ff", "#b56bff"]],
  ["Peach", ["#ffe5c4", "#ffb38a", "#ff8160"]],
  ["Midnight", ["#4a5bd4", "#1a1f5e", "#05061a"]],
  ["Lemonade", ["#fffbd1", "#ffe74c", "#ff9f1c"]],
  ["Bubblegum", ["#ffc8f2", "#ff6ec7", "#c2187a"]],
  ["Forest", ["#c9e79a", "#4d8b31", "#1f3d12"]],
];

/** Animations for custom hair effects (in this order: 0 to 4): [name, description]. */
const HAIR_ANIMS = [
  ["Shimmer", "flowing colors"],
  ["Pulse", "breathing glow"],
  ["Sparkle", "twinkling glitter"],
  ["Wave", "rippling strands"],
  ["Stripes", "moving candy stripes"],
];

/** Draws hair with a custom effect: theme colors with an animation, at `time` seconds. */
function customHairFx(ctx, hair, time, themeIndex, animIndex) {
  const colors = HAIR_THEMES[themeIndex][1];
  // a top-to-bottom gradient through the theme colors and back to the first, moved up by `offset`
  const themeGradient = (paintCtx, offset = 0) => {
    const gradient = paintCtx.createLinearGradient(0, -offset, 0, 250 - offset);
    colors.concat(colors[0]).forEach((color, i, all) => gradient.addColorStop(i / (all.length - 1), color));
    return gradient;
  };
  // Shimmer: the gradient scrolls down
  if (animIndex === 0) {
    ctx.drawImage(
      paintHair(
        hair,
        (paintCtx) => {
          paintCtx.fillStyle = themeGradient(paintCtx, (60 * time) % 250);
          paintCtx.fillRect(0, -250, 250, 750);
        },
        0.2,
      ),
      0,
      0,
    );
    return;
  }
  // Pulse: a glow that grows and shrinks
  if (animIndex === 1) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = 8 + 10 * (Math.sin(3 * time) + 1);
    ctx.drawImage(
      paintHair(
        hair,
        (paintCtx) => {
          paintCtx.fillStyle = themeGradient(paintCtx);
          paintCtx.fillRect(0, 0, 250, 250);
        },
        0.15 + 0.15 * Math.sin(3 * time),
      ),
      0,
      0,
    );
    return;
  }
  // Sparkle: 30 twinkling white dots
  if (animIndex === 2) {
    ctx.drawImage(
      paintHair(
        hair,
        (paintCtx) => {
          paintCtx.fillStyle = themeGradient(paintCtx);
          paintCtx.fillRect(0, 0, 250, 250);
          for (let i = 0; i < 30; i++) {
            const brightness = (Math.sin(4 * time + 1.9 * i) + 1) / 2;
            paintCtx.fillStyle = `rgba(255,255,255,${brightness})`;
            paintCtx.fillRect((61 * i) % 250, (37 * i) % 160, 3, 3);
          }
        },
        0.2,
      ),
      0,
      0,
    );
    return;
  }
  // Wave: 4-pixel rows slide left and right
  if (animIndex === 3) {
    const painted = paintHair(
      hair,
      (paintCtx) => {
        paintCtx.fillStyle = themeGradient(paintCtx);
        paintCtx.fillRect(0, 0, 250, 250);
      },
      0.2,
    );
    for (let y = 0; y < 250; y += 4) ctx.drawImage(painted, 0, y, 250, 4, 4 * Math.sin(4 * time + y / 10), y, 250, 4);
    return;
  }
  // Stripes: slanted stripes in the theme colors, moving sideways
  ctx.drawImage(
    paintHair(
      hair,
      (paintCtx) => {
        const shift = (40 * time) % 40;
        for (let x = -260; x < 520; x += 40) {
          paintCtx.fillStyle = colors[(((x + 260) / 40) % colors.length) | 0];
          paintCtx.beginPath();
          paintCtx.moveTo(x + shift, 0);
          paintCtx.lineTo(x + shift + 20, 0);
          paintCtx.lineTo(x + shift + 20 - 250, 250);
          paintCtx.lineTo(x + shift - 250, 250);
          paintCtx.fill();
        }
      },
      0.2,
    ),
    0,
    0,
  );
}

// one custom effect for every theme and animation, e.g. ["c:0:1", "Sunset Pulse", "Custom: sunset colors, breathing glow"]
HAIR_THEMES.forEach(([themeName], themeIndex) =>
  HAIR_ANIMS.forEach(([animName, animDescription], animIndex) =>
    HAIR_FX.push([`c:${themeIndex}:${animIndex}`, `${themeName} ${animName}`, `Custom: ${themeName.toLowerCase()} colors, ${animDescription}`]),
  ),
);

/** A scratch canvas for painting hair effects. */
const fxTmp = document.createElement("canvas");
fxTmp.width = fxTmp.height = 250;
const fxg = fxTmp.getContext("2d");

/**
 * Paints over the hair (only where the hair is) with `paint(ctx)`, keeping `keep` (0-1) of the
 * original hair showing through. Returns the scratch canvas (draw it before the next call).
 */
const paintHair = (hair, paint, keep = 0.35) => {
  fxg.globalCompositeOperation = "source-over";
  fxg.globalAlpha = 1;
  fxg.clearRect(0, 0, 250, 250);
  fxg.drawImage(hair, 0, 0);
  fxg.globalCompositeOperation = "source-atop";
  fxg.globalAlpha = 1 - keep;
  paint(fxg);
  fxg.globalAlpha = 1;
  fxg.globalCompositeOperation = "source-over";
  return fxTmp;
};

/** A top-to-bottom gradient from [position, color] stops. */
const vGrad = (stops, top = 0, bottom = 250) => {
  const gradient = fxg.createLinearGradient(0, top, 0, bottom);
  stops.forEach(([position, color]) => gradient.addColorStop(position, color));
  return gradient;
};

/** Draws hair (or skin/eyes) with an effect from HAIR_FX, at `ms` milliseconds. */
function drawHairFx(ctx, hair, ms, effect) {
  const time = ms / 1e3;
  ctx.save();
  switch (effect) {
    case "bald":
      break;
    case "rainbow":
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            const gradient = paintCtx.createLinearGradient(0, 0, 250, 250);
            for (let i = 0; i <= 6; i++) gradient.addColorStop(i / 6, `hsl(${(120 * time + 60 * i) % 360},100%,55%)`);
            paintCtx.fillStyle = gradient;
            paintCtx.fillRect(0, 0, 250, 250);
          },
          0.15,
        ),
        0,
        0,
      );
      break;
    case "lava":
      ctx.shadowColor = `rgba(255,${90 + 60 * Math.sin(6 * time)},0,.9)`;
      ctx.shadowBlur = 14 + 6 * Math.sin(4 * time);
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            const flow = (40 * time) % 60;
            paintCtx.fillStyle = vGrad(
              [
                [0, "#ffe066"],
                [0.35, "#ff7b00"],
                [0.7, "#d81e00"],
                [1, "#5a0a00"],
              ],
              -flow,
              250 - flow,
            );
            paintCtx.fillRect(0, 0, 250, 250);
          },
          0.1,
        ),
        0,
        0,
      );
      break;
    case "water": {
      const painted = paintHair(
        hair,
        (paintCtx) => {
          const flow = (30 * time) % 80;
          paintCtx.fillStyle = vGrad(
            [
              [0, "#bff6ff"],
              [0.4, "#29b6f6"],
              [0.8, "#0b5fa5"],
              [1, "#063a6b"],
            ],
            -flow,
            250 - flow,
          );
          paintCtx.fillRect(0, 0, 250, 250);
        },
        0.15,
      );
      // rows ripple left and right
      for (let y = 0; y < 250; y += 4) ctx.drawImage(painted, 0, y, 250, 4, 3 * Math.sin(3 * time + y / 14), y, 250, 4);
      break;
    }
    case "fade":
      ctx.globalAlpha = (Math.sin(2 * time) + 1) / 2;
      ctx.drawImage(hair, 0, 0);
      break;
    case "huge": {
      const scale = 1.5 + 0.04 * Math.sin(2 * time);
      ctx.translate(125, 155);
      ctx.scale(scale, scale);
      ctx.drawImage(hair, -125, -155);
      break;
    }
    case "tiny":
      ctx.translate(125, 95);
      ctx.scale(0.55, 0.55);
      ctx.drawImage(hair, -125, -95);
      break;
    case "gold":
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            paintCtx.fillStyle = vGrad([
              [0, "#fff3b0"],
              [0.4, "#f5c518"],
              [1, "#9c6b00"],
            ]);
            paintCtx.fillRect(0, 0, 250, 250);
            // a shine sweeping across
            const shineX = ((160 * time) % 450) - 100;
            const shine = paintCtx.createLinearGradient(shineX, 0, shineX + 60, 60);
            shine.addColorStop(0, "rgba(255,255,255,0)");
            shine.addColorStop(0.5, "rgba(255,255,255,.95)");
            shine.addColorStop(1, "rgba(255,255,255,0)");
            paintCtx.fillStyle = shine;
            paintCtx.fillRect(0, 0, 250, 250);
          },
          0.1,
        ),
        0,
        0,
      );
      break;
    case "neon": {
      const color = `hsl(${(90 * time) % 360},100%,60%)`;
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            paintCtx.fillStyle = color;
            paintCtx.fillRect(0, 0, 250, 250);
          },
          0.2,
        ),
        0,
        0,
      );
      break;
    }
    case "ghost":
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(3 * time);
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            paintCtx.fillStyle = "#e8f4ff";
            paintCtx.fillRect(0, 0, 250, 250);
          },
          0.3,
        ),
        0,
        6 * Math.sin(2 * time) - 8,
      );
      break;
    case "glitch": {
      // every so often (1 frame in 7 of a 12-per-second beat) the rows jump and split into red and cyan
      const glitching = Math.floor(12 * time) % 7 === 0;
      for (let y = 0; y < 250; y += 10) {
        ctx.drawImage(hair, 0, y, 250, 10, glitching ? 18 * (Math.random() - 0.5) : 0, y, 250, 10);
      }
      if (glitching) {
        ctx.globalAlpha = 0.5;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(
          paintHair(
            hair,
            (paintCtx) => {
              paintCtx.fillStyle = "#ff0040";
              paintCtx.fillRect(0, 0, 250, 250);
            },
            0,
          ),
          -4,
          0,
        );
        ctx.drawImage(
          paintHair(
            hair,
            (paintCtx) => {
              paintCtx.fillStyle = "#00e5ff";
              paintCtx.fillRect(0, 0, 250, 250);
            },
            0,
          ),
          4,
          0,
        );
      }
      break;
    }
    case "galaxy":
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            paintCtx.fillStyle = vGrad([
              [0, "#2b0a5c"],
              [0.5, "#4a148c"],
              [1, "#0d0221"],
            ]);
            paintCtx.fillRect(0, 0, 250, 250);
            for (let i = 0; i < 40; i++) {
              const brightness = (Math.sin(3 * time + 1.7 * i) + 1) / 2;
              paintCtx.fillStyle = `rgba(255,255,255,${brightness})`;
              paintCtx.fillRect((53 * i) % 250, (97 * i) % 160, 2.5, 2.5);
            }
          },
          0.05,
        ),
        0,
        0,
      );
      break;
    case "frozen":
      ctx.drawImage(
        paintHair(
          hair,
          (paintCtx) => {
            paintCtx.fillStyle = vGrad([
              [0, "#ffffff"],
              [0.5, "#b3e5fc"],
              [1, "#4fc3f7"],
            ]);
            paintCtx.fillRect(0, 0, 250, 250);
            for (let i = 0; i < 18; i++) {
              const brightness = (Math.sin(5 * time + 2.3 * i) + 1) / 2;
              paintCtx.fillStyle = `rgba(255,255,255,${brightness})`;
              paintCtx.fillRect((71 * i) % 250, (41 * i) % 150, 3, 3);
            }
          },
          0.2,
        ),
        0,
        0,
      );
      break;
    case "bouncy":
      ctx.drawImage(hair, 0, 22 * -Math.abs(Math.sin(4 * time)));
      break;
    case "spin":
      ctx.translate(125, 110);
      ctx.rotate(4 * time);
      ctx.drawImage(hair, -125, -110);
      break;
    default:
      if (effect.startsWith("c:")) {
        const [, themeIndex, animIndex] = effect.split(":").map(Number);
        customHairFx(ctx, hair, time, themeIndex, animIndex);
      } else {
        ctx.drawImage(hair, 0, 0);
      }
  }
  ctx.restore();
}

/** The player's face as separate parts (when modded), and the animation frame request. */
let modParts = null;
let modLoop = 0;

/** Draws the modded player's face on every avatar canvas, effects at `time` ms. */
function drawModded(time) {
  if (!modParts) return;
  document.querySelectorAll("canvas.avatar").forEach((canvas) => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 250, 250);
    ctx.save();
    // with huge hair the whole face is shrunk so the hair fits
    if (state.mod.effect === "huge") {
      ctx.translate(125, 250);
      ctx.scale(0.72, 0.72);
      ctx.translate(-125, -250);
    }
    const drawParts = (target) => {
      for (const part of modParts) {
        let effect = "none";
        if (part.type === "hair") effect = state.mod.effect;
        else if (part.type === "skin") effect = state.mod.skinFx;
        else if (part.type === "iris") effect = state.mod.eyeFx;
        if (effect === "none") target.drawImage(part.c, 0, 0);
        else drawHairFx(target, part.c, time, effect);
      }
    };
    if (btShow && state.look.twin) drawTwin(ctx, drawParts);
    else drawParts(ctx);
    ctx.restore();
  });
}

/** Draws the modded face once, or keeps redrawing it (about 30 times a second) when an effect moves. */
function startModLoop() {
  cancelAnimationFrame(modLoop);
  const noEffects =
    (state.mod.effect === "none" || state.mod.effect === "bald") && state.mod.eyeFx === "none" && state.mod.skinFx === "none";
  if (noEffects) return drawModded(performance.now());
  let lastDraw = 0;
  const tick = (now) => {
    if (now - lastDraw > 33) {
      lastDraw = now;
      drawModded(now);
    }
    modLoop = requestAnimationFrame(tick);
  };
  modLoop = requestAnimationFrame(tick);
}

/** The hair numbers available for a stage (player's gender). */
const hairList = (stageNum) => (PG() === "f" ? FACE_LAYERS_F : FACE_LAYERS)[stageNum]["hair-base"];

/** The modded hair number for a stage, or null when the player didn't pick a style. */
const moddedHairNum = (stageNum) =>
  state.mod.style == null ? null : hairList(stageNum)[state.mod.style % hairList(stageNum).length];

// =====================================================================================================
// 13. THE PLAYER'S AVATAR (RENDERAVATAR)
// =====================================================================================================

/** The cache key of the face being shown (so a slow older face doesn't replace a newer one). */
let faceKey = "";

/** Draws the player's face on every avatar canvas (mood from Happiness) and the life stage under the name. */
function renderAvatar() {
  const happiness = state.stats.Happiness;
  const stageNum = stage(state.age);
  const mood = happiness < 25 ? "sad" : happiness < 40 ? "angry" : "happy";
  const modded =
    state.mod.style != null || state.mod.effect !== "none" || state.mod.eyeFx !== "none" || state.mod.skinFx !== "none";
  const moddedHair = moddedHairNum(stageNum);
  if (is2018()) {
    faceKey = "2018";
    cancelAnimationFrame(modLoop);
    modParts = null;
    document.querySelectorAll("canvas.avatar").forEach((canvas) => drawOldFace(canvas, PG(), state.age));
    document.getElementById("pjob").textContent = stageName(state.age);
    return;
  }
  const acc = wornAcc();
  // illness marks
  if ((state.ills || []).some((ill) => ill.name === "Chickenpox")) state.look.pox = 1;
  else delete state.look.pox;
  if ((state.ills || []).some((ill) => ill.name === "Pink Eye")) state.look.pinkEye = 1;
  else delete state.look.pinkEye;
  const key = (faceKey =
    (state.look.pox ? "pox" : "") +
    (state.look.pinkEye ? "pink" : "") +
    stageNum +
    mood +
    state.look.beard +
    JSON.stringify(acc) +
    dyeKey() +
    (window.FL_JEWEL_KEY ? window.FL_JEWEL_KEY() : "") +
    (modded ? `|mod${moddedHair}` : "") +
    (btShow ? `|${state.look.eye2 || ""}${state.look.fur ? "f" : ""}${state.look.twin ? "t" : ""}` : ""));
  if (modded) {
    // modded faces are kept in parts so the effects can animate them
    (faceCache[key] ||= composeFace(stageNum, mood, state.look, PG(), acc, {
      split: true,
      hair: moddedHair,
      xHair: myXHair(),
    })).then((parts) => {
      if (faceKey === key) {
        modParts = parts;
        startModLoop();
      }
    });
  } else {
    cancelAnimationFrame(modLoop);
    modParts = null;
    (faceCache[key] ||= composeFace(stageNum, mood, state.look, PG(), acc, { xHair: myXHair() })).then((face) => {
      if (faceKey !== key) return;
      document.querySelectorAll("canvas.avatar").forEach((canvas) => {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, 250, 250);
        ctx.drawImage(face, 0, 0);
      });
    });
  }
  document.getElementById("pjob").textContent = stageName(state.age);
}

// At 18, men grow facial hair: the one they asked for, or a 60% chance of a random one.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.age !== 18 || PG() !== "m" || state.look.beard) return;
  if (state.look.wantBeard != null) {
    if (!state.look.wantBeard) return;
    state.look.beard = state.look.wantBeard;
  } else {
    if (Math.random() >= 0.6) return;
    state.look.beard = 1 + Math.floor(13 * Math.random());
  }
  log.lastElementChild.insertAdjacentHTML("beforeend", "<p>I started growing facial hair.</p>");
  renderAvatar();
});

// =====================================================================================================
// 14. THE NEW LIFE IS BORN
// =====================================================================================================

/** The renderStats from 01-setup-and-stats.js, before it was replaced below. */
const _renderStats = renderStats;
const prayBtn = document.getElementById("pray");

// renderStats now also updates the era look, the avatar, the money on the profile card,
// and shows the Pray button when any stat is under 13
renderStats = function () {
  _renderStats();
  eraTheme();
  renderAvatar();
  const bankAmount = document.querySelector("#sProfile .money .amt");
  if (bankAmount) bankAmount.textContent = usd(state.money);
  const cashAmount = document.querySelectorAll("#sProfile .money .amt")[1];
  if (cashAmount) cashAmount.textContent = usd(state.cash || 0);
  prayBtn.classList.toggle("hide", !Object.values(state.stats).some((value) => value < 13));
};

// a newborn: age 0, no money, starting stats (or the picked ones)
state.age = 0;
state.money = 0;
state.cash = 0;
state.stats = { Happiness: 90, Health: 100, Smarts: 40, Looks: 70 };
if (PICK && PICK.money) state.money = PICK.money;
if (PICK && PICK.stats) {
  for (const stat in state.stats) {
    if (PICK.stats[stat] != null) state.stats[stat] = Math.max(0, Math.min(100, +PICK.stats[stat]));
  }
}
if (PICK && PICK.attrs) state.attrs = { ...PICK.attrs };
if (PICK && PICK.mind) {
  state.mind = {
    mh: Math.max(0, Math.min(100, +PICK.mind.mh)),
    ins: Math.max(0, Math.min(100, +PICK.mind.ins)),
    low: 0,
    happy: 0,
  };
}
if (PICK && PICK.sexuality) state.sexuality = PICK.sexuality;
state.era = PICK && PICK.era === "1800s" ? "1800s" : null;
// birth year: the picked one if it fits the era, else random (1800-1880, or 1990-2026)
if (isOldEra()) {
  state.birthYear = PICK.birthYear >= 1800 && PICK.birthYear <= 1899 ? PICK.birthYear : 1800 + Math.floor(81 * Math.random());
} else {
  state.birthYear =
    PICK && PICK.birthYear >= 1980 && PICK.birthYear <= 2026 ? PICK.birthYear : 1990 + Math.floor(37 * Math.random());
}

/** 2 to 4 random news headlines of a year (from world-events.js), as log lines. */
const newsFor = (year) =>
  [...(window.WORLD_EVENTS?.[year] || [])]
    .sort(() => Math.random() - 0.5)
    .slice(0, 2 + Math.floor(3 * Math.random()))
    .map((headline) => `<p class="news">${headline}</p>`)
    .join("");

/** Every country code. */
const codes = Object.keys(window.COUNTRIES);

/** A country to be born in, chosen in the settings (read once, then removed unless the picker is open). */
const spawnUS = (() => {
  try {
    const country = localStorage.getItem("bitlifepp-spawn");
    if (!PICKING) localStorage.removeItem("bitlifepp-spawn");
    return country;
  } catch {
    return null;
  }
})();

// the country: picked, or from the settings, or random
if (PICK && PICK.country && COUNTRIES[PICK.country]) state.country = PICK.country;
else if (spawnUS && COUNTRIES[spawnUS]) state.country = spawnUS;
else state.country = codes[Math.floor(Math.random() * codes.length)];
if (PICK && PICK.city && PICK.country === state.country) state.city = PICK.city;
state.species = PICK && PICK.species && PICK.species !== "human" ? PICK.species : "human";
state.nkHeir = !!(state.country === "kp" && PICK && PICK.nkRuling);

const [countryName, capital] = COUNTRIES[state.country];
const city = state.city || capital;
document.querySelector(".phone > .profile .pflag").src = `flags/${state.country}.png`;
document.querySelector(".phone > .profile .pflag").alt = countryName;
log.innerHTML = `<div class="year"><h3>Age: 0 years<span class="yr"> (${state.birthYear})</span></h3><p>I was born a ${PG() === "f" ? "female" : "male"} in ${city === countryName ? city : `${city}, ${countryName}`}.</p><p>My birthday is May 3, ${state.birthYear}.</p>${newsFor(state.birthYear)}</div>`;

/** Birth traits picked on the start screen or in the settings (a list of ids), or null for random ones. */
const customGenes =
  PICK && Array.isArray(PICK.genes) && (PICK.genes.length || PICK.genesNone)
    ? PICK.genes
    : (() => {
        try {
          const saved = localStorage.getItem("bitlifepp-genes");
          if (!PICKING) localStorage.removeItem("bitlifepp-genes");
          return saved ? JSON.parse(saved) : null;
        } catch {
          return null;
        }
      })();

// birth traits: the chosen ones (shown right away), or rolled (each its own chance; a tenth for fOnly traits)
if (Array.isArray(customGenes)) btShow = true;
state.customGenes = Array.isArray(customGenes);
state.genes = Array.isArray(customGenes)
  ? customGenes.filter((geneId) => BT[geneId])
  : BIRTH_TRAITS.filter((trait) => Math.random() < trait.base * (trait.fOnly ? 0.1 : 1)).map((trait) => trait.id);
geneLook(state.look, state.genes);
if (btShow) revealGenes(true);

// a picked talent: its stat bonuses and a line in the first year (before the news)
if (PICK && PICK.talent && TALENTS[PICK.talent]) {
  const talent = TALENTS[PICK.talent];
  state.talent = PICK.talent;
  for (const [stat, change] of Object.entries(talent.fx)) {
    state.stats[stat] = Math.max(0, Math.min(100, state.stats[stat] + change));
  }
  const firstYear = log.firstElementChild;
  const firstNews = firstYear.querySelector(".news");
  (firstNews || firstYear).insertAdjacentHTML(
    firstNews ? "beforebegin" : "beforeend",
    `<p>I was born with a special talent for ${talent.name.toLowerCase()}.</p>`,
  );
}

// every year: the news, and a fresh face
document
  .getElementById("ageBtn")
  .addEventListener("click", () => log.lastElementChild.insertAdjacentHTML("beforeend", newsFor(state.birthYear + state.age)));
document.getElementById("ageBtn").addEventListener("click", renderAvatar);

// =====================================================================================================
// 15. SHARED ICONS AND THE JOB LISTS
// =====================================================================================================

/** Close (X) icon for screen headers. */
const X_ICON =
  '<svg viewBox="0 0 16 16"><path d="M2 2l12 12M14 2L2 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';

/** Back arrow icon for screen headers. */
const BACK_ICON =
  '<svg viewBox="0 0 16 16"><path d="M11 2L5 8l6 6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** The ">" at the end of a menu row. */
const CHEV =
  '<div class="chev"><svg viewBox="0 0 16 24"><path d="M3 3l10 9-10 9" stroke="#3d4a5c" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';

/** The "..." at the end of a menu row. */
const DOTS = '<div class="dots"><i></i><i></i><i></i></div>';

/** The Occupation menu: [icon, title, subtitle, row end (CHEV or DOTS), list id, extra]. */
const OCC = [
  ["occ/education.png", "Education", "Go back to school", CHEV, "education"],
  ["occ/freelance.png", "Freelance Gigs", "Make some quick money", CHEV],
  ["occ/recruiter.png", "Job Recruiter", "Visit the job recruiter", DOTS, "recruiter"],
  ["occ/jobs.png", "Jobs", "Browse full-time job listings", CHEV, "fulltime"],
  ["occ/military.png", "Military", "Join the military", CHEV, "military"],
  ["occ/parttime.png", "Part-Time Jobs", "Browse hourly job listings", CHEV, "parttime"],
  ["occ/restaurants.png", "Restaurant Jobs", "Work at a real restaurant chain", CHEV, "restaurants"],
  ["occ/employers.png", "Big Employers", "Amazon, Walmart, DoorDash & Uber Eats", CHEV, "employers"],
  ["occ/special.png", "Special Careers", "Find a special career", CHEV, "special", "special"],
  ["occ/painting.png", "Painting", "Paint, exhibit and sell your art", CHEV, "painting"],
];
OCC[1][4] = "freelance";

// Freelance gigs added to JOB_DATA.freelance (unless one with that title exists):
// [title, hourly pay, icon name, minimum age, extra gig settings { hard, adult, young, bg }]
[
  ["Car Washer", 12, "car-blue", 12],
  ["Snow Shoveler", 11, "broom", 12],
  ["House Cleaner", 15, "broom", 14],
  ["Window Washer", 14, "sweat-drops", 14],
  ["Grocery Delivery", 14, "shopping-bags", 16],
  ["Food Delivery Driver", 16, "cheeseburger", 16],
  ["Rideshare Driver", 18, "taxi", 18],
  ["Mover", 18, "box", 16],
  ["House Painter", 20, "roadwork", 16],
  ["Gardener", 13, "sunflower", 12],
  ["Pool Cleaner", 15, "man-swimming", 14],
  ["Lifeguard", 15, "shield", 16],
  ["Personal Trainer", 30, "man-lifting-weights", 18, { hard: 0.7 }],
  ["Yoga Instructor", 25, "woman-lotus", 18],
  ["Music Teacher", 22, "violin", 16, { bg: true }],
  ["Street Performer", 9, "busker", 12],
  ["Photographer", 28, "camera", 16, { hard: 0.75 }],
  ["Videographer", 30, "movie-camera", 18, { hard: 0.65 }],
  ["Graphic Designer", 32, "palette", 16, { hard: 0.65, adult: 20, young: 0.4 }],
  ["Web Developer", 40, "laptop", 16, { hard: 0.55, adult: 22, young: 0.3 }],
  ["Beta Tester", 14, "video-game", 13],
  ["Video Editor", 27, "film-frames", 16, { hard: 0.7 }],
  ["Social Media Manager", 22, "man-blogger", 16],
  ["Copywriter", 24, "newspaper", 16, { hard: 0.75 }],
  ["Translator", 26, "earth", 16, { hard: 0.6 }],
  ["Voice Over Artist", 30, "mic-studio", 16, { hard: 0.6 }],
  ["Party DJ", 35, "headphones", 18, { hard: 0.6, adult: 21, young: 0.4 }],
  ["Event Server", 14, "dinner-plate", 16],
  ["Event Bartender", 18, "cocktail-bar", 18],
  ["Party Clown", 20, "juggler", 16, { bg: true }],
  ["Magician", 25, "golden-wand", 14, { hard: 0.7, bg: true }],
  ["Face Painter", 15, "circus-tent", 13, { bg: true }],
  ["Hair Stylist", 22, "man-haircut", 16],
  ["Nail Technician", 20, "manicure", 16],
  ["Massage Therapist", 30, "man-massage", 18, { hard: 0.6 }],
  ["Makeup Artist", 24, "lipstick", 16, { hard: 0.75 }],
  ["Tailor", 18, "thread", 14],
  ["Courier", 13, "mailbox", 14],
  ["Plumber's Helper", 18, "wrench", 16],
  ["Electrician's Helper", 20, "electric-plug", 18],
  ["Mobile Mechanic", 26, "mechanic", 18, { hard: 0.6, adult: 21, young: 0.3 }],
  ["Computer Repair", 24, "computer", 14, { hard: 0.75 }],
  ["House Sitter", 11, "house-garden", 14, { bg: true }],
  ["Plant Sitter", 9, "seedling", 12],
  ["Errand Runner", 11, "luggage", 13],
  ["Tour Guide", 18, "earth", 18],
  ["Fishing Guide", 22, "fishing-pole", 18],
  ["Home Baker", 16, "croissant", 14],
  ["Cake Decorator", 18, "doughnut", 14],
  ["Personal Chef", 30, "man-cook", 18, { hard: 0.6, adult: 21, young: 0.4 }],
  ["Mystery Shopper", 15, "magnifier", 18],
  ["Survey Taker", 8, "chart-bar", 13],
  ["Horse Groomer", 15, "jockey", 14],
  ["Dog Groomer", 16, "poodle", 16],
].forEach(([title, pay, icon, minAge, settings = {}]) => {
  if (JOB_DATA.freelance.some((job) => job.t === title)) return;
  JOB_DATA.freelance.push({
    t: title,
    e: "1f4bc",
    c: "Freelance",
    pay: pay,
    edu: "None",
    s: icon,
    hourlyGig: true,
    gig: { min: minAge, ...settings },
  });
});
JOB_DATA.freelance.sort((jobA, jobB) => jobB.pay - jobA.pay); // best paid first

/** The job list screens: title and sections of jobs. */
const LISTS = {
  fulltime: { title: "JOBS", secs: [{ items: JOB_DATA.fulltime }] },
  parttime: { title: "PART-TIME JOBS", secs: [{ items: JOB_DATA.parttime }] },
  freelance: { title: "FREELANCE GIGS", secs: [{ items: JOB_DATA.freelance }] },
  special: { title: "SPECIAL CAREERS", secs: [{ items: JOB_DATA.special }] },
  military: { title: "MILITARY", secs: JOB_DATA.military },
  old: { title: "1800s JOBS", secs: [{ items: OLD_JOBS }] },
};

/** An hourly wage in this country, with its money symbol (cents only when there are any). */
const hrLabel = (hourly) => {
  const local = wageHr(hourly);
  return cur() + (local % 1 ? local.toFixed(2) : local.toLocaleString("en-US"));
};

/** How a job's pay is shown in a list ("$40,000", "$12.50/hr", "$300 a year", ...). */
const payLabel = (job, listId) => {
  if (job.old) return `${usd(oldWage(job.pay))} a year`;
  if (job.hourly) return `${hrLabel(job.pay)}/hr`;
  if (listId === "parttime") return hrLabel(job.pay) + "/hour";
  if (listId === "freelance") return hrLabel(job.pay) + "+/hour";
  return usd(wage(job.pay));
};

/** First words of made-up company names. */
const NAMES = [
  "Aristotle",
  "Pinnacle",
  "Summit",
  "Blue Reef",
  "Iron Anvil",
  "Lumen",
  "Northstar",
  "Evergreen",
  "Silverline",
  "Redwood",
  "Crescent",
  "Harbor",
  "Keystone",
  "Orion",
  "Liberty",
];

/** The employer of a job. Made-up names are always the same for the same job title. */
const employerFor = (job) => {
  if (job.old) return oldEmpFor(job);
  if (job.emp) return job.emp;
  if (job.c === "Private") return "Private Client";
  const letterSum = [...job.t].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return `${NAMES[letterSum % NAMES.length]} ${job.c === "Corporate" ? "Holdings" : job.c}`;
};

/** The full-screen menu and its list. */
const screen = document.getElementById("screen");
const sList = document.getElementById("sList");

// =====================================================================================================
// 16. MONEY FORMAT AND THE PROFILE CARD
// =====================================================================================================

/** An amount of money with the local symbol (converted by the Local Currency pack), cents only when there are any. */
const usd = (amount) => {
  const rate = fxRate();
  if (rate !== 1) amount = Math.round((Number(amount) || 0) * rate * 100) / 100;
  return (
    cur() +
    (amount % 1
      ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : amount.toLocaleString("en-US"))
  );
};

/** Copies the main profile card (name, face, money) to the top of the menu screens. */
function syncProfile() {
  const profile = document.querySelector(".phone > .profile").cloneNode(true);
  profile.querySelector("#money").textContent = usd(Math.round(bankTotal()));
  const cashEl = profile.querySelector("#cash");
  if (cashEl) cashEl.textContent = usd(state.cash || 0);
  profile.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  const avatar = profile.querySelector("canvas.avatar");
  if (avatar) avatar.getContext("2d").drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0);
  sProfile.replaceChildren(profile);
}
