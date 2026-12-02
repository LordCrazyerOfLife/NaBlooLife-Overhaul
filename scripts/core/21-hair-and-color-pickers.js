// Hair mods and color pickers (crime code moved to 20-crime-and-prison.js).
/*
 * HAIR MODS AND COLOR PICKERS
 *
 * The Hair menu (Hairstyle, Hair Color, Eye Color, Eye Effects, Skin Color, Skin Effects and
 * Hair Effects) and the popups for picking a hairstyle or a color.
 * This code was moved out of 20-crime-and-prison.js.
 *
 * HOW IT FITS IN
 *   Plain <script>, loaded after the main game. It uses game globals: state, mods, sList, sTitle,
 *   sSub, sBack, ev, evWrap, play, stage, hairList, hairPackList, composeFace, previewCache,
 *   renderAvatar, openActivities, BACK_ICON, CHEV, DOTS and HAIR_FX. Top-level names
 *   (openModHair, colorPicker, HAIR_COLORS, ...) are kept so other files can still call them.
 *
 * CONTENTS
 *   1. Hair and color menu (openModHair)
 *   2. Effects (the eye and skin effects screens)
 *   3. Color presets and the color picker
 *   4. Hairstyle picker
 *   5. State setup
 */
// =================================================================================================
// 1. HAIR AND COLOR MENU
// =================================================================================================
/** Where the Back button of the Hair menu goes. Set when openModHair is called with a function. */
let modHairBack = null;
/**
 * The Hair menu: Hairstyle, Hair Color, Eye Color and Effects, Skin Color and Effects, and the list
 * of Hair Effects. `goBack` is the action for the Back button.
 */
function openModHair(goBack) {
  if (typeof goBack == "function") {
    modHairBack = goBack;
  }
  sTitle.textContent = modLooksName().toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = modHairBack || openActivities;
  // Life stage for the current age. Used to pick the hair list and the preview image.
  const stageNow = stage(state.age);
  const styleCount = hairList(stageNow).length;
  // One menu row: icon, title and sub-line. The id is used by attach() to wire up its click.
  const row = (id, icon, label, value) =>
    `<div class="row" id="${id}"><img src="emoji/${icon}.png"><div class="t"><b>${label}</b><span>${value}</span></div>${CHEV}</div>`;
  sList.innerHTML =
    (mods.modHair
      ? '<div class="sec">Hair</div>' +
        row(
          "modStyle",
          "1f487",
          "Hairstyle",
          packHair(state.mod.xHair)
            ? packHairName(state.mod.xHair)
            : state.mod.style == null
              ? "Your own hair"
              : `Style ${(state.mod.style % styleCount) + 1} of ${styleCount}`,
        ) +
        row("modColor", "1f3a8", "Hair Color", colorLabel("hair"))
      : "") +
    (mods.modSkin
      ? '<div class="sec">Eyes</div>' +
        row("modEyeColor", "1f441-fe0f", "Eye Color", colorLabel("eye")) +
        row("modEyeFx", "1f308", "Eye Effects", fxName(state.mod.eyeFx)) +
        '<div class="sec">Skin</div>' +
        row("modSkinColor", "270b", "Skin Color", colorLabel("skin")) +
        row("modSkinFx", "1f308", "Skin Effects", fxName(state.mod.skinFx))
      : "") +
    (mods.modHair
      ? '<div class="sec">Hair Effects</div>' +
        // The Hair Effects rows, one per HAIR_FX entry. Custom styles start at index 16.
        HAIR_FX.map(
          ([key, title, desc], index) =>
            `${index === 16 ? '<div class="sec">Custom Styles (100)</div>' : ""}<div class="row" data-fx="${key}"><img src="emoji/${key === state.mod.effect ? "2705" : "2728"}.png"><div class="t"><b>${title}</b><span>${desc}</span></div>${key === state.mod.effect ? "" : DOTS}</div>`,
        ).join("")
      : "");
  // Sets the click handler of a row by its id, if the row is on screen.
  const attach = (id, handler) => {
    const el = document.getElementById(id);
    if (el) {
      el.onclick = handler;
    }
  };
  attach("modStyle", hairPicker);
  attach("modColor", () => colorPicker("hair"));
  attach("modEyeColor", () => colorPicker("eye"));
  attach("modSkinColor", () => colorPicker("skin"));
  attach("modEyeFx", () => {
    play("choice");
    openColorFx("eye");
  });
  attach("modSkinFx", () => {
    play("choice");
    openColorFx("skin");
  });
  // Each Hair Effect row selects that effect and redraws the menu.
  sList.querySelectorAll("[data-fx]").forEach(
    (el) =>
      (el.onclick = () => {
        state.mod.effect = el.dataset.fx;
        renderAvatar();
        openModHair();
      }),
  );
}
// =================================================================================================
// 2. EFFECTS (EYE AND SKIN)
// =================================================================================================
/** The effects that can be used on eyes and skin (the Eye Effects and Skin Effects screens). */
const COLOR_FX_KEYS = ["none", "rainbow", "lava", "water", "gold", "neon", "galaxy", "frozen", "glitch"];
/** Display name of an effect key. "none" is shown as Normal. */
const fxName = (key) =>
  key === "none" ? "Normal" : (HAIR_FX.find((entry) => entry[0] === key) || [, key])[1];
