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
      origin = FL_I18N.L("AVATAR_AND_I_INHERITED_IT_FROM", { PARENTS: parents, VALUE: odds != null ? ` (a ${odds}% chance)` : "" });
    } else if (odds != null) {
      origin = FL_I18N.L("AVATAR_AND_NOBODY_IN_MY_FAMILY_HAD", { ODDS: odds });
    }
    const sentence = (atBirth ? trait.born : L("AVATAR_AND_A_DNA_TEST_SHOWED", { BORN: trait.born })) + origin;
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
  say(L("AVATAR_AND_I_TURNED_16_AND_FINALLY", { VALUE: later.tats || later.faceTat ? L("AVATAR_AND_TATTOOS_AND_ALL") : "" }));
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
  if (age < 3) return FL_I18N.L("KID_EVENTS_BABY");
  if (age < 13) return FL_I18N.L("AVATAR_AND_CHILD");
  if (age < 18) return FL_I18N.L("AVATAR_AND_TEEN");
  if (age < 60) return FL_I18N.L("AVATAR_AND_ADULT");
  return FL_I18N.L("FAMILY_EVENTS_RETIRED");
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
  ...[1, 2, 3, 4, 5].map((n) => [`hhc${n}`, L("AVATAR_AND_HIP_HOP_HAIR", { N: n })]),
  ...[1, 2, 3].map((n) => [`long${n}`, L("AVATAR_AND_LONG_HAIR", { N: n })]),
  ...[1, 2, 3, 4, 5].map((n) => [`short${n}`, L("AVATAR_AND_SHORT_HAIR", { N: n })]),
  ["buzz", L("AVATAR_AND_BUZZ_CUT")],
  ...Array.from({ length: 48 }, (unused, i) => [`tx${String(i + 1).padStart(2, "0")}`, L("AVATAR_AND_TEXTURED_HAIR", { VALUE: i + 1 }), true]),
  ["dread-green", L("AVATAR_AND_GREEN_DREADS"), true],
  ["dread-blonde", L("AVATAR_AND_BLONDE_BLACK_DREADS"), true],
  ["dread-red", L("AVATAR_AND_RED_DREADS"), true],
  ["dread-black", L("AVATAR_AND_BLACK_DREADS"), true],
  ["emo-pink1", L("AVATAR_AND_PINK_BLACK_EMO"), true],
  ["emo-pink2", L("AVATAR_AND_PINK_BLACK_EMO_2"), true],
  ["rainbow-long", L("AVATAR_AND_RAINBOW_HAIR"), true],
  ["braids-bw", L("AVATAR_AND_BOX_BRAIDS"), true],
  ...Array.from({ length: 10 }, (unused, i) => [`west${i + 1}`, L("AVATAR_AND_SHAGGY_HAIR", { VALUE: i + 1 })]),
  ["nh01", L("AVATAR_AND_WAVE_CAP"), true],
  ["nh02", L("AVATAR_AND_CURLY_TOP"), true],
  ["nh03", L("AVATAR_AND_SPIKY_FLUFF"), true],
  ["nh04", L("AVATAR_AND_SLICK_SIDE_PART"), true],
  ["nh05", L("AVATAR_AND_CORNROW_FAN"), true],
  ["nh06", L("AVATAR_AND_TIGHT_CURLS"), true],
  ["nh07", L("AVATAR_AND_LOW_WAVES"), true],
  ["nh08", L("AVATAR_AND_LOOSE_CURLS"), true],
  ["nh09", L("AVATAR_AND_TEXTURED_QUIFF"), true],
  ["nh10", L("AVATAR_AND_WAVES_PART"), true],
  ["nh11", L("AVATAR_AND_SHORT_TWISTS"), true],
  ["nh12", L("AVATAR_AND_BLOND_CURLS"), true],
  ["nh13", L("AVATAR_AND_BOX_BRAIDS_PART"), true],
  ["nh14", L("AVATAR_AND_HIGH_PONYTAIL"), true],
  ["nh15", L("AVATAR_AND_CURLY_AFRO"), true],
  ["nh16", L("AVATAR_AND_BLONDE_BOB"), true],
  ["nh17", L("AVATAR_AND_LONG_WAVES"), true],
  ["nh18", L("AVATAR_AND_MESSY_BUN"), true],
  ["nh19", L("AVATAR_AND_CORNROW_CAP"), true],
  ["nh20", L("AVATAR_AND_LONG_TWISTS"), true],
  ["nh21", L("AVATAR_AND_CURLY_SPACE_BUNS"), true],
  ["nh22", L("AVATAR_AND_LONG_STRAIGHT_BLONDE"), true],
  ["nh23", L("AVATAR_AND_SHORT_BLACK_SPIKES"), true],
  ["nh24", L("AVATAR_AND_LAYERED_BROWN"), true],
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
    name: L("AVATAR_AND_COMPTON_VARRIO_LOCOS_38ST"),
    fh: [
      ["cvlocos", L("AVATAR_AND_CV_LOCOS")],
      ["els13", L("AVATAR_AND_ELS_13")],
      ["locos", FL_I18N.L("AVATAR_AND_LOCOS")],
      ["oldenglish", L("AVATAR_AND_OLD_ENGLISH")],
    ],
    cl: [["38st", L("AVATAR_AND_38TH_ST")]],
    cr: [["streetgang", L("AVATAR_AND_STREET_GANG")]],
  },
  {
    mod: "pardinosTats",
    name: L("AVATAR_AND_BARRIO_LOS_PARDINOS_13"),
    fh: [
      ["blptrece", L("AVATAR_AND_BLP_TRECE")],
      ["barriopardinos", L("AVATAR_AND_BARRIO_PARDINOS_X3")],
      ["gotbarriop", L("AVATAR_AND_GOT_BARRIO_P")],
    ],
    cl: [["blsp", FL_I18N.L("AVATAR_AND_BLSP")]],
    cr: [["cblsp", L("AVATAR_AND_C_BLSP")]],
  },
  {
    mod: "bloodelTats",
    name: L("AVATAR_AND_BLOODEL_STREET_PIRU"),
    fh: [
      ["bloodelstreet", L("AVATAR_AND_BLOODEL_STREET_PIRU")],
      ["killagangstaz", L("AVATAR_AND_EVERYBODY_KILLA_GANGSTAZ")],
      ["wblst", L("AVATAR_AND_WBLST_PIRU")],
      ["spybp", L("AVATAR_AND_SPY_BP")],
    ],
    cl: [["blstpiru", L("AVATAR_AND_BLST_PIRU")]],
    cr: [["bloodelpiru", L("AVATAR_AND_BLOODEL_PIRU")]],
  },
  {
    name: L("AVATAR_AND_SIX_NINE"),
    fh: [
      ["sn-gothic69", L("AVATAR_AND_GOTHIC_69")],
      ["sn-bold69", L("AVATAR_AND_BOLD_69")],
      ["sn-sixnine", L("AVATAR_AND_SIX_NINE_2")],
      ["sn-script1", L("AVATAR_AND_SIX_NINE_SCRIPT")],
      ["sn-script2", L("AVATAR_AND_SIXNINE_SCRIPT")],
      ["sn-small69", L("AVATAR_AND_SMALL_69")],
    ],
    cl: [
      ["sn-rose", FL_I18N.L("AVATAR_AND_ROSE")],
      ["sn-web-l", L("AVATAR_AND_SPIDER_WEB")],
      ["sn-wings", "69 Wings"],
      ["sn-jigsaw", FL_I18N.L("AVATAR_AND_JIGSAW")],
      ["sn-small69", L("AVATAR_AND_SMALL_69")],
      ["sn-bold69", L("AVATAR_AND_BOLD_69")],
    ],
    cr: [
      ["sn-rose", FL_I18N.L("AVATAR_AND_ROSE")],
      ["sn-web-r", L("AVATAR_AND_SPIDER_WEB")],
      ["sn-wings", "69 Wings"],
      ["sn-jigsaw", FL_I18N.L("AVATAR_AND_JIGSAW")],
      ["sn-small69", L("AVATAR_AND_SMALL_69")],
      ["sn-bold69", L("AVATAR_AND_BOLD_69")],
    ],
  },
  {
    name: L("AVATAR_AND_TRIBAL_SCRIPT"),
    fh: [
      ["ts-1212", "1212"],
      ["ts-tally", L("AVATAR_AND_TALLY_MARKS")],
      ["ts-big69", L("AVATAR_AND_BIG_69")],
      ["ts-3e", "3E"],
      ["ts-swirls", FL_I18N.L("AVATAR_AND_SWIRLS")],
      ["ts-cmmf", FL_I18N.L("AVATAR_AND_CMMF")],
      ["ts-arabic1", L("AVATAR_AND_ARABIC_SCRIPT")],
      ["ts-arabic2", L("AVATAR_AND_ARABIC_SCRIPT_2")],
      ["ts-stars", L("AVATAR_AND_TWO_STARS")],
      ["ts-cross", L("AVATAR_AND_RED_CROSS")],
    ],
    cl: [
      ["ts-cross", L("AVATAR_AND_RED_CROSS")],
      ["ts-slash", L("AVATAR_AND_RED_SLASH")],
      ["ts-claw", L("AVATAR_AND_RED_CLAW")],
      ["ts-star", L("AVATAR_AND_RED_STAR")],
      ["ts-bang", FL_I18N.L("AVATAR_AND_EXCLAMATION")],
      ["ts-heart", FL_I18N.L("AVATAR_AND_HEART")],
      ["ts-flame", L("AVATAR_AND_TRIBAL_FLAME")],
      ["ts-spine", L("AVATAR_AND_TRIBAL_SPINE")],
      ["ts-stars", L("AVATAR_AND_TWO_STARS")],
      ["ts-3e", "3E"],
    ],
    cr: [
      ["ts-cross", L("AVATAR_AND_RED_CROSS")],
      ["ts-slash", L("AVATAR_AND_RED_SLASH")],
      ["ts-claw", L("AVATAR_AND_RED_CLAW")],
      ["ts-star", L("AVATAR_AND_RED_STAR")],
      ["ts-bang", FL_I18N.L("AVATAR_AND_EXCLAMATION")],
      ["ts-heart", FL_I18N.L("AVATAR_AND_HEART")],
      ["ts-flame", L("AVATAR_AND_TRIBAL_FLAME")],
      ["ts-spine", L("AVATAR_AND_TRIBAL_SPINE")],
      ["ts-stars", L("AVATAR_AND_TWO_STARS")],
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
  ["fh", L("AVATAR_AND_FOREHEAD_TATTOO")],
  ["cl", L("AVATAR_AND_LEFT_CHEEK_TATTOO")],
  ["cr", L("AVATAR_AND_RIGHT_CHEEK_TATTOO")],
  ["td", L("AVATAR_AND_TEARDROP_TATTOO")],
];

/** Teardrop choices: [bits (1 = left eye, 2 = right eye), name]. */
const TEARDROPS = [
  [0, FL_I18N.L("JOBS_NONE")],
  [1, L("AVATAR_AND_LEFT_EYE")],
  [2, L("AVATAR_AND_RIGHT_EYE")],
  [3, L("AVATAR_AND_BOTH_EYES")],
];

/** True when any of the gang tattoo mods is on. */
const gangModOn = () => TAT_GANGS.some((set) => set.mod && modFlag(set.mod));

/** True when any tattoo set is available. */
const gangTatsOn = () => TAT_GANGS.some((set) => !set.mod || modFlag(set.mod));

/** The tattoo sets available now. */
const tatGangsOn = () => TAT_GANGS.filter((set) => !set.mod || gangModOn());

/** The [id, name] choices for a tattoo slot ("None" first). */
const tatOpts = (slot) => (slot === "td" ? TEARDROPS : [[null, FL_I18N.L("JOBS_NONE")], ...tatGangsOn().flatMap((set) => set[slot])]);

/** The name of the tattoo in a slot. */
const tatLabel = (slot, id) =>
  (tatOpts(slot).find((option) => option[0] === (id ?? (slot === "td" ? 0 : null))) || [, FL_I18N.L("JOBS_NONE")])[1];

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
  [null, FL_I18N.L("JOBS_NONE")],
  ["ft-thorncross", L("AVATAR_AND_THORNS_CROSS")],
  ["ft-tribal", L("AVATAR_AND_TRIBAL_MASK")],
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
  L("AVATAR_AND_BROWN_COWBOY_HAT"),
  L("AVATAR_AND_BLACK_STUDDED_COWBOY_HAT"),
  L("AVATAR_AND_CREAM_LONE_STAR_COWBOY_HAT"),
  L("AVATAR_AND_BRAIDED_BROWN_COWBOY_HAT"),
  L("AVATAR_AND_BLACK_EMBROIDERED_COWBOY_HAT"),
  L("AVATAR_AND_STRAW_COWBOY_HAT"),
  L("AVATAR_AND_RED_STAR_COWBOY_HAT"),
  L("AVATAR_AND_CREAM_ROPE_COWBOY_HAT"),
  L("AVATAR_AND_GUNSLINGER_COWBOY_HAT"),
  L("AVATAR_AND_BROWN_BUCKLE_COWBOY_HAT"),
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
  name: L("AVATAR_AND_NABLOOLIFE_AVIATORS"),
  strip: 120,
  glow: "rgba(255,24,24,.95)",
});
ACCESSORIES.headwear.unshift({ id: "helmet-camo", name: L("AVATAR_AND_CAMO_MILITARY_HELMET") });
ACC_BOX["helmet-camo"] = [11, 0, 240, 157];
ACCESSORIES.headwear.unshift({ id: "helmet-cartel", name: L("AVATAR_AND_CARTEL_HELMET") });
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
  name: FL_I18N.L("AVATAR_AND_SCAR", { VALUE: i + 1 }),
}));
ACCESSORIES.patch = [
  FL_I18N.L("AVATAR_AND_CLASSIC"),
  FL_I18N.L("AVATAR_AND_BLACK"),
  L("AVATAR_AND_BROWN_LEATHER"),
  FL_I18N.L("AVATAR_AND_GRAY"),
  L("AVATAR_AND_ROUND_BLACK"),
  FL_I18N.L("AVATAR_AND_SLATE"),
  L("AVATAR_AND_RED_LEATHER"),
  FL_I18N.L("AVATAR_AND_WHITE"),
  L("AVATAR_AND_SKULL_CROSSBONES"),
  L("AVATAR_AND_GOLD_TRIM"),
  FL_I18N.L("AVATAR_AND_SILVER"),
  FL_I18N.L("AVATAR_AND_TACTICAL"),
  L("AVATAR_AND_MATTE_BLACK"),
  FL_I18N.L("AVATAR_AND_CROSS"),
  FL_I18N.L("AVATAR_AND_CHAINED"),
  L("AVATAR_AND_RED_X"),
  FL_I18N.L("AVATAR_AND_BELTED"),
  FL_I18N.L("AVATAR_AND_SPIKED"),
  FL_I18N.L("AVATAR_AND_CAMO"),
  L("AVATAR_AND_RED_FLAME"),
  FL_I18N.L("AVATAR_AND_BANDAGE"),
  FL_I18N.L("AVATAR_AND_FUR"),
  FL_I18N.L("AVATAR_AND_CYBORG"),
].map((name, i) => ({ id: `patch${i}`, name: L("AVATAR_AND_EYE_PATCH", { NAME: name }) }));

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
  [1900, L("AVATAR_AND_PHONES_CARS_TRUCKS_ELEVATORS_ESCALATORS")],
  [1903, "airplanes?|planes?"],
  [1905, L("AVATAR_AND_MOVIES_MOVIE_THEATERS_CINEMA")],
  [
    1910,
    L("AVATAR_AND_DRIVER_S_LICENSE_TAXIS_HIGHWAYS"),
  ],
  [
    1920,
    L("AVATAR_AND_RADIOS_CHEERLEADERS_HOMECOMING_SCHOOL_BUS"),
  ],
  [1930, L("AVATAR_AND_SOAP_OPERAS_BINGO_PIZZA_LOTTERY")],
  [1939, "tv|television"],
  [1940, L("AVATAR_AND_HELICOPTERS_ANTIBIOTICS_NUCLEAR_ROCKETS_SCIENCE")],
  [
    1950,
    "credit cards?|fast food|mcdonald'?s|malls?|drive-thru|sleepovers?|frisbees?|remote control|air condition(?:er|ing)|stereos?|theme parks?|ice cream trucks?|dj|therapy|therapists?",
  ],
  [1960, L("AVATAR_AND_ASTRONAUTS_SKATEBOARDS_LEGO_BARBIE_YOGA")],
  [1970, L("AVATAR_AND_VIDEO_GAMES_ARCADES_COMPUTERS_ATMS")],
  [1975, "video"],
  [1980, L("AVATAR_AND_NINTENDO_MINIVANS_LASER_TAG_CELL")],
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
const ACADEMIC = [FL_I18N.L("AVATAR_AND_PHILOSOPHY"), FL_I18N.L("AVATAR_AND_HISTORY"), FL_I18N.L("AVATAR_AND_LITERATURE"), L("AVATAR_AND_CLASSICAL_STUDIES"), FL_I18N.L("AVATAR_AND_MATHEMATICS"), L("AVATAR_AND_NATURAL_PHILOSOPHY")];

