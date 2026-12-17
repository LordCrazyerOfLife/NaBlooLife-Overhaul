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
      ? `<div class="sec">${FL_I18N.L("HAIR_AND_HAIR")}</div>` +
        row(
          "modStyle",
          "1f487",
          FL_I18N.L("HAIR_AND_HAIRSTYLE"),
          packHair(state.mod.xHair)
            ? packHairName(state.mod.xHair)
            : state.mod.style == null
              ? L("HAIR_AND_YOUR_OWN_HAIR")
              : L("HAIR_AND_STYLE_OF", { VALUE: (state.mod.style % styleCount) + 1, STYLE_COUNT: styleCount }),
        ) +
        row("modColor", "1f3a8", L("HAIR_AND_HAIR_COLOR"), colorLabel("hair"))
      : "") +
    (mods.modSkin
      ? `<div class="sec">${FL_I18N.L("HAIR_AND_EYES")}</div>` +
        row("modEyeColor", "1f441-fe0f", L("HAIR_AND_EYE_COLOR"), colorLabel("eye")) +
        row("modEyeFx", "1f308", L("HAIR_AND_EYE_EFFECTS"), fxName(state.mod.eyeFx)) +
        `<div class="sec">${FL_I18N.L("MONEY_AND_SKIN")}</div>` +
        row("modSkinColor", "270b", L("HAIR_AND_SKIN_COLOR"), colorLabel("skin")) +
        row("modSkinFx", "1f308", L("HAIR_AND_SKIN_EFFECTS"), fxName(state.mod.skinFx))
      : "") +
    (mods.modHair
      ? `<div class="sec">${FL_I18N.L("HAIR_AND_HAIR_EFFECTS")}</div>` +
        // The Hair Effects rows, one per HAIR_FX entry. Custom styles start at index 16.
        HAIR_FX.map(
          ([key, title, desc], index) =>
            `${index === 16 ? `<div class="sec">${FL_I18N.L("HAIR_AND_CUSTOM_STYLES_100")}</div>` : ""}<div class="row" data-fx="${key}"><img src="emoji/${key === state.mod.effect ? "2705" : "2728"}.png"><div class="t"><b>${title}</b><span>${desc}</span></div>${key === state.mod.effect ? "" : DOTS}</div>`,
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
  key === "none" ? FL_I18N.L("AVATAR_AND_NORMAL") : (HAIR_FX.find((entry) => entry[0] === key) || [, key])[1];
/** Eye or skin effects screen. `kind` is "eye" or "skin". */
function openColorFx(kind) {
  const fxProp = kind === "eye" ? "eyeFx" : "skinFx";
  const partName = kind === "eye" ? "eyes" : "skin";
  sTitle.textContent = kind === "eye" ? L("HAIR_AND_EYE_EFFECTS_2") : L("HAIR_AND_SKIN_EFFECTS_2");
  sBack.onclick = () => openModHair();
  // The color effects shown on the screen, and where the "Custom Styles (100)" heading goes.
  const fxList = HAIR_FX.filter((entry) => COLOR_FX_KEYS.includes(entry[0]) || entry[0].startsWith("c:"));
  sList.innerHTML = fxList
    .map(
      ([key, title, desc], index) =>
        `${index === COLOR_FX_KEYS.length ? `<div class="sec">${FL_I18N.L("HAIR_AND_CUSTOM_STYLES_100")}</div>` : ""}<div class="row" data-cfx="${key}"><img src="emoji/${key === state.mod[fxProp] ? "2705" : "2728"}.png"><div class="t"><b>${title}</b><span>${key === "none" ? L("HAIR_AND_YOUR_NORMAL", { PART_NAME: partName }) : desc.replace(/\bhair(do)?\b/gi, partName)}</span></div>${key === state.mod[fxProp] ? "" : DOTS}</div>`,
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
  [L("HAIR_AND_JET_BLACK"), "#0e0b0a"],
  [L("HAIR_AND_SOFT_BLACK"), "#2a201b"],
  [L("HAIR_AND_DARK_BROWN"), "#3b2416"],
  [FL_I18N.L("ACCOUNT_MARKET_CHOCOLATE"), "#5b3a22"],
  [FL_I18N.L("MARKET_HORSES_CHESTNUT"), "#7a4527"],
  [L("HAIR_AND_LIGHT_BROWN"), "#8a5a2c"],
  [FL_I18N.L("HAIR_AND_CARAMEL"), "#a8743f"],
  [FL_I18N.L("HAIR_AND_HONEY"), "#c48e48"],
  [L("HAIR_AND_DIRTY_BLONDE"), "#b89a62"],
  [L("HAIR_AND_GOLDEN_BLONDE"), "#d8b26a"],
  [FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), "#ece4cf"],
  [FL_I18N.L("HAIR_AND_STRAWBERRY"), "#c9733f"],
  [FL_I18N.L("HAIR_AND_AUBURN"), "#a8471f"],
  [FL_I18N.L("MARKET_HORSES_COPPER"), "#c25a1c"],
  [FL_I18N.L("MARKET_HORSES_GINGER"), "#d9692a"],
  [FL_I18N.L("AVATAR_AND_SILVER"), "#c9c9c9"],
  [FL_I18N.L("AVATAR_AND_GRAY"), "#8c8c8c"],
  [FL_I18N.L("AVATAR_AND_WHITE"), "#f4f4f4"],
  [L("HAIR_AND_CHERRY_RED"), "#c1121f"],
  [L("HAIR_AND_FIRE_RED"), "#ff2a1a"],
  [FL_I18N.L("HAIR_AND_BURGUNDY"), "#6d1028"],
  [L("HAIR_AND_HOT_PINK"), "#ff3fa4"],
  [L("HAIR_AND_PASTEL_PINK"), "#ffb3d6"],
  [L("HAIR_AND_ROSE_GOLD"), "#e8a08f"],
  [FL_I18N.L("HAIR_AND_MAGENTA"), "#d6168f"],
  [FL_I18N.L("HAIR_AND_PURPLE"), "#7b2fbe"],
  [FL_I18N.L("HAIR_AND_LAVENDER"), "#b79cf0"],
  [FL_I18N.L("HAIR_AND_VIOLET"), "#5a1a9c"],
  [L("HAIR_AND_ELECTRIC_BLUE"), "#1e6bff"],
  [FL_I18N.L("JOBS_NAVY"), "#1a2a6c"],
  [L("HAIR_AND_SKY_BLUE"), "#7cc6ff"],
  [FL_I18N.L("HAIR_AND_TEAL"), "#119c9c"],
  [FL_I18N.L("ERA_ACTIVITIES_TURQUOISE"), "#2fd8c8"],
  [FL_I18N.L("AVATAR_AND_MINT"), "#8ff0c4"],
  [FL_I18N.L("AVATAR_AND_EMERALD"), "#0f9d58"],
  [FL_I18N.L("HAIR_AND_LIME"), "#9be22d"],
  [L("HAIR_AND_NEON_GREEN"), "#39ff14"],
  [L("HAIR_AND_FOREST_GREEN"), "#2d5a27"],
  [FL_I18N.L("HAIR_AND_YELLOW"), "#ffe14a"],
  [FL_I18N.L("HAIR_AND_LEMON"), "#fff59a"],
  [FL_I18N.L("HAIR_AND_ORANGE"), "#ff8a1f"],
  [FL_I18N.L("AVATAR_AND_PEACH"), "#ffb38a"],
  [FL_I18N.L("HAIR_AND_CORAL"), "#ff6f61"],
  [FL_I18N.L("ACCOUNT_MARKET_GOLD"), "#d4a017"],
  [FL_I18N.L("AVATAR_AND_BRONZE"), "#9c6b30"],
];
/** Eye color presets: [name, hex]. */
const EYE_COLORS = [
  [L("HAIR_AND_DARK_BROWN"), "#4a2c17"],
  [FL_I18N.L("BUSINESSES_AND_BROWN"), "#6b4226"],
  [L("HAIR_AND_LIGHT_BROWN"), "#8a5a2c"],
  [FL_I18N.L("HAIR_AND_AMBER"), "#c98a1c"],
  [FL_I18N.L("HAIR_AND_HAZEL"), "#8a6a3a"],
  [FL_I18N.L("HAIR_AND_OLIVE"), "#6b7a2c"],
  [FL_I18N.L("JOBS_AND_GREEN"), "#4f8a4b"],
  [FL_I18N.L("AVATAR_AND_EMERALD"), "#0f9d58"],
  [FL_I18N.L("HAIR_AND_JADE"), "#3fb98a"],
  [FL_I18N.L("AVATAR_AND_GRAY"), "#5b6b7a"],
  [FL_I18N.L("HAIR_AND_STEEL"), "#8a9aaa"],
  [FL_I18N.L("JOBS_AND_BLUE"), "#3f7fbf"],
  [L("HAIR_AND_SKY_BLUE"), "#7cc6ff"],
  [L("HAIR_AND_ICE_BLUE"), "#c8ecff"],
  [FL_I18N.L("JOBS_NAVY"), "#1a2a6c"],
  [FL_I18N.L("HAIR_AND_TEAL"), "#119c9c"],
  [FL_I18N.L("ERA_ACTIVITIES_TURQUOISE"), "#2fd8c8"],
  [FL_I18N.L("HAIR_AND_VIOLET"), "#7b2fbe"],
  [FL_I18N.L("HAIR_AND_LAVENDER"), "#b79cf0"],
  [FL_I18N.L("HAIR_AND_PINK"), "#ff6fb5"],
  [FL_I18N.L("MARKET_HORSES_RED"), "#d01020"],
  [L("HAIR_AND_BLOOD_RED"), "#7a0010"],
  [FL_I18N.L("HAIR_AND_ORANGE"), "#ff8a1f"],
  [FL_I18N.L("ACCOUNT_MARKET_GOLD"), "#f5c518"],
  [FL_I18N.L("HAIR_AND_YELLOW"), "#ffe14a"],
  [FL_I18N.L("HAIR_AND_LIME"), "#9be22d"],
  [L("HAIR_AND_NEON_GREEN"), "#39ff14"],
  [FL_I18N.L("AVATAR_AND_WHITE"), "#f4f4f4"],
  [FL_I18N.L("AVATAR_AND_SILVER"), "#c9c9c9"],
  [FL_I18N.L("AVATAR_AND_BLACK"), "#0e0b0a"],
];
/** Skin color presets: [name, hex]. */
const SKIN_COLORS = [
  [FL_I18N.L("HAIR_AND_PORCELAIN"), "#fde7d6"],
  [FL_I18N.L("WEB_AND_FAIR"), "#f6d3b3"],
  [FL_I18N.L("HAIR_AND_LIGHT"), "#f1c6a0"],
  [FL_I18N.L("HAIR_AND_BEIGE"), "#eebd94"],
  [L("HAIR_AND_WARM_BEIGE"), "#e3a97c"],
  [FL_I18N.L("HAIR_AND_TAN"), "#d9a274"],
  [FL_I18N.L("HAIR_AND_OLIVE"), "#c69564"],
  [FL_I18N.L("HAIR_AND_HONEY"), "#b97c50"],
  [FL_I18N.L("HAIR_AND_CARAMEL"), "#a26a40"],
  [FL_I18N.L("BUSINESSES_AND_BROWN"), "#8a5a3a"],
  [FL_I18N.L("MARKET_HORSES_CHESTNUT"), "#714630"],
  [L("HAIR_AND_DARK_BROWN"), "#5e3d27"],
  [FL_I18N.L("HAIR_AND_ESPRESSO"), "#43291a"],
  [FL_I18N.L("HAIR_AND_EBONY"), "#2e1c12"],
  [FL_I18N.L("HAIR_AND_SUNBURNT"), "#f08a72"],
  [L("HAIR_AND_ALIEN_GREEN"), "#8fdc6a"],
  [L("HAIR_AND_HULK_GREEN"), "#3f9a2c"],
  [L("HAIR_AND_SMURF_BLUE"), "#5aa8ff"],
  [L("HAIR_AND_AVATAR_BLUE"), "#3a7bd5"],
  [FL_I18N.L("HAIR_AND_ICE"), "#d8f3ff"],
  [FL_I18N.L("HAIR_AND_LAVENDER"), "#c7a6ff"],
  [FL_I18N.L("HAIR_AND_PURPLE"), "#8e44ad"],
  [FL_I18N.L("AVATAR_AND_BUBBLEGUM"), "#ffb3d6"],
  [L("HAIR_AND_HOT_PINK"), "#ff5fb0"],
  [L("HAIR_AND_DEVIL_RED"), "#d8322a"],
  [FL_I18N.L("HAIR_AND_ORANGE"), "#ff9a3c"],
  [FL_I18N.L("HAIR_AND_LEMON"), "#ffe873"],
  [FL_I18N.L("ACCOUNT_MARKET_GOLD"), "#e6b422"],
  [FL_I18N.L("HAIR_AND_ZOMBIE"), "#9aa87a"],
  [FL_I18N.L("AVATAR_AND_GRAY"), "#9a9a9a"],
  [FL_I18N.L("AVATAR_AND_SILVER"), "#d0d4d9"],
  [L("HAIR_AND_GHOST_WHITE"), "#f7f7f7"],
  [FL_I18N.L("HAIR_AND_CHARCOAL"), "#3a3a3a"],
  [FL_I18N.L("AVATAR_AND_MIDNIGHT"), "#1a1f5e"],
  [FL_I18N.L("HAIR_AND_TEAL"), "#1fa3a3"],
];
/** Settings for each color picker (hair, eye, skin): the state property, the presets and the texts. */
const COLOR_KINDS = {
  hair: {
    prop: "color",
    list: HAIR_COLORS,
    title: L("HAIR_AND_HAIR_COLOR"),
    ico: "1f3a8",
    lead: L("HAIR_AND_DYE_YOUR_HAIR_ANY_COLOR"),
    btn: L("HAIR_AND_DYE_MY_HAIR"),
    natural: () => state.look.hair,
  },
  eye: {
    prop: "eyeColor",
    list: EYE_COLORS,
    title: L("HAIR_AND_EYE_COLOR"),
    ico: "1f441-fe0f",
    lead: L("HAIR_AND_PICK_ANY_EYE_COLOR_YOU"),
    btn: L("HAIR_AND_CHANGE_MY_EYES"),
    natural: () => state.look.eyes,
  },
  skin: {
    prop: "skinColor",
    list: SKIN_COLORS,
    title: L("HAIR_AND_SKIN_COLOR"),
    ico: "270b",
    lead: L("HAIR_AND_PICK_ANY_SKIN_COLOR_YOU"),
    btn: L("HAIR_AND_CHANGE_MY_SKIN"),
    natural: () => state.look.skin,
  },
};
/** Label for a color setting, for example "Golden Blonde #d8b26a", or "Your natural color" when unset. */
const colorLabel = (kind) => {
  const info = COLOR_KINDS[kind];
  const value = state.mod[info.prop];
  if (value) {
    return `${(info.list.find((pair) => pair[1] === value) || [FL_I18N.L("HAIR_AND_CUSTOM")])[0]} ${value}`;
  } else {
    return L("HAIR_AND_YOUR_NATURAL_COLOR");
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
  ev.innerHTML = `
      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag">${FL_I18N.L("FERTILITY_AND_MODDED_HAIR")}</div>
      <h4><img src="emoji/${info.ico}.png" alt=""><span>${info.title}</span></h4>
      <div class="lead">${info.lead}</div>
      <div class="acc-prev"><canvas width="250" height="250" id="accCv"></canvas></div>
      <div class="acc-name" id="accName"></div>
      <div class="hc-grid">
        <button class="hc-sw hc-nat" data-c="" title="Natural">${FL_I18N.L("HAIR_AND_NATURAL")}</button>
        ${info.list.map(([name, hex]) => `<button class="hc-sw" data-c="${hex}" title="${name}" style="background:${hex}"></button>`).join("")}
        <label class="hc-sw hc-any" title="Any color"><input type="color" id="hcAny" value="${current || info.natural()}"></label>
      </div>
      <button class="jm-apply ev-btn" id="accPick">${info.btn}</button>`;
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
      ? `${(info.list.find((pair) => pair[1] === current) || [FL_I18N.L("HAIR_AND_CUSTOM")])[0]} (${current})`
      : L("HAIR_AND_YOUR_NATURAL_COLOR");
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
    `
      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag">${FL_I18N.L("FERTILITY_AND_MODDED_HAIR")}</div>
      <h4><img src="emoji/2699-fe0f.png" alt=""><span>${FL_I18N.L("HAIR_AND_HAIRSTYLE")}</span></h4>
      <div class="lead">${FL_I18N.L("HAIR_AND_PICK_ANY_HAIRSTYLE_IN_BITLIFE")}</div>
      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>
      <div class="acc-name" id="accName"></div>
      <button class="jm-apply ev-btn" id="accPick">${FL_I18N.L("HAIR_AND_SELECT_THIS_LOOK")}</button>`;
  const ctx = document.getElementById("accCv").getContext("2d");
  const redraw = () => {
    const packId = picked > styles.length ? packs[picked - styles.length - 1] : null;
    const hairStyle = picked === 0 || packId ? null : styles[picked - 1];
    const now = picked;
    document.getElementById("accName").textContent =
      picked === 0 ? L("HAIR_AND_YOUR_OWN_HAIR") : packId ? packHairName(packId) : L("HAIR_AND_STYLE_OF_2", { PICKED: picked, LENGTH: styles.length });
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