/** Eye or skin effects screen. `kind` is "eye" or "skin". */
function openColorFx(kind) {
  const fxProp = kind === "eye" ? "eyeFx" : "skinFx";
  const partName = kind === "eye" ? "eyes" : "skin";
  sTitle.textContent = kind === "eye" ? "EYE EFFECTS" : "SKIN EFFECTS";
  sBack.onclick = () => openModHair();
  // The color effects shown on the screen, and where the "Custom Styles (100)" heading goes.
  const fxList = HAIR_FX.filter((entry) => COLOR_FX_KEYS.includes(entry[0]) || entry[0].startsWith("c:"));
  sList.innerHTML = fxList
    .map(
      ([key, title, desc], index) =>
        `${index === COLOR_FX_KEYS.length ? '<div class="sec">Custom Styles (100)</div>' : ""}<div class="row" data-cfx="${key}"><img src="emoji/${key === state.mod[fxProp] ? "2705" : "2728"}.png"><div class="t"><b>${title}</b><span>${key === "none" ? `Your normal ${partName}` : desc.replace(/\bhair(do)?\b/gi, partName)}</span></div>${key === state.mod[fxProp] ? "" : DOTS}</div>`,
    )
    .join("");
  // Choosing an effect saves it, redraws the avatar and keeps the scroll position.
  sList.querySelectorAll("[data-cfx]").forEach(
    (el) =>
      (el.onclick = () => {
        state.mod[fxProp] = el.dataset.cfx;
        play("choice");
        renderAvatar();
        const scroll = sList.scrollTop;
        openColorFx(kind);
        sList.scrollTop = scroll;
      }),
  );
  sList.scrollTop = 0;
}
// =================================================================================================
// 3. COLOR PRESETS AND COLOR PICKER
// =================================================================================================
/** Hair color presets: [name, hex]. */
const HAIR_COLORS = [
  ["Jet Black", "#0e0b0a"],
  ["Soft Black", "#2a201b"],
  ["Dark Brown", "#3b2416"],
  ["Chocolate", "#5b3a22"],
  ["Chestnut", "#7a4527"],
  ["Light Brown", "#8a5a2c"],
  ["Caramel", "#a8743f"],
  ["Honey", "#c48e48"],
  ["Dirty Blonde", "#b89a62"],
  ["Golden Blonde", "#d8b26a"],
  ["Platinum", "#ece4cf"],
  ["Strawberry", "#c9733f"],
  ["Auburn", "#a8471f"],
  ["Copper", "#c25a1c"],
  ["Ginger", "#d9692a"],
  ["Silver", "#c9c9c9"],
  ["Gray", "#8c8c8c"],
  ["White", "#f4f4f4"],
  ["Cherry Red", "#c1121f"],
  ["Fire Red", "#ff2a1a"],
  ["Burgundy", "#6d1028"],
  ["Hot Pink", "#ff3fa4"],
  ["Pastel Pink", "#ffb3d6"],
  ["Rose Gold", "#e8a08f"],
  ["Magenta", "#d6168f"],
  ["Purple", "#7b2fbe"],
  ["Lavender", "#b79cf0"],
  ["Violet", "#5a1a9c"],
  ["Electric Blue", "#1e6bff"],
  ["Navy", "#1a2a6c"],
  ["Sky Blue", "#7cc6ff"],
  ["Teal", "#119c9c"],
  ["Turquoise", "#2fd8c8"],
  ["Mint", "#8ff0c4"],
  ["Emerald", "#0f9d58"],
  ["Lime", "#9be22d"],
  ["Neon Green", "#39ff14"],
  ["Forest Green", "#2d5a27"],
  ["Yellow", "#ffe14a"],
  ["Lemon", "#fff59a"],
  ["Orange", "#ff8a1f"],
  ["Peach", "#ffb38a"],
  ["Coral", "#ff6f61"],
  ["Gold", "#d4a017"],
  ["Bronze", "#9c6b30"],
];
/** Eye color presets: [name, hex]. */
const EYE_COLORS = [
  ["Dark Brown", "#4a2c17"],
  ["Brown", "#6b4226"],
  ["Light Brown", "#8a5a2c"],
  ["Amber", "#c98a1c"],
  ["Hazel", "#8a6a3a"],
  ["Olive", "#6b7a2c"],
  ["Green", "#4f8a4b"],
  ["Emerald", "#0f9d58"],
  ["Jade", "#3fb98a"],
  ["Gray", "#5b6b7a"],
  ["Steel", "#8a9aaa"],
  ["Blue", "#3f7fbf"],
  ["Sky Blue", "#7cc6ff"],
  ["Ice Blue", "#c8ecff"],
  ["Navy", "#1a2a6c"],
  ["Teal", "#119c9c"],
  ["Turquoise", "#2fd8c8"],
  ["Violet", "#7b2fbe"],
  ["Lavender", "#b79cf0"],
  ["Pink", "#ff6fb5"],
  ["Red", "#d01020"],
  ["Blood Red", "#7a0010"],
  ["Orange", "#ff8a1f"],
  ["Gold", "#f5c518"],
  ["Yellow", "#ffe14a"],
  ["Lime", "#9be22d"],
  ["Neon Green", "#39ff14"],
  ["White", "#f4f4f4"],
  ["Silver", "#c9c9c9"],
  ["Black", "#0e0b0a"],
];
/** Skin color presets: [name, hex]. */
const SKIN_COLORS = [
  ["Porcelain", "#fde7d6"],
  ["Fair", "#f6d3b3"],
  ["Light", "#f1c6a0"],
  ["Beige", "#eebd94"],
  ["Warm Beige", "#e3a97c"],
  ["Tan", "#d9a274"],
  ["Olive", "#c69564"],
  ["Honey", "#b97c50"],
  ["Caramel", "#a26a40"],
  ["Brown", "#8a5a3a"],
  ["Chestnut", "#714630"],
  ["Dark Brown", "#5e3d27"],
  ["Espresso", "#43291a"],
  ["Ebony", "#2e1c12"],
  ["Sunburnt", "#f08a72"],
  ["Alien Green", "#8fdc6a"],
  ["Hulk Green", "#3f9a2c"],
  ["Smurf Blue", "#5aa8ff"],
  ["Avatar Blue", "#3a7bd5"],
  ["Ice", "#d8f3ff"],
  ["Lavender", "#c7a6ff"],
  ["Purple", "#8e44ad"],
  ["Bubblegum", "#ffb3d6"],
  ["Hot Pink", "#ff5fb0"],
  ["Devil Red", "#d8322a"],
  ["Orange", "#ff9a3c"],
  ["Lemon", "#ffe873"],
  ["Gold", "#e6b422"],
  ["Zombie", "#9aa87a"],
  ["Gray", "#9a9a9a"],
  ["Silver", "#d0d4d9"],
  ["Ghost White", "#f7f7f7"],
  ["Charcoal", "#3a3a3a"],
  ["Midnight", "#1a1f5e"],
  ["Teal", "#1fa3a3"],
];
/** Settings for each color picker (hair, eye, skin): the state property, the presets and the texts. */
const COLOR_KINDS = {
  hair: {
    prop: "color",
    list: HAIR_COLORS,
    title: "Hair Color",
    ico: "1f3a8",
    lead: "Dye your hair any color you want!",
    btn: "Dye my hair",
    natural: () => state.look.hair,
  },
  eye: {
    prop: "eyeColor",
    list: EYE_COLORS,
    title: "Eye Color",
    ico: "1f441-fe0f",
    lead: "Pick any eye color you want!",
    btn: "Change my eyes",
    natural: () => state.look.eyes,
  },
  skin: {
    prop: "skinColor",
    list: SKIN_COLORS,
    title: "Skin Color",
    ico: "270b",
    lead: "Pick any skin color you want!",
    btn: "Change my skin",
    natural: () => state.look.skin,
  },
};
/** Label for a color setting, for example "Golden Blonde #d8b26a", or "Your natural color" when unset. */
const colorLabel = (kind) => {
  const info = COLOR_KINDS[kind];
  const value = state.mod[info.prop];
  if (value) {
    return `${(info.list.find((pair) => pair[1] === value) || ["Custom"])[0]} ${value}`;
  } else {
    return "Your natural color";
  }
};
/** The color picker popup for hair, eye or skin. The preview is redrawn on each change. */
function colorPicker(kind) {
  const info = COLOR_KINDS[kind];
  const stageNow = stage(state.age);
  const happiness = state.stats.Happiness;
  const mood = happiness < 25 ? "sad" : happiness < 40 ? "angry" : "happy";
  // The selected color: a preset hex, or null for the natural color.
  let current = state.mod[info.prop];
  ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Modded Hair</div>\n      <h4><img src="emoji/${info.ico}.png" alt=""><span>${info.title}</span></h4>\n      <div class="lead">${info.lead}</div>\n      <div class="acc-prev"><canvas width="250" height="250" id="accCv"></canvas></div>\n      <div class="acc-name" id="accName"></div>\n      <div class="hc-grid">\n        <button class="hc-sw hc-nat" data-c="" title="Natural">Natural</button>\n        ${info.list.map(([name, hex]) => `<button class="hc-sw" data-c="${hex}" title="${name}" style="background:${hex}"></button>`).join("")}\n        <label class="hc-sw hc-any" title="Any color"><input type="color" id="hcAny" value="${current || info.natural()}"></label>\n      </div>\n      <button class="jm-apply ev-btn" id="accPick">${info.btn}</button>`;
  const ctx = document.getElementById("accCv").getContext("2d");
  // Draws the preview and highlights the selected swatch.
  const redraw = () => {
    ev.querySelectorAll(".hc-sw").forEach((el) =>
      el.classList.toggle(
        "on",
        el.dataset.c != null
          ? el.dataset.c === (current || "")
          : !!current && !info.list.some((pair) => pair[1] === current),
      ),
    );
    document.getElementById("accName").textContent = current
      ? `${(info.list.find((pair) => pair[1] === current) || ["Custom"])[0]} (${current})`
      : "Your natural color";
    // Saves the real color, so the preview can change it and then put it back.
    const previous = state.mod[info.prop];
    // The color when this preview started. A slow preview is drawn only if it is still the current one.
    const snapshot = current;
    state.mod[info.prop] = current;
    // The preview cache key: everything that changes how the face looks.
    const cacheKey =
      "dye" +
      stageNow +
      mood +
      moddedHairNum(stageNow) +
      JSON.stringify(state.acc) +
      state.look.beard +
      dyeKey();
    (previewCache[cacheKey] ||= composeFace(stageNow, mood, state.look, PG(), state.acc, {
      hair: moddedHairNum(stageNow),
    })).then((image) => {
      if (current === snapshot) {
        ctx.clearRect(0, 0, 250, 250);
        ctx.drawImage(image, 0, 0);
      }
    });
    state.mod[info.prop] = previous;
  };
  ev.querySelectorAll(".hc-sw[data-c]").forEach(
    (el) =>
      (el.onclick = () => {
        current = el.dataset.c || null;
        play("choice");
        redraw();
      }),
  );
  // The "any color" picker: changing it previews the color at once.
  document.getElementById("hcAny").oninput = (input) => {
    current = input.target.value;
    redraw();
  };
  document.getElementById("propX").onclick = () => evWrap.classList.remove("open");
  document.getElementById("accPick").onclick = () => {
    state.mod[info.prop] = current;
    evWrap.classList.remove("open");
    renderAvatar();
    openModHair();
  };
  redraw();
  evWrap.classList.add("open");
}
// =================================================================================================
// 4. HAIRSTYLE PICKER
// =================================================================================================
/** The hairstyle popup: browse the game's hairstyles and the hair-pack styles, and preview them. */
function hairPicker() {
  const stageNow = stage(state.age);
  const styles = hairList(stageNow);
  const packs = hairPackList().map((pack) => pack[0]);
  const total = styles.length + 1 + packs.length;
  // Draws the preview of the picked style and shows its name.
  const happiness = state.stats.Happiness;
  const mood = happiness < 25 ? "sad" : happiness < 40 ? "angry" : "happy";
  // The picked index: 0 is the natural hair, then the game's styles, then the hair-pack styles.
  let picked = packHair(state.mod.xHair)
    ? styles.length + 1 + packs.indexOf(state.mod.xHair)
    : state.mod.style == null
      ? 0
      : (state.mod.style % styles.length) + 1;
  ev.innerHTML =
    '\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Modded Hair</div>\n      <h4><img src="emoji/2699-fe0f.png" alt=""><span>Hairstyle</span></h4>\n      <div class="lead">Pick any hairstyle in BitLife!</div>\n      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>\n      <div class="acc-name" id="accName"></div>\n      <button class="jm-apply ev-btn" id="accPick">Select this look</button>';
  const ctx = document.getElementById("accCv").getContext("2d");
  const redraw = () => {
    const packId = picked > styles.length ? packs[picked - styles.length - 1] : null;
    const hairStyle = picked === 0 || packId ? null : styles[picked - 1];
    const now = picked;
    document.getElementById("accName").textContent =
      picked === 0 ? "Your own hair" : packId ? packHairName(packId) : `Style ${picked} of ${styles.length}`;
    const hairPack = picked === 0 ? packHair(state.look.xHair) : packId;
    const cacheKey =
      "pick" +
      stageNow +
      mood +
      hairStyle +
      hairPack +
      JSON.stringify(state.acc) +
      state.look.beard +
      dyeKey();
    (previewCache[cacheKey] ||= composeFace(stageNow, mood, state.look, PG(), state.acc, {
      hair: hairStyle,
      xHair: hairPack,
    })).then((image) => {
      if (picked === now) {
        ctx.clearRect(0, 0, 250, 250);
        ctx.drawImage(image, 0, 0);
      }
    });
  };
  // Arrows move through the list, wrapping around at both ends.
  document.getElementById("accL").onclick = () => {
    picked = (picked - 1 + total) % total;
    play("choice");
    redraw();
  };
  document.getElementById("accR").onclick = () => {
    picked = (picked + 1) % total;
    play("choice");
    redraw();
  };
  document.getElementById("propX").onclick = () => evWrap.classList.remove("open");
  document.getElementById("accPick").onclick = () => {
    const packId = picked > styles.length ? packs[picked - styles.length - 1] : null;
    state.mod.style = picked === 0 || packId ? null : picked - 1;
    state.mod.xHair = packId;
    evWrap.classList.remove("open");
    renderAvatar();
    openModHair();
  };
  redraw();
  evWrap.classList.add("open");
}
// =================================================================================================
// 5. STATE SETUP
// =================================================================================================
// Starts the lovers list empty in the game state.
state.lovers = [];