/**
 * What old-era jobs need: deg (one of these degrees), teach (teacher training or any degree),
 * horse ("ride" or "work" horse), pick (a pickaxe), appr (that apprenticeship). label: how it's shown.
 */
const OLD_REQ = {
  Doctor: { deg: [FL_I18N.L("AVATAR_AND_MEDICINE")], label: L("AVATAR_AND_MEDICINE_DEGREE") },
  Surgeon: { deg: [FL_I18N.L("AVATAR_AND_MEDICINE")], label: L("AVATAR_AND_MEDICINE_DEGREE") },
  Lawyer: { deg: [FL_I18N.L("AVATAR_AND_LAW")], label: L("AVATAR_AND_LAW_DEGREE") },
  Priest: { deg: [FL_I18N.L("AVATAR_AND_THEOLOGY")], label: L("AVATAR_AND_THEOLOGY_DEGREE") },
  Clergyman: { deg: [FL_I18N.L("AVATAR_AND_THEOLOGY")], label: L("AVATAR_AND_THEOLOGY_DEGREE") },
  "Civil Engineer": { deg: [FL_I18N.L("AVATAR_AND_ENGINEERING")], label: L("AVATAR_AND_ENGINEERING_DEGREE") },
  Scientist: {
    deg: [L("AVATAR_AND_NATURAL_PHILOSOPHY"), FL_I18N.L("AVATAR_AND_CHEMISTRY")],
    label: L("AVATAR_AND_NATURAL_PHILOSOPHY_OR_CHEMISTRY_DEGREE"),
  },
  Surveyor: { deg: [FL_I18N.L("AVATAR_AND_MATHEMATICS"), FL_I18N.L("AVATAR_AND_ENGINEERING")], label: L("AVATAR_AND_MATHEMATICS_OR_ENGINEERING_DEGREE") },
  Architect: { deg: [FL_I18N.L("AVATAR_AND_ARCHITECTURE")], label: L("AVATAR_AND_ARCHITECTURE_DEGREE") },
  Dentist: { deg: [FL_I18N.L("AVATAR_AND_DENTISTRY")], label: L("AVATAR_AND_DENTISTRY_DEGREE") },
  Pharmacist: { deg: [FL_I18N.L("JOBS_PHARMACY"), FL_I18N.L("AVATAR_AND_CHEMISTRY")], label: L("AVATAR_AND_PHARMACY_OR_CHEMISTRY_DEGREE") },
  "Veterinary Surgeon": { deg: [L("AVATAR_AND_VETERINARY_MEDICINE")], label: L("AVATAR_AND_VETERINARY_MEDICINE_DEGREE") },
  Chemist: { deg: [FL_I18N.L("AVATAR_AND_CHEMISTRY")], label: L("AVATAR_AND_CHEMISTRY_DEGREE") },
  "Agricultural Specialist": { deg: [FL_I18N.L("AVATAR_AND_AGRICULTURE")], label: L("AVATAR_AND_AGRICULTURE_DEGREE") },
  Historian: { deg: [FL_I18N.L("AVATAR_AND_HISTORY")], label: L("AVATAR_AND_HISTORY_DEGREE") },
  Professor: { deg: ACADEMIC, label: L("AVATAR_AND_DEGREE_IN_AN_ACADEMIC_SUBJECT") },
  Lecturer: { deg: ACADEMIC, label: L("AVATAR_AND_DEGREE_IN_AN_ACADEMIC_SUBJECT") },
  Tutor: {
    deg: [L("AVATAR_AND_CLASSICAL_STUDIES"), FL_I18N.L("AVATAR_AND_LITERATURE"), FL_I18N.L("AVATAR_AND_PHILOSOPHY"), FL_I18N.L("AVATAR_AND_HISTORY"), FL_I18N.L("AVATAR_AND_MATHEMATICS")],
    label: L("AVATAR_AND_CLASSICS_LITERATURE_PHILOSOPHY_HISTORY_OR"),
  },
  Schoolteacher: { teach: true, label: L("AVATAR_AND_TEACHER_TRAINING_OR_A_UNIVERSITY") },
  "Bounty Hunter": { horse: "ride", label: L("AVATAR_AND_MUST_OWN_A_RIDING_HORSE") },
  Farmer: { horse: "work", label: L("AVATAR_AND_MUST_OWN_A_WORKHORSE") },
  "Cave Miner": { pick: true, label: L("AVATAR_AND_MUST_OWN_A_PICKAXE") },
  ...Object.fromEntries(
    [FL_I18N.L("JOBS_BLACKSMITH"), FL_I18N.L("JOBS_CARPENTER"), FL_I18N.L("JOBS_TAILOR"), FL_I18N.L("AVATAR_AND_COBBLER"), FL_I18N.L("AVATAR_AND_PRINTER"), FL_I18N.L("JOBS_MIDWIFE"), FL_I18N.L("JOBS_BAKER")].map((job) => [
      job,
      { appr: job, label: FL_I18N.L("AVATAR_AND_APPRENTICESHIP", { JOB: job }) },
    ]),
  ),
};

/** Full-time jobs of the 1800s: [title, icon, yearly pay (in 1800s dollars), minimum age, social class]. */
const OLD_JOBS = [
  [FL_I18N.L("AVATAR_AND_WASHERWOMAN"), "emoji/1f9fa.png", 100, 10, "poor"],
  [L("JOBS_CHIMNEY_SWEEP"), "emoji/1f9f9.png", 60, 8, "poor"],
  [FL_I18N.L("AVATAR_AND_SEAMSTRESS"), "job-emoji/thread.png", 100, 12, "poor"],
  [FL_I18N.L("AVATAR_AND_HOUSEMAID"), "emoji/1f9fc.png", 90, 12, "poor"],
  [L("AVATAR_AND_FARM_HAND"), "job-emoji/cow.png", 160, 10, "poor"],
  [FL_I18N.L("AVATAR_AND_SHEPHERD"), "2018/emoji/1f411.png", 150, 10, "poor"],
  [L("AVATAR_AND_STABLE_HAND"), "2018/emoji/1f434.png", 150, 12, "poor"],
  [FL_I18N.L("JOBS_FISHERMAN"), "job-emoji/fish.png", 200, 14, "poor"],
  [FL_I18N.L("AVATAR_AND_SERVANT"), "job-emoji/broom.png", 120, 12, "poor"],
  [L("AVATAR_AND_DOCK_WORKER"), "emoji/2693.png", 300, 14, "poor"],
  [FL_I18N.L("AVATAR_AND_SOLDIER"), "freelife/apple/2694-fe0f.png", 156, 17, "poor"],
  [FL_I18N.L("JOBS_CARPENTER"), "job-emoji/hammer.png", 450, 16, "middle"],
  [L("JOBS_FACTORY_WORKER"), "emoji/2699-fe0f.png", 250, 10, "poor"],
  [FL_I18N.L("JOBS_LUMBERJACK"), "job-emoji/axe.png", 260, 16, "poor"],
  [FL_I18N.L("JOBS_BAKER"), "job-emoji/croissant.png", 350, 16, "middle"],
  [L("AVATAR_AND_TAVERN_KEEPER"), "emoji/1f37a.png", 400, 18, "middle"],
  [L("AVATAR_AND_COAL_MINER"), "emoji/1f56f-fe0f.png", 300, 12, "poor"],
  [FL_I18N.L("JOBS_TAILOR"), "emoji/2702-fe0f.png", 350, 16, "middle"],
  [FL_I18N.L("JOBS_BLACKSMITH"), "emoji/1f528.png", 450, 16, "middle"],
  [FL_I18N.L("AVATAR_AND_SCHOOLTEACHER"), "job-emoji/books.png", 300, 18, "middle"],
  [FL_I18N.L("AVATAR_AND_CONSTABLE"), "emoji/1f46e.png", 500, 18, "middle"],
  [FL_I18N.L("AVATAR_AND_SHOPKEEPER"), "emoji/1f3ea.png", 600, 18, "middle"],
  [FL_I18N.L("JOBS_CLERK"), "emoji/1f4dc.png", 500, 16, "middle"],
  [FL_I18N.L("JOBS_PRIEST"), "emoji/26ea.png", 400, 21, "middle"],
  [FL_I18N.L("AVATAR_AND_DOCTOR"), "emoji/1fa7a.png", 1200, 21, "rich"],
  [FL_I18N.L("JOBS_LAWYER"), "emoji/2696-fe0f.png", 1500, 21, "rich"],
  [FL_I18N.L("AVATAR_AND_MERCHANT"), "emoji/1f4b0.png", 2500, 16, "rich"],
  [FL_I18N.L("JOBS_BANKER"), "emoji/1f3e6.png", 3e3, 21, "rich"],
  [FL_I18N.L("AVATAR_AND_COBBLER"), "emoji/1f9f5.png", 300, 16, "middle"],
  [FL_I18N.L("AVATAR_AND_PRINTER"), "emoji/1f4f0.png", 450, 16, "middle"],
  [FL_I18N.L("JOBS_MIDWIFE"), "freelife/apple/1f469-200d-2695-fe0f.png", 200, 18, "middle"],
  [FL_I18N.L("JOBS_FARMER"), "2018/emoji/1f33d.png", 400, 16, "middle"],
  [L("AVATAR_AND_RAILWAY_WORKER"), "job-emoji/roadwork.png", 350, 15, "poor"],
  [FL_I18N.L("AVATAR_AND_SAILOR"), "job-emoji/boat.png", 180, 13, "poor"],
  [L("AVATAR_AND_BOUNTY_HUNTER"), "hunt/lever.png", 400, 18, "poor"],
  [L("AVATAR_AND_CAVE_MINER"), "mining/pick2.png", 350, 14, "poor"],
  [FL_I18N.L("AVATAR_AND_SURGEON"), "emoji/1fa7a.png", 1800, 23, "rich"],
  [FL_I18N.L("AVATAR_AND_CLERGYMAN"), "emoji/26ea.png", 600, 21, "middle"],
  [L("AVATAR_AND_CIVIL_ENGINEER"), "job-emoji/roadwork.png", 1500, 21, "rich"],
  [FL_I18N.L("AVATAR_AND_SCIENTIST"), "emoji/1f52c.png", 900, 21, "middle"],
  [FL_I18N.L("AVATAR_AND_SURVEYOR"), "emoji/1f4d0.png", 700, 20, "middle"],
  [FL_I18N.L("JOBS_ARCHITECT"), "emoji/1f3db-fe0f.png", 1500, 21, "rich"],
  [FL_I18N.L("JOBS_DENTIST"), "job-emoji/tooth.png", 1e3, 21, "middle"],
  [FL_I18N.L("JOBS_PHARMACIST"), "emoji/1f48a.png", 700, 20, "middle"],
  [L("AVATAR_AND_VETERINARY_SURGEON"), "2018/emoji/1f434.png", 700, 21, "middle"],
  [FL_I18N.L("JOBS_PROFESSOR"), "emoji/1f393.png", 1500, 25, "rich"],
  [FL_I18N.L("AVATAR_AND_LECTURER"), "emoji/1f4da.png", 900, 22, "middle"],
  [FL_I18N.L("AVATAR_AND_CHEMIST"), "freelife/apple/2697-fe0f.png", 800, 21, "middle"],
  [L("AVATAR_AND_AGRICULTURAL_SPECIALIST"), "2018/emoji/1f33d.png", 600, 20, "middle"],
  [FL_I18N.L("AVATAR_AND_HISTORIAN"), "emoji/1f4dc.png", 600, 21, "middle"],
  [FL_I18N.L("JOBS_TUTOR"), "emoji/1f4d6.png", 400, 19, "middle"],
].map(([title, icon, pay, minAge, socialClass]) => ({
  t: title,
  img: icon,
  pay: pay,
  minAge: minAge,
  cls: socialClass,
  c: FL_I18N.L("KID_EVENTS_TRADE"),
  emp: L("AVATAR_AND_LOCAL_EMPLOYER"),
  edu: (OLD_REQ[title] || {}).label || FL_I18N.L("JOBS_NONE"),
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
  [L("AVATAR_AND_TELEPHONE_OPERATOR"), "1f4de", 280, 16, "poor", 1880, 1975],
  [FL_I18N.L("AVATAR_AND_TYPIST"), "2328-fe0f", 380, 16, "middle", 1885],
  [FL_I18N.L("AVATAR_AND_STENOGRAPHER"), "1f4dd", 450, 17, "middle", 1890],
  [L("AVATAR_AND_STREETCAR_CONDUCTOR"), "1f68c", 420, 18, "poor", 1890, 1955],
  [FL_I18N.L("JOBS_ELECTRICIAN"), "26a1", 650, 18, "middle", 1890],
  [FL_I18N.L("AVATAR_AND_LINEMAN"), "1f50c", 520, 18, "poor", 1890],
  [FL_I18N.L("AVATAR_AND_STEELWORKER"), "1f3ed", 480, 16, "poor", 1890],
  [FL_I18N.L("JOBS_PLUMBER"), "1f6bf", 560, 18, "middle", 1895],
  [FL_I18N.L("JOBS_NURSE"), "1f469-200d-2695-fe0f", 400, 18, "middle", 1890],
  [FL_I18N.L("JOBS_PHOTOGRAPHER"), "1f4f8", 500, 18, "middle", 1890],
  [L("AVATAR_AND_NEWSPAPER_REPORTER"), "1f4f0", 480, 18, "middle", 1890],
  [FL_I18N.L("JOBS_ACCOUNTANT"), "1f4c8", 900, 21, "middle", 1895],
  [L("AVATAR_AND_INSURANCE_SALESMAN"), "1f4b5", 700, 18, "middle", 1895],
  [L("AVATAR_AND_ELEVATOR_OPERATOR"), "1f6d7", 260, 16, "poor", 1900, 1975],
  [FL_I18N.L("AVATAR_AND_MILKMAN"), "1f95b", 300, 16, "poor", 1900, 1980],
  [FL_I18N.L("AVATAR_AND_ICEMAN"), "1f9ca", 280, 16, "poor", 1900, 1950],
  [L("AVATAR_AND_HOTEL_BELLHOP"), "1f3e8", 240, 15, "poor", 1900],
  [L("JOBS_AUTO_MECHANIC"), "1f468-200d-1f527", 550, 17, "middle", 1905],
  [FL_I18N.L("AVATAR_AND_CHAUFFEUR"), "1f697", 480, 18, "middle", 1905, 1960],
  [L("AVATAR_AND_MOVIE_PROJECTIONIST"), "1f3ac", 400, 17, "middle", 1908],
  [L("AVATAR_AND_FILM_ACTOR"), "1f3ad", 900, 18, "middle", 1910],
  [L("AVATAR_AND_SODA_JERK"), "1f366", 200, 14, "poor", 1910, 1970],
  [L("AVATAR_AND_RADIO_OPERATOR"), "1f4fb", 520, 18, "middle", 1912],
  [L("AVATAR_AND_ASSEMBLY_LINE_WORKER"), "1f527", 600, 17, "poor", 1913],
  [FL_I18N.L("AVATAR_AND_AVIATOR"), "2708-fe0f", 1600, 21, "rich", 1915],
  [L("AVATAR_AND_TRUCK_DRIVER"), "1f69a", 480, 18, "poor", 1915],
  [L("AVATAR_AND_GAS_STATION_ATTENDANT"), "26fd", 300, 16, "poor", 1915],
  [L("JOBS_BUS_DRIVER"), "1f68c", 460, 18, "poor", 1920],
  [L("AVATAR_AND_CONSTRUCTION_FOREMAN"), "1f3d7-fe0f", 800, 21, "middle", 1920],
  [L("AVATAR_AND_RADIO_ANNOUNCER"), "1f4fb", 1e3, 20, "middle", 1922],
  [L("JOBS_FLIGHT_ATTENDANT"), "2708-fe0f", 650, 20, "middle", 1930],
  [L("AVATAR_AND_AIRLINE_PILOT"), "2708-fe0f", 2200, 23, "rich", 1930],
  [L("AVATAR_AND_TELEVISION_REPAIRMAN"), "1f4fa", 700, 18, "middle", 1948],
  [L("JOBS_COMPUTER_PROGRAMMER"), "1f4bb", 1600, 21, "rich", 1955],
  [L("AVATAR_AND_ROCKET_ENGINEER"), "1f680", 2600, 23, "rich", 1955],
].map(([title, emoji, pay, minAge, socialClass, fromYear, toYear]) => ({
  t: title,
  img: `freelife/apple/${emoji}.png`,
  pay: pay,
  minAge: minAge,
  cls: socialClass,
  from: fromYear,
  to: toYear,
  c: FL_I18N.L("KID_EVENTS_TRADE"),
  emp: L("AVATAR_AND_LOCAL_EMPLOYER"),
  edu: FL_I18N.L("JOBS_NONE"),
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
  "Farm Hand": FL_I18N.L("SPEND_EVENTS_ESTATE"),
  Shepherd: FL_I18N.L("JOBS_FARM"),
  "Stable Hand": FL_I18N.L("AVATAR_AND_STABLES"),
  Servant: FL_I18N.L("AVATAR_AND_HOUSEHOLD"),
  Housemaid: FL_I18N.L("AVATAR_AND_HOUSEHOLD"),
  "Factory Worker": FL_I18N.L("AVATAR_AND_MILL"),
  "Coal Miner": FL_I18N.L("AVATAR_AND_COLLIERY"),
  "Dock Worker": L("AVATAR_AND_SHIPPING_CO"),
  Soldier: FL_I18N.L("AVATAR_AND_REGIMENT"),
  Lumberjack: L("AVATAR_AND_TIMBER_CO"),
  Clerk: "& Sons",
  Banker: FL_I18N.L("JOBS_BANK"),
  Merchant: L("AVATAR_AND_TRADING_CO"),
  Lawyer: "& Partners",
  Printer: L("AVATAR_AND_PRINT_WORKS"),
  "Railway Worker": L("AVATAR_AND_RAILWAY_COMPANY"),
  Sailor: L("AVATAR_AND_SHIPPING_LINE"),
  "Bounty Hunter": L("AVATAR_AND_SHERIFF_S_OFFICE"),
  "Cave Miner": L("AVATAR_AND_MINING_CO"),
  Doctor: FL_I18N.L("AVATAR_AND_INFIRMARY"),
  Surgeon: FL_I18N.L("AVATAR_AND_INFIRMARY"),
  "Civil Engineer": L("AVATAR_AND_ENGINEERING_WORKS"),
  Architect: "& Associates",
  Professor: FL_I18N.L("SPEND_EVENTS_COLLEGE"),
  Lecturer: FL_I18N.L("SPEND_EVENTS_COLLEGE"),
  Scientist: FL_I18N.L("JOBS_LABORATORY"),
  Chemist: FL_I18N.L("AVATAR_AND_APOTHECARY"),
  Pharmacist: FL_I18N.L("AVATAR_AND_APOTHECARY"),
  Dentist: L("AVATAR_AND_DENTAL_ROOMS"),
  Surveyor: L("AVATAR_AND_SURVEY_OFFICE"),
  Priest: FL_I18N.L("AVATAR_AND_PARISH"),
  Clergyman: FL_I18N.L("AVATAR_AND_PARISH"),
  Farmer: FL_I18N.L("JOBS_FARM"),
  Midwife: FL_I18N.L("AVATAR_AND_PARISH"),
};

/** Part-time jobs for kids in the 1800s: [title, icon, yearly pay, minimum age, category, employer name ending, first year]. */
const OLD_PART = [
  [FL_I18N.L("AVATAR_AND_NEWSBOY"), "emoji/1f4f0.png", 30, 8, FL_I18N.L("JOBS_NEWSPAPER"), FL_I18N.L("AVATAR_AND_GAZETTE"), 1833],
  [FL_I18N.L("AVATAR_AND_BOOTBLACK"), "freelife/apple/1f45e.png", 35, 8, L("AVATAR_AND_STREET_TRADE"), L("AVATAR_AND_SHOESHINE_STAND"), 1800],
  [L("AVATAR_AND_ERRAND_RUNNER"), "freelife/apple/1f4e6.png", 25, 8, FL_I18N.L("AVATAR_AND_SHOP"), L("AVATAR_AND_DRY_GOODS_STORE"), 1800],
  [L("AVATAR_AND_TELEGRAPH_MESSENGER"), "freelife/apple/1f4e8.png", 45, 12, L("AVATAR_AND_TELEGRAPH_OFFICE"), L("AVATAR_AND_TELEGRAPH_OFFICE"), 1846],
  [L("AVATAR_AND_STABLE_HELPER"), "2018/emoji/1f434.png", 30, 10, L("AVATAR_AND_LIVERY_STABLE"), L("AVATAR_AND_LIVERY_STABLE"), 1800],
  [L("AVATAR_AND_BOBBIN_DOFFER"), "freelife/apple/1f9f6.png", 50, 10, L("AVATAR_AND_TEXTILE_MILL"), FL_I18N.L("AVATAR_AND_MILL"), 1814],
  [L("AVATAR_AND_SHOP_SWEEPER"), "emoji/1f9f9.png", 25, 9, FL_I18N.L("AVATAR_AND_SHOP"), L("AVATAR_AND_GENERAL_STORE"), 1800],
  [L("AVATAR_AND_HARVEST_HELPER"), "job-emoji/cow.png", 30, 8, FL_I18N.L("JOBS_FARM"), FL_I18N.L("JOBS_FARM"), 1800],
  [FL_I18N.L("AVATAR_AND_LAMPLIGHTER"), "emoji/1f56f-fe0f.png", 60, 14, FL_I18N.L("AVATAR_AND_TOWN"), L("AVATAR_AND_GAS_WORKS"), 1820],
  [L("AVATAR_AND_GROCER_S_DELIVERY_BOY"), "emoji/1f9fa.png", 35, 11, FL_I18N.L("JOBS_GROCER"), FL_I18N.L("AVATAR_AND_GROCERY"), 1800],
  [L("AVATAR_AND_ICEMAN_S_HELPER"), "freelife/apple/1f9ca.png", 40, 12, L("AVATAR_AND_ICE_HOUSE"), L("AVATAR_AND_ICE_COMPANY"), 1820],
  [FL_I18N.L("AVATAR_AND_NURSEMAID"), "freelife/apple/1f37c.png", 30, 12, FL_I18N.L("AVATAR_AND_HOUSEHOLD"), FL_I18N.L("AVATAR_AND_HOUSEHOLD"), 1800],
  [L("AVATAR_AND_LAUNDRY_HELPER"), "emoji/1f9fc.png", 25, 10, FL_I18N.L("AVATAR_AND_LAUNDRY"), FL_I18N.L("AVATAR_AND_LAUNDRY"), 1800],
  [L("AVATAR_AND_PRINTER_S_DEVIL"), "emoji/1f4f0.png", 40, 12, L("AVATAR_AND_PRINT_SHOP"), L("AVATAR_AND_PRINT_WORKS"), 1800],
  [L("AVATAR_AND_SCULLERY_MAID"), "freelife/apple/1f37d-fe0f.png", 30, 11, FL_I18N.L("AVATAR_AND_HOUSEHOLD"), FL_I18N.L("AVATAR_AND_HOUSEHOLD"), 1800],
  [L("AVATAR_AND_MILK_DELIVERY_BOY"), "freelife/apple/1f95b.png", 30, 10, FL_I18N.L("AVATAR_AND_DAIRY"), FL_I18N.L("AVATAR_AND_DAIRY"), 1800],
  [L("AVATAR_AND_WOODPILE_SPLITTER"), "freelife/apple/1fab5.png", 25, 10, L("AVATAR_AND_ODD_JOBS"), FL_I18N.L("AVATAR_AND_WOODYARD"), 1800],
  [L("AVATAR_AND_RAG_PICKER"), "job-emoji/broom.png", 15, 7, L("AVATAR_AND_STREET_TRADE"), L("AVATAR_AND_RAG_SHOP"), 1800],
].map(([title, icon, pay, minAge, category, employerEnding, fromYear]) => ({
  t: title,
  img: icon,
  pay: pay,
  minAge: minAge,
  c: category,
  empSuffix: employerEnding,
  from: fromYear,
  edu: FL_I18N.L("JOBS_NONE"),
  old: true,
  part: true,
}));

/** A random employer name for an old job ("The Smith Gazette", "The King's Regiment", ...). */
const oldEmpFor = (job) => {
  if (job.part) return FL_I18N.L("AVATAR_AND_THE", { ANY: any(LAST), EMP_SUFFIX: job.empSuffix });
  if (job.t === "Soldier") return L("AVATAR_AND_THE_REGIMENT", { PICK_R: pickR([FL_I18N.L("AVATAR_AND_ROYAL"), "King's", "Queen's", "1st", "4th", "9th"]) });
  return FL_I18N.L("AVATAR_AND_THE_2", { ANY: any(LAST), OLD_EMP: OLD_EMP[job.t] || FL_I18N.L("AVATAR_AND_SHOP") });
};

/** The jobs parents can have in the 1800s, by social class. */
const OLD_CLASS_JOBS = {
  poor: [FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"), ...OLD_JOBS.filter((job) => job.cls === "poor").map((job) => job.t)],
  middle: OLD_JOBS.filter((job) => job.cls === "middle").map((job) => job.t),
  rich: [FL_I18N.L("AVATAR_AND_LANDOWNER"), L("AVATAR_AND_FACTORY_OWNER"), ...OLD_JOBS.filter((job) => job.cls === "rich").map((job) => job.t)],
};

/** Random money for a family of each social class in the 1800s. */
const OLD_CLASS_MONEY = {
  poor: () => eraCash(rint(0, 30)),
  middle: () => eraCash(rint(100, 800)),
  rich: () => eraCash(rint(5e3, 6e4)),
};

/** The "Not invented yet" popup for something that doesn't exist in the 1800s. */
const oldEraNo = (thing) => notice(L("AVATAR_AND_NOT_INVENTED_YET"), L("AVATAR_AND_THERE_S_NO_IN_THE", { THING: thing }), null, true);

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
  ["none", FL_I18N.L("AVATAR_AND_NORMAL"), L("AVATAR_AND_YOUR_NATURAL_HAIR")],
  ["rainbow", L("AVATAR_AND_RGB_RAINBOW"), L("AVATAR_AND_CYCLES_THROUGH_EVERY_COLOR")],
  ["lava", FL_I18N.L("AVATAR_AND_LAVA"), L("AVATAR_AND_MOLTEN_GLOWING_AND_BUBBLING")],
  ["water", FL_I18N.L("AVATAR_AND_WATER"), L("AVATAR_AND_RIPPLING_OCEAN_WAVES")],
  ["fade", FL_I18N.L("AVATAR_AND_DISAPPEARING"), L("AVATAR_AND_VANISHES_AND_COMES_BACK")],
  ["huge", L("AVATAR_AND_OVERLY_LARGE"), L("AVATAR_AND_WAY_TOO_MUCH_HAIR")],
  ["tiny", FL_I18N.L("AVATAR_AND_TINY"), L("AVATAR_AND_A_MINIATURE_HAIRDO")],
  ["gold", L("AVATAR_AND_SOLID_GOLD"), L("AVATAR_AND_SHINY_24_KARAT_HAIR")],
  ["neon", L("AVATAR_AND_NEON_GLOW"), L("AVATAR_AND_GLOWS_IN_CHANGING_NEON_COLORS")],
  ["ghost", FL_I18N.L("CARS_GHOST"), L("AVATAR_AND_SPOOKY_SEE_THROUGH_FLOATING_HAIR")],
  ["glitch", FL_I18N.L("AVATAR_AND_GLITCH"), L("AVATAR_AND_CORRUPTED_AND_TWITCHY")],
  ["galaxy", FL_I18N.L("AVATAR_AND_GALAXY"), L("AVATAR_AND_A_NIGHT_SKY_FULL_OF")],
  ["frozen", FL_I18N.L("AVATAR_AND_FROZEN"), L("AVATAR_AND_ICY_AND_SPARKLING")],
  ["bouncy", FL_I18N.L("AVATAR_AND_BOUNCY"), L("AVATAR_AND_BOINGS_UP_AND_DOWN")],
  ["spin", FL_I18N.L("AVATAR_AND_HELICOPTER"), L("AVATAR_AND_SPINS_AROUND_YOUR_HEAD")],
  ["bald", FL_I18N.L("AVATAR_AND_BALD"), L("AVATAR_AND_NO_HAIR_AT_ALL")],
];

/** Color themes for custom hair effects: [name, [three colors]]. */
const HAIR_THEMES = [
  [FL_I18N.L("AVATAR_AND_SUNSET"), ["#ffcf5c", "#ff7e5f", "#c0392b"]],
  [FL_I18N.L("AVATAR_AND_OCEAN"), ["#a8edea", "#2193b0", "#0b3d91"]],
  [FL_I18N.L("AVATAR_AND_MINT"), ["#e0fff4", "#3ee6a8", "#0f9d75"]],
  [L("AVATAR_AND_COTTON_CANDY"), ["#ffd1f0", "#f78fd6", "#9bd3ff"]],
  [FL_I18N.L("AVATAR_AND_TOXIC"), ["#f4ff61", "#7cff00", "#1c8c00"]],
  [L("AVATAR_AND_BLOOD_MOON"), ["#ff6b6b", "#b3001b", "#3d0008"]],
  [FL_I18N.L("AVATAR_AND_CHROME"), ["#ffffff", "#b8c2cc", "#59636e"]],
  [FL_I18N.L("AVATAR_AND_BRONZE"), ["#f3c28b", "#b0703b", "#5c3317"]],
  [FL_I18N.L("AVATAR_AND_EMERALD"), ["#a7f3c1", "#10b960", "#05522b"]],
  [FL_I18N.L("AVATAR_AND_RUBY"), ["#ff9aa8", "#e0115f", "#6d0028"]],
  [FL_I18N.L("AVATAR_AND_SAPPHIRE"), ["#a9c7ff", "#1f5bd8", "#0a1f66"]],
  [FL_I18N.L("AVATAR_AND_AMETHYST"), ["#e2c6ff", "#9b4dff", "#3d0f73"]],
  [FL_I18N.L("AVATAR_AND_PASTEL"), ["#ffe3ec", "#d6f0ff", "#e8ffd6"]],
  [FL_I18N.L("AVATAR_AND_CYBERPUNK"), ["#00f0ff", "#ff00c8", "#3a00ff"]],
  [FL_I18N.L("AVATAR_AND_AURORA"), ["#7bffb2", "#43c6ff", "#b56bff"]],
  [FL_I18N.L("AVATAR_AND_PEACH"), ["#ffe5c4", "#ffb38a", "#ff8160"]],
  [FL_I18N.L("AVATAR_AND_MIDNIGHT"), ["#4a5bd4", "#1a1f5e", "#05061a"]],
  [FL_I18N.L("AVATAR_AND_LEMONADE"), ["#fffbd1", "#ffe74c", "#ff9f1c"]],
  [FL_I18N.L("AVATAR_AND_BUBBLEGUM"), ["#ffc8f2", "#ff6ec7", "#c2187a"]],
  [FL_I18N.L("AVATAR_AND_FOREST"), ["#c9e79a", "#4d8b31", "#1f3d12"]],
];

/** Animations for custom hair effects (in this order: 0 to 4): [name, description]. */
const HAIR_ANIMS = [
  [FL_I18N.L("AVATAR_AND_SHIMMER"), L("AVATAR_AND_FLOWING_COLORS")],
  [FL_I18N.L("AVATAR_AND_PULSE"), L("AVATAR_AND_BREATHING_GLOW")],
  [FL_I18N.L("AVATAR_AND_SPARKLE"), L("AVATAR_AND_TWINKLING_GLITTER")],
  [FL_I18N.L("AVATAR_AND_WAVE"), L("AVATAR_AND_RIPPLING_STRANDS")],
  [FL_I18N.L("AVATAR_AND_STRIPES"), L("AVATAR_AND_MOVING_CANDY_STRIPES")],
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
    HAIR_FX.push([`c:${themeIndex}:${animIndex}`, `${themeName} ${animName}`, L("AVATAR_AND_CUSTOM_COLORS", { TO_LOWER_CASE: themeName.toLowerCase(), ANIM_DESCRIPTION: animDescription })]),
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
  log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${FL_I18N.L("AVATAR_AND_I_STARTED_GROWING_FACIAL_HAIR")}</p>`);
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
state.mgBorn = !!(PICK && PICK.magic); // [Arcana pack] chosen on the New Life screen; the pack reads it

const [countryName, capital] = COUNTRIES[state.country];
const city = state.city || capital;
document.querySelector(".phone > .profile .pflag").src = `flags/${state.country}.png`;
document.querySelector(".phone > .profile .pflag").alt = countryName;
log.innerHTML = `<div class="year"><h3>${FL_I18N.L("AVATAR_AND_AGE_0_YEARS")}<span class="yr"> (${state.birthYear})</span></h3><p>${FL_I18N.L("AVATAR_AND_I_WAS_BORN_A_IN", { VALUE: PG() === "f" ? "female" : "male", CITY: city === countryName ? city : `${city}, ${countryName}` })}</p><p>${FL_I18N.L("AVATAR_AND_MY_BIRTHDAY_IS_MAY_3", { BIRTH_YEAR: state.birthYear })}</p>${newsFor(state.birthYear)}</div>`;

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
    `<p>${FL_I18N.L("AVATAR_AND_I_WAS_BORN_WITH_A", { TO_LOWER_CASE: talent.name.toLowerCase() })}</p>`,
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
  ["occ/education.png", FL_I18N.L("SPEND_EVENTS_EDUCATION"), L("AVATAR_AND_GO_BACK_TO_SCHOOL"), CHEV, "education"],
  ["occ/freelance.png", L("AVATAR_AND_FREELANCE_GIGS"), L("AVATAR_AND_MAKE_SOME_QUICK_MONEY"), CHEV],
  ["occ/recruiter.png", L("AVATAR_AND_JOB_RECRUITER"), L("AVATAR_AND_VISIT_THE_JOB_RECRUITER"), DOTS, "recruiter"],
  ["occ/jobs.png", FL_I18N.L("AVATAR_AND_JOBS"), L("AVATAR_AND_BROWSE_FULL_TIME_JOB_LISTINGS"), CHEV, "fulltime"],
  ["occ/military.png", FL_I18N.L("AVATAR_AND_MILITARY"), L("AVATAR_AND_JOIN_THE_MILITARY"), CHEV, "military"],
  ["occ/parttime.png", L("AVATAR_AND_PART_TIME_JOBS"), L("AVATAR_AND_BROWSE_HOURLY_JOB_LISTINGS"), CHEV, "parttime"],
  ["occ/restaurants.png", L("AVATAR_AND_RESTAURANT_JOBS"), L("AVATAR_AND_WORK_AT_A_REAL_RESTAURANT"), CHEV, "restaurants"],
  ["occ/employers.png", L("AVATAR_AND_BIG_EMPLOYERS"), L("AVATAR_AND_AMAZON_WALMART_DOORDASH_UBER_EATS"), CHEV, "employers"],
  ["occ/special.png", L("AVATAR_AND_SPECIAL_CAREERS"), L("AVATAR_AND_FIND_A_SPECIAL_CAREER"), CHEV, "special", "special"],
  ["occ/painting.png", FL_I18N.L("AVATAR_AND_PAINTING"), L("AVATAR_AND_PAINT_EXHIBIT_AND_SELL_YOUR"), CHEV, "painting"],
];
OCC[1][4] = "freelance";

// Freelance gigs added to JOB_DATA.freelance (unless one with that title exists):
// [title, hourly pay, icon name, minimum age, extra gig settings { hard, adult, young, bg }]
[
  [L("AVATAR_AND_CAR_WASHER"), 12, "car-blue", 12],
  [L("AVATAR_AND_SNOW_SHOVELER"), 11, "broom", 12],
  [L("AVATAR_AND_HOUSE_CLEANER"), 15, "broom", 14],
  [L("AVATAR_AND_WINDOW_WASHER"), 14, "sweat-drops", 14],
  [L("AVATAR_AND_GROCERY_DELIVERY"), 14, "shopping-bags", 16],
  [L("AVATAR_AND_FOOD_DELIVERY_DRIVER"), 16, "cheeseburger", 16],
  [L("AVATAR_AND_RIDESHARE_DRIVER"), 18, "taxi", 18],
  [FL_I18N.L("JOBS_MOVER"), 18, "box", 16],
  [L("AVATAR_AND_HOUSE_PAINTER"), 20, "roadwork", 16],
  [FL_I18N.L("AVATAR_AND_GARDENER"), 13, "sunflower", 12],
  [L("JOBS_POOL_CLEANER"), 15, "man-swimming", 14],
  [FL_I18N.L("JOBS_LIFEGUARD"), 15, "shield", 16],
  [L("JOBS_PERSONAL_TRAINER"), 30, "man-lifting-weights", 18, { hard: 0.7 }],
  [L("AVATAR_AND_YOGA_INSTRUCTOR"), 25, "woman-lotus", 18],
  [L("AVATAR_AND_MUSIC_TEACHER"), 22, "violin", 16, { bg: true }],
  [L("JOBS_STREET_PERFORMER"), 9, "busker", 12],
  [FL_I18N.L("JOBS_PHOTOGRAPHER"), 28, "camera", 16, { hard: 0.75 }],
  [FL_I18N.L("AVATAR_AND_VIDEOGRAPHER"), 30, "movie-camera", 18, { hard: 0.65 }],
  [L("JOBS_GRAPHIC_DESIGNER"), 32, "palette", 16, { hard: 0.65, adult: 20, young: 0.4 }],
  [L("AVATAR_AND_WEB_DEVELOPER"), 40, "laptop", 16, { hard: 0.55, adult: 22, young: 0.3 }],
  [L("AVATAR_AND_BETA_TESTER"), 14, "video-game", 13],
  [L("AVATAR_AND_VIDEO_EDITOR"), 27, "film-frames", 16, { hard: 0.7 }],
  [L("JOBS_SOCIAL_MEDIA_MANAGER"), 22, "man-blogger", 16],
  [FL_I18N.L("AVATAR_AND_COPYWRITER"), 24, "newspaper", 16, { hard: 0.75 }],
  [FL_I18N.L("JOBS_TRANSLATOR"), 26, "earth", 16, { hard: 0.6 }],
  [L("AVATAR_AND_VOICE_OVER_ARTIST"), 30, "mic-studio", 16, { hard: 0.6 }],
  [L("AVATAR_AND_PARTY_DJ"), 35, "headphones", 18, { hard: 0.6, adult: 21, young: 0.4 }],
  [L("AVATAR_AND_EVENT_SERVER"), 14, "dinner-plate", 16],
  [L("AVATAR_AND_EVENT_BARTENDER"), 18, "cocktail-bar", 18],
  [L("AVATAR_AND_PARTY_CLOWN"), 20, "juggler", 16, { bg: true }],
  [FL_I18N.L("JOBS_MAGICIAN"), 25, "golden-wand", 14, { hard: 0.7, bg: true }],
  [L("AVATAR_AND_FACE_PAINTER"), 15, "circus-tent", 13, { bg: true }],
  [L("AVATAR_AND_HAIR_STYLIST"), 22, "man-haircut", 16],
  [L("JOBS_NAIL_TECHNICIAN"), 20, "manicure", 16],
  [L("JOBS_MASSAGE_THERAPIST"), 30, "man-massage", 18, { hard: 0.6 }],
  [L("JOBS_MAKEUP_ARTIST"), 24, "lipstick", 16, { hard: 0.75 }],
  [FL_I18N.L("JOBS_TAILOR"), 18, "thread", 14],
  [FL_I18N.L("AVATAR_AND_COURIER"), 13, "mailbox", 14],
  [L("AVATAR_AND_PLUMBER_S_HELPER"), 18, "wrench", 16],
  [L("AVATAR_AND_ELECTRICIAN_S_HELPER"), 20, "electric-plug", 18],
  [L("AVATAR_AND_MOBILE_MECHANIC"), 26, "mechanic", 18, { hard: 0.6, adult: 21, young: 0.3 }],
  [L("AVATAR_AND_COMPUTER_REPAIR"), 24, "computer", 14, { hard: 0.75 }],
  [L("AVATAR_AND_HOUSE_SITTER"), 11, "house-garden", 14, { bg: true }],
  [L("AVATAR_AND_PLANT_SITTER"), 9, "seedling", 12],
  [L("AVATAR_AND_ERRAND_RUNNER"), 11, "luggage", 13],
  [L("JOBS_TOUR_GUIDE"), 18, "earth", 18],
  [L("AVATAR_AND_FISHING_GUIDE"), 22, "fishing-pole", 18],
  [L("AVATAR_AND_HOME_BAKER"), 16, "croissant", 14],
  [L("AVATAR_AND_CAKE_DECORATOR"), 18, "doughnut", 14],
  [L("AVATAR_AND_PERSONAL_CHEF"), 30, "man-cook", 18, { hard: 0.6, adult: 21, young: 0.4 }],
  [L("JOBS_MYSTERY_SHOPPER"), 15, "magnifier", 18],
  [L("AVATAR_AND_SURVEY_TAKER"), 8, "chart-bar", 13],
  [L("AVATAR_AND_HORSE_GROOMER"), 15, "jockey", 14],
  [L("AVATAR_AND_DOG_GROOMER"), 16, "poodle", 16],
].forEach(([title, pay, icon, minAge, settings = {}]) => {
  if (JOB_DATA.freelance.some((job) => job.t === title)) return;
  JOB_DATA.freelance.push({
    t: title,
    e: "1f4bc",
    c: FL_I18N.L("JOBS_FREELANCE"),
    pay: pay,
    edu: FL_I18N.L("JOBS_NONE"),
    s: icon,
    hourlyGig: true,
    gig: { min: minAge, ...settings },
  });
});
JOB_DATA.freelance.sort((jobA, jobB) => jobB.pay - jobA.pay); // best paid first

/** The job list screens: title and sections of jobs. */
const LISTS = {
  fulltime: { title: FL_I18N.L("AVATAR_AND_JOBS_2"), secs: [{ items: JOB_DATA.fulltime }] },
  parttime: { title: L("AVATAR_AND_PART_TIME_JOBS_2"), secs: [{ items: JOB_DATA.parttime }] },
  freelance: { title: L("AVATAR_AND_FREELANCE_GIGS_2"), secs: [{ items: JOB_DATA.freelance }] },
  special: { title: L("AVATAR_AND_SPECIAL_CAREERS_2"), secs: [{ items: JOB_DATA.special }] },
  military: { title: FL_I18N.L("AVATAR_AND_MILITARY_2"), secs: JOB_DATA.military },
  old: { title: "1800s JOBS", secs: [{ items: OLD_JOBS }] },
};

/** An hourly wage in this country, with its money symbol (cents only when there are any). */
const hrLabel = (hourly) => {
  const local = wageHr(hourly);
  return cur() + (local % 1 ? local.toFixed(2) : local.toLocaleString("en-US"));
};

/** How a job's pay is shown in a list ("$40,000", "$12.50/hr", "$300 a year", ...). */
const payLabel = (job, listId) => {
  if (job.old) return FL_I18N.L("AVATAR_AND_A_YEAR", { USD: usd(oldWage(job.pay)) });
  if (job.hourly) return `${hrLabel(job.pay)}/hr`;
  if (listId === "parttime") return hrLabel(job.pay) + "/hour";
  if (listId === "freelance") return hrLabel(job.pay) + "+/hour";
  return usd(wage(job.pay));
};

/** First words of made-up company names. */
const NAMES = [
  FL_I18N.L("AVATAR_AND_ARISTOTLE"),
  FL_I18N.L("AVATAR_AND_PINNACLE"),
  FL_I18N.L("AVATAR_AND_SUMMIT"),
  L("AVATAR_AND_BLUE_REEF"),
  L("AVATAR_AND_IRON_ANVIL"),
  FL_I18N.L("AVATAR_AND_LUMEN"),
  FL_I18N.L("AVATAR_AND_NORTHSTAR"),
  FL_I18N.L("AVATAR_AND_EVERGREEN"),
  FL_I18N.L("AVATAR_AND_SILVERLINE"),
  FL_I18N.L("AVATAR_AND_REDWOOD"),
  FL_I18N.L("AVATAR_AND_CRESCENT"),
  FL_I18N.L("AVATAR_AND_HARBOR"),
  FL_I18N.L("AVATAR_AND_KEYSTONE"),
  FL_I18N.L("AVATAR_AND_ORION"),
  FL_I18N.L("AVATAR_AND_LIBERTY"),
];

/** The employer of a job. Made-up names are always the same for the same job title. */
const employerFor = (job) => {
  if (job.old) return oldEmpFor(job);
  if (job.emp) return job.emp;
  if (job.c === "Private") return L("AVATAR_AND_PRIVATE_CLIENT");
  const letterSum = [...job.t].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return `${NAMES[letterSum % NAMES.length]} ${job.c === "Corporate" ? FL_I18N.L("AVATAR_AND_HOLDINGS") : job.c}`;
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
