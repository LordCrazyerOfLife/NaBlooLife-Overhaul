// Main menu, community, leaderboards, themes, mod settings, the family tree setup, saving lives,
// switching to another person, the new-life menu and the marketplace boosts.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. MAIN MENU (line 26)
//  2. COMMUNITY AND LEADERBOARDS (line 179)
//  3. CUSTOM LIFE (line 360)
//  4. THEMES AND THE PHONE LOOK (line 398)
//  5. THEMES SCREEN (line 452)
//  6. MOD SETTINGS (line 576)
//  7. FAMILY TREE SCREEN (line 937)
//  8. FAMILY TREE NAMES AND ANCESTORS (line 1067)
//  9. ROYAL FAMILIES (line 1140)
//  10. CAVE ANCESTORS (line 1374)
//  11. FAMILY TREE PACKS AND PREPARATION (line 1524)
//  12. SAVING LIVES (line 1783)
//  13. SWITCHING TO ANOTHER PERSON (line 1983)
//  14. PAST LIVES AND THE HEIR (line 2711)
//  15. NEW LIFE MENU (line 2791)
//  16. MARKETPLACE AND STAT BOOSTS (line 3706)

// =================================================================================================
// 1. MAIN MENU
// =================================================================================================
function openMainMenu() {
  syncProfile();
  sProfile.replaceChildren();
  sTitle.textContent = L("MENUS_AND_MAIN_MENU");
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const row = (id, img, label, note, arrow = CHEV, extra = "") =>
    `<div class="row mm ${extra}" data-mm="${id}"><img src="${img}"><div class="t"><b>${label}</b>${note ? `<span>${note}</span>` : ""}</div>${arrow}</div>`;
  const menuIcon = (name) => `menu/${name}.png`;
  const accCount = Object.values(state.acc).filter(Boolean).length;
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("KID_EVENTS_STORE")}</div>` +
    row("market", menuIcon("cart"), L("MENUS_AND_NABLOOLIFE_MARKETPLACE"), L("MENUS_AND_DISCOVER_NEW_WAYS_TO_PLAY"), CHEV, "mm-gold") +
    `<div class="sec">${FL_I18N.L("MENUS_AND_MY_LIVES")}</div>` +
    row("newlife", menuIcon("bang"), L("MENUS_AND_NEW_LIFE"), L("MENUS_AND_SAVE_THIS_LIFE_AND_START"), DOTS) +
    row("save", menuIcon("floppy-disk"), L("MENUS_AND_SAVE_LIFE"), L("MENUS_AND_SAVE_THIS_LIFE_IN_THIS"), DOTS) +
    row("lives", menuIcon("users"), L("MENUS_AND_VIEW_PAST_LIVES"), L("MENUS_AND_SWITCH_BETWEEN_YOUR_SAVED_LIVES")) +
    `<div class="sec">${FL_I18N.L("MENUS_AND_MY_STUFF")}</div>` +
    row("stuff", menuIcon("shopping-bags"), L("MENUS_AND_MY_STUFF"), L("MENUS_AND_USE_YOUR_ACCOUNT_WIDE_PERKS"), DOTS) +
    `<div class="sec">${FL_I18N.L("WEB_AND_COMMUNITY")}</div>` +
    row(
      "community",
      "emoji/1f5e3-fe0f.png",
      L("MENUS_AND_NABLOOLIFE_COMMUNITY"),
      L("MENUS_AND_SEE_WHAT_OTHER_NABLOOLIFE_PLAYERS"),
    ) +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_COLLECTIBLES")}</div>` +
    row("acc", menuIcon("hat-womens"), `${FL_I18N.L("WEB_AND_ACCESSORIES")} <em>(${accCount})</em>`, L("MENUS_AND_OWN_THEM_ALL")) +
    row("ach", menuIcon("trophy"), `${FL_I18N.L("MENUS_AND_ACHIEVEMENTS")} <em>(${achSeen.size}/410)</em>`, L("MENUS_AND_EARN_THEM_ALL")) +
    `<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_STATS")}</div>` +
    row("cemetery", menuIcon("skull-and-bones"), FL_I18N.L("MENUS_AND_CEMETERY"), L("MENUS_AND_COMPARE_YOUR_PAST_LIVES")) +
    `<div class="sec">${FL_I18N.L("MENUS_AND_CONFIGURE")}</div>` +
    row("cities", menuIcon("cityscape"), L("MENUS_AND_CUSTOM_CITIES"), L("MENUS_AND_ADD_YOUR_HOMETOWN_TO_THE")) +
    row("people", menuIcon("hand-writing"), L("MENUS_AND_CUSTOM_PEOPLE"), L("MENUS_AND_MAKE_YOUR_FRIENDS_APPEAR_IN")) +
    row("sports", menuIcon("basketball"), L("MENUS_AND_EDIT_SPORTS_TEAMS"), L("MENUS_AND_CHANGE_TEAM_NAMES_MORE")) +
    row("fav", menuIcon("heart-yellow"), L("MENUS_AND_FAVORITE_ACTIVITIES"), L("MENUS_AND_CUSTOMIZE_YOUR_FAVORITES")) +
    row("help", menuIcon("help-center"), FL_I18N.L("COWORKER_EVENTS_HELP"), L("MENUS_AND_SEEK_HELP_AND_OR_CONTACT"), DOTS) +
    row("jobpacks", menuIcon("top-hat"), L("MENUS_AND_JOB_PACKS"), L("MENUS_AND_COLLECT_THEM_ALL"), "", "dis") +
    row("expansion", "emoji/1f4bc.png", L("MENUS_AND_EXPANSION_PACKS"), "") +
    row("settings", menuIcon("gear"), FL_I18N.L("MENUS_AND_SETTINGS"), "", CHEV, "") +
    row("themes", menuIcon("moon-crescent"), FL_I18N.L("MENUS_AND_THEMES"), "") +
    row("redeem", menuIcon("star"), L("MENUS_AND_REDEEM_CODE"), L("MENUS_AND_REDEEM_A_GIFT_CODE"), DOTS) +
    `<div class="mm-foot">${FL_I18N.L("MENUS_AND_NABLOOLIFE_V0_2")}<br>${FL_I18N.L("MENUS_AND_99_BUG_FREE_THE_OTHER")}<span class="solo">${FL_I18N.L("MENUS_AND_MADE_BY_NAN089111_AND_ITZBLOODIE")}</span></div>`;
  const phone = document.querySelector(".phone");
  const flat = phone.classList.contains("flui");
  if (flat) {
    const hidden = new Set([
      "market",
      "community",
      "acc",
      "ach",
      "cities",
      "people",
      "sports",
      "fav",
      "help",
      "jobpacks",
      "expansion",
      "redeem",
    ]);
    sList.querySelectorAll("[data-mm]").forEach((el) => {
      if (hidden.has(el.dataset.mm)) {
        el.remove();
      }
    });
    sList.querySelectorAll(".sec").forEach((el) => {
      const next = el.nextElementSibling;
      if (!next || next.classList.contains("sec") || next.classList.contains("mm-foot")) {
        el.remove();
      }
    });
    const redeemText = sList.querySelector('[data-mm="redeem"] .t span');
    if (redeemText) {
      redeemText.textContent = L("MENUS_AND_REDEEM_A_MOD_CODE");
    }
  }
  const actions = {
    redeem: () => {
      if (!flat || !window.BL_MODS || !BL_MODS.portCard) {
        return comingSoon();
      }
      play("choice");
      BL_MODS.portCard();
    },
    community: () => {
      play("choice");
      openCommunity(openMainMenu);
    },
    leaders: () => {
      play("choice");
      openLeaderboards();
    },
    acc: () => {
      syncProfile();
      openAccessories();
      sBack.onclick = openMainMenu;
    },
    settings: () => {
      syncProfile();
      openModSettings();
      sBack.onclick = openMainMenu;
    },
    jobpacks: () => notice(FL_I18N.L("JOBS_AND_ERROR"), L("MENUS_AND_JOB_PACKS_ARE_NOT_AVAILABLE"), null, true),
    themes: openThemes,
    expansion: comingSoon,
    lives: openPastLives,
    account: () => {
      screen.classList.remove("open");
      if (window.blAccount) {
        window.blAccount.open();
      }
    },
    market: () => {
      play("choice");
      slideList(openMarketplace, 1);
    },
    save: () =>
      saveLife().then((success) =>
        success
          ? notice(FL_I18N.L("MENUS_AND_SUCCESS"), L("MENUS_AND_YOU_VE_SUCCESSFULLY_SAVED_THIS"), null, true)
          : notice(
              L("MENUS_AND_NOT_SAVED"),
              L("MENUS_AND_THIS_LIFE_COULDN_T_BE"),
              null,
              true,
            ),
      ),
    newlife: () => {
      const done = () => {
        screen.classList.remove("open");
        startNewLife();
      };
      if (!lifeLive || state.dead) {
        return done();
      }
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("MENUS_AND_DO_YOU_WANT_TO_SAVE"), done);
    },
  };
  sList.querySelectorAll("[data-mm]").forEach(
    (openBtn) =>
      (openBtn.onclick = () => {
        const key = openBtn.dataset.mm;
        (actions[key] || comingSoon)();
      }),
  );
  sList.scrollTop = 0;
  screen.classList.add("open");
}

// =================================================================================================
// 2. COMMUNITY AND LEADERBOARDS
// =================================================================================================
/** Community screen: social links, plus the leaderboard entry. */
function openCommunity(back) {
  syncProfile();
  sProfile.replaceChildren();
  sTitle.textContent = L("MENUS_AND_NABLOOLIFE_COMMUNITY_2");
  sSub.style.display = "none";
  sBack.innerHTML = back ? BACK_ICON : X_ICON;
  sBack.onclick = back || (() => screen.classList.remove("open"));
  const socialRow = (icon, handle, count, label) =>
    `<div class="row cm" data-cm><img src="community/${icon}.png"><div class="t"><b>${handle}${count ? ` <em>(${count})</em>` : ""}</b><span>${label}</span></div>${DOTS}</div>`;
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("PARENT_EVENTS_SOCIAL_MEDIA")}</div>` +
    socialRow("social-instagram", "@BitLifeApp", FL_I18N.L("EMAIL_POOL_INSTAGRAM"), L("MENUS_AND_ENJOY_OUR_FAVORITE_NABLOOLIFE_MEMES")) +
    socialRow("social-snapchat", "BitLifeApp", FL_I18N.L("EMAIL_POOL_SNAPCHAT"), L("MENUS_AND_GET_YOUR_NABLOOLIFE_NEWS_IN")) +
    socialRow("social-tiktok", "@BitLifeApp", "TikTok", L("MENUS_AND_FOLLOW_OUR_OFFICIAL_TIKTOK_ACCOUNT")) +
    socialRow("social-twitter", "@BitLifeApp", FL_I18N.L("EMAIL_POOL_TWITTER"), L("MENUS_AND_KEEP_UP_ON_NEWS_FROM")) +
    socialRow("social-youtube", "/BitLifeApp", "YouTube", L("MENUS_AND_VIEW_OUR_FAVORITE_NABLOOLIFE_VIDEOS")) +
    socialRow("help-center", L("MENUS_AND_NABLOOLIFE_SUPPORT"), "", L("MENUS_AND_VISIT_OUR_HELP_CENTER")) +
    socialRow("help-center", L("MENUS_AND_NABLOOLIFE_ACCOUNT"), "", L("MENUS_AND_REQUEST_ACCOUNT_DELETION")) +
    `<div class="act-surrender cm-tell" data-cm><img src="community/shout.png" alt=""><span>${FL_I18N.L("MENUS_AND_TELL_A_FRIEND")}</span></div>`;
  sList.querySelectorAll("[data-cm]").forEach((row) => (row.onclick = () => comingSoon()));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
heirBtn.addEventListener("click", () => {
  if (!overlayOpen() && !hlWrap.classList.contains("open") && !heirBtn.classList.contains("hide")) {
    openHeirloom(false);
  }
});
document.getElementById("ageBtn").addEventListener(
  "click",
  (event) => {
    if (hlWrap.classList.contains("open")) {
      return event.stopImmediatePropagation();
    }
  },
  true,
);
syncHeirBtn();
setInterval(syncHeirBtn, 60000);
const LB_SORTS = [
  ["age", FL_I18N.L("GAME_HTML_AGE")],
  ["networth", L("RELATIONSHIPS_AND_NET_WORTH_2")],
  ["children", FL_I18N.L("RELATIONSHIPS_AND_CHILDREN")],
  ["lovers", FL_I18N.L("MENUS_AND_LOVERS")],
];
const lbEsc = (str) =>
  String(str).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
const lbScore = (person, col) =>
  col === "age"
    ? FL_I18N.L("MENUS_AND_AGE", { AGE: person.age })
    : col === "networth"
      ? `${person.net_worth < 0 ? "-" : ""}$${Math.abs(person.net_worth).toLocaleString("en-US")}`
      : col === "children"
        ? `${person.children} ${person.children === 1 ? FL_I18N.L("AVATAR_AND_CHILD") : FL_I18N.L("RELATIONSHIPS_AND_CHILDREN")}`
        : `${person.lovers} ${person.lovers === 1 ? FL_I18N.L("RELATIONSHIPS_AND_LOVER") : FL_I18N.L("MENUS_AND_LOVERS")}`;
/** Leaderboard column for each sort key. */
const LB_COL = {
  age: "age",
  networth: "net_worth",
  children: "children",
  lovers: "lovers",
};
function withLoading(task, delay = 700) {
  const splash = document.createElement("div");
  splash.id = "lbLoad";
  splash.innerHTML = '<div><img src="splash/sperm0.png" alt=""><span>loading...</span></div>';
  document.querySelector(".phone").append(splash);
  const img = splash.querySelector("img");
  let frame = 0;
  const timer = setInterval(() => {
    frame = (frame + 1) % 6;
    img.src = `splash/sperm${frame}.png`;
  }, 70);
  setTimeout(() => {
    clearInterval(timer);
    splash.remove();
    task();
  }, delay);
}
/** Leaderboards for one sort (age, net worth, children, lovers). Shows a loading splash first. */
async function openLeaderboards(sort = "age", silent = false) {
  let loader = null;
  let spin = 0;
  if (!silent) {
    loader = document.createElement("div");
    loader.id = "lbLoad";
    loader.innerHTML = '<div><img src="splash/sperm0.png" alt=""><span>loading...</span></div>';
    document.querySelector(".phone").append(loader);
    const img = loader.querySelector("img");
    let frame = 0;
    spin = setInterval(() => {
      frame = (frame + 1) % 6;
      img.src = `splash/sperm${frame}.png`;
    }, 70);
  }
  let data = null;
  try {
    if (!silent && window.blAccount && window.blAccount.sync) {
      await window.blAccount.sync(true);
    }
    const [results] = await Promise.all([
      fetch(`/api/leaderboard?sort=${sort}`, {
        credentials: "same-origin",
      }),
      new Promise((done) => setTimeout(done, silent ? 0 : 700)),
    ]);
    if (results.ok) {
      data = (await results.json()).rows;
    }
  } catch {}
  clearInterval(spin);
  if (loader) {
    loader.remove();
  }
  if (!data) {
    return notice(FL_I18N.L("JOBS_AND_ERROR"), FL_I18N.L("JOBS_AND_ERROR"), null, true);
  }
  syncProfile();
  sProfile.replaceChildren();
  sTitle.textContent = L("MENUS_AND_TODAY_S_LEADERBOARDS");
  sSub.style.display = "none";
  screen.classList.add("lb");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => {
    screen.classList.remove("lb");
    openMainMenu();
  };
  const key = LB_COL[sort];
  sList.innerHTML = `<div class="lb-sort"><span>${FL_I18N.L("MENUS_AND_SORT_BY")}</span>${LB_SORTS.map(([lbKey, label]) => `<a data-lb="${lbKey}"${lbKey === sort ? ' class="on"' : ""}>${label}</a>`).join("")}</div><div class="sec">${FL_I18N.L("MENUS_AND_VERSION_0_2")}</div>${data.length ? data.map((entry) => `<div class="row lb-row cm"><img src="flags/${lbEsc(entry.country)}.png" alt=""><div class="t"><b>${((row) => 1 + data.filter((item) => item[key] > row[key]).length)(entry)}. ${lbEsc(entry.name)} <em>(${lbScore(entry, sort)})</em></b><span>${FL_I18N.L("MENUS_AND_PLAYED_IN", { LB_ESC: lbEsc(entry.city) })}</span></div></div>`).join("") : `<div class="lb-empty">${FL_I18N.L("MENUS_AND_NO_SCORES_IN_THE_LAST")}</div>`}`;
  sList.querySelectorAll("[data-lb]").forEach(
    (btn) =>
      (btn.onclick = () => {
        if (btn.dataset.lb !== sort) {
          play("choice");
          openLeaderboards(btn.dataset.lb, true);
        }
      }),
  );
  sList.scrollTop = 0;
  screen.classList.add("open");
}
new MutationObserver(() => {
  if (sTitle.textContent !== "TODAY'S LEADERBOARDS") {
    screen.classList.remove("lb");
  }
}).observe(sTitle, {
  childList: true,
  characterData: true,
  subtree: true,
});
document.getElementById("sHelp").onclick = () =>
  notice(
    L("MENUS_AND_TODAY_S_LEADERBOARDS_2"),
    `${FL_I18N.L("MENUS_AND_THESE_ARE_THE_TOP_SCORES")}<br><br>${FL_I18N.L("MENUS_AND_EACH_NEW_SCORE_LASTS_FOR")}<br><br>${FL_I18N.L("MENUS_AND_NET_WORTH_SCORES_ARE_RECORDED")}`,
    null,
    true,
  );
for (const J of ["discordLink"]) {
  document.getElementById(J).addEventListener("click", (clickEv) => {
    if (overlayOpen()) {
      clickEv.preventDefault();
    } else {
      play("choice");
    }
  });
}

// =================================================================================================
// 3. CUSTOM LIFE
// =================================================================================================
function openCustomLife() {
  play("choice");
  sTitle.textContent = L("MENUS_AND_CUSTOM_LIFE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMainMenu;
  const chosen = new Set();
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("MENUS_AND_BIRTH_TRAITS")}</div>` +
    BIRTH_TRAITS.map(
      (gene) =>
        `<div class="row cl-row" data-gene="${gene.id}"><img src="${btIcon(gene.id)}"><div class="t"><b>${gene.name}</b><span>${gene.desc}</span></div><img class="ck" src="${modBox(false)}"></div>`,
    ).join("") +
    `<div class="cl-go"><span>${FL_I18N.L("MENUS_AND_TICK_THE_TRAITS_YOU_WANT")}</span><button id="clStart">${FL_I18N.L("MENUS_AND_START_LIFE")}</button></div>`;
  sList.querySelectorAll("[data-gene]").forEach(
    (card) =>
      (card.onclick = () => {
        const geneId = card.dataset.gene;
        if (chosen.has(geneId)) {
          chosen.delete(geneId);
        } else {
          chosen.add(geneId);
        }
        card.querySelector(".ck").src = modBox(chosen.has(geneId));
      }),
  );
  document.getElementById("clStart").onclick = () => {
    try {
      localStorage.setItem("bitlifepp-genes", JSON.stringify([...chosen]));
    } catch {}
    startNewLife();
  };
  sList.scrollTop = 0;
}

// =================================================================================================
// 4. THEMES AND THE PHONE LOOK
// =================================================================================================
const phoneEl = document.querySelector(".phone");
const THEME_KEY = "bitlifepp-theme";
try {
  if (!localStorage.getItem("bitlifepp-dark-default")) {
    localStorage.setItem("bitlifepp-dark-default", "1");
    if ((localStorage.getItem(THEME_KEY) || "light") === "light") {
      localStorage.setItem(THEME_KEY, "dark");
    }
  }
} catch {}
/** Saved theme name (stored in localStorage), used on load. */
const getTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    return saved === "2018" ? "dark" : saved; // the "2018" theme was removed
  } catch {
    return "dark";
  }
};
/** Themes that everyone can use; others need the all-themes mod. */
const FREE_THEMES = ["light", "dark"];
const themeOK = (theme) => !!mods.allThemes || FREE_THEMES.includes(theme);
const liveTheme = () => {
  const cur = getTheme();
  if (themeOK(cur)) {
    return cur;
  } else if (/dark/.test(cur)) {
    return "dark";
  } else {
    return "light";
  }
};
let applyTheme = (theme) => {
  phoneEl.classList.toggle(
    "dark",
    theme === "dark" || theme === "halloween-dark" || theme === "christmas-dark" || theme === "famous-dark",
  );
  phoneEl.classList.toggle("gold", theme === "superstar");
  phoneEl.classList.toggle("christmas", theme === "christmas" || theme === "christmas-dark");
  phoneEl.classList.toggle("rainbow", theme === "rainbow");
  phoneEl.classList.toggle("famous-theme", theme === "famous" || theme === "famous-dark");
  phoneEl.classList.toggle("halloween", theme === "halloween" || theme === "halloween-dark");
  if (theme !== "halloween" && theme !== "halloween-dark" && state.acc && state.acc.mask) {
    state.acc.mask = null;
    try {
      renderAvatar();
    } catch {}
  }
};
const _applyTheme = applyTheme;

// =================================================================================================
// 5. THEMES SCREEN
// =================================================================================================
function styleRows(style, mark) {
  const settingsUi = window.SETTINGS_UI;
  if (!settingsUi) {
    return "";
  }
  const bitlifeMode = !!settingsUi.settings.bitlifeMode;
  const themeRow = (styleKey, iconSrc, titleText, sub, locked) =>
    `<div class="row th" data-style="${styleKey}"><img src="${iconSrc}"><div class="t"><b>${titleText}</b><span>${sub}</span></div>${((checked) => (style === "superstar" ? `<img class="ck" src="gold/tableCheckbox${checked ? FL_I18N.L("MENUS_AND_CHECKED") : FL_I18N.L("MENUS_AND_UNCHECKED")}.png">` : `<img class="ck" src="menu/Checkbox${checked ? FL_I18N.L("MENUS_AND_CHECKED") : FL_I18N.L("MENUS_AND_UNCHECKED")}${mark}.png">`))(locked)}</div>`;
  const dark = style === "dark";
  return (
    `<div class="sec">${FL_I18N.L("MENUS_AND_STYLE")}</div>` +
    themeRow(
      "freelife",
      "freelife/penguin1.png",
      L("MENUS_AND_NABLOOLIFE_MODE"),
      L("MENUS_AND_SNOWY_BLUE_LOOK_AND_THE"),
      !bitlifeMode && !dark,
    ) +
    themeRow(
      "freelife-dark",
      "freelife/penguin1.png",
      L("MENUS_AND_NABLOOLIFE_DARK_MODE"),
      L("MENUS_AND_THE_SNOWY_BLUE_LOOK_ON"),
      !bitlifeMode && dark,
    ) +
    themeRow(
      "bitlife",
      "splash/sperm0.png",
      L("MENUS_AND_CLASSIC_RED_MODE"),
      L("MENUS_AND_THE_CLASSIC_RED_LOOK_AND"),
      bitlifeMode,
    )
  );
}
function openThemes() {
  play("choice");
  sTitle.textContent = FL_I18N.L("MENUS_AND_THEMES_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMainMenu;
  const activeTheme = liveTheme();
  const suffix = /dark/.test(activeTheme) ? "-dm" : "";
  const themeRowB = (themeKey, themeIcon, themeName, lockedNote, badge) =>
    `<div class="row th${themeOK(themeKey) ? "" : " locked"}" data-th="${themeKey}"><img src="menu/${themeIcon}.png"><div class="t"><b>${themeName}</b><span>${themeOK(themeKey) ? lockedNote : L("MENUS_AND_LOCKED_NEEDS_THE_UNLOCK_ALL")}</span></div>${badge}</div>`;
  const checkbox = (isCurrent) =>
    activeTheme === "superstar"
      ? `<img class="ck" src="gold/tableCheckbox${activeTheme === isCurrent ? FL_I18N.L("MENUS_AND_CHECKED") : FL_I18N.L("MENUS_AND_UNCHECKED")}.png">`
      : `<img class="ck" src="menu/Checkbox${activeTheme === isCurrent ? FL_I18N.L("MENUS_AND_CHECKED") : FL_I18N.L("MENUS_AND_UNCHECKED")}${suffix}.png">`;
  sList.innerHTML =
    themeRowB("dark", "moon-crescent", L("MENUS_AND_DARK_MODE"), L("MENUS_AND_GO_DARK"), checkbox("dark")) +
    themeRowB("light", "sun", L("MENUS_AND_LIGHT_MODE"), L("MENUS_AND_GO_LIGHT"), checkbox("light")) +
    themeRowB("superstar", "star-glowing", L("MENUS_AND_SUPERSTAR_MODE"), L("MENUS_AND_GO_SUPERSTAR"), checkbox("superstar")) +
    themeRowB("halloween", "ghost", L("MENUS_AND_HALLOWEEN_MODE"), L("MENUS_AND_GO_SPOOKY"), checkbox("halloween")) +
    themeRowB("halloween-dark", "bat", L("MENUS_AND_HALLOWEEN_DARK_MODE"), L("MENUS_AND_GO_EXTRA_SPOOKY"), checkbox("halloween-dark")) +
    themeRowB("christmas", "xmas-tree", L("MENUS_AND_CHRISTMAS_MODE"), L("MENUS_AND_GO_FESTIVE"), checkbox("christmas")) +
    themeRowB("christmas-dark", "snowflake", L("MENUS_AND_CHRISTMAS_DARK_MODE"), L("MENUS_AND_GO_FROSTY"), checkbox("christmas-dark")) +
    themeRowB("famous", "star-plain", L("MENUS_AND_FAMOUS_MODE"), L("MENUS_AND_LIVE_LIKE_A_STAR"), checkbox("famous")) +
    themeRowB("famous-dark", "star-plain", L("MENUS_AND_FAMOUS_DARK_MODE"), L("MENUS_AND_STAR_OF_THE_NIGHT"), checkbox("famous-dark")) +
    themeRowB("rainbow", "../emoji/1f308", L("MENUS_AND_RAINBOW_MODE"), L("MENUS_AND_GO_RGB"), checkbox("rainbow")) +
    styleRows(activeTheme, suffix);
  sList.querySelectorAll("[data-style]").forEach(
    (row) =>
      (row.onclick = () => {
        const picked = row.dataset.style;
        play("choice");
        SETTINGS_UI.set("bitlifeMode", picked === "bitlife");
        const mode =
          picked === "freelife-dark"
            ? "dark"
            : picked === "freelife" && liveTheme() === "dark"
              ? "light"
              : null;
        if (mode) {
          try {
            localStorage.setItem(THEME_KEY, mode);
          } catch {}
          applyTheme(mode);
          syncProfile();
          sProfile.replaceChildren();
        }
        openThemes();
      }),
  );
  sList.querySelectorAll("[data-th]").forEach(
    (row) =>
      (row.onclick = () => {
        const pickedTheme = row.dataset.th;
        if (!themeOK(pickedTheme)) {
          return show(
            L("MENUS_AND_THEME_LOCKED"),
            L("MENUS_AND_TURN_ON_UNLOCK_ALL_THEMES"),
          );
        }
        try {
          localStorage.setItem(THEME_KEY, pickedTheme);
        } catch {}
        applyTheme(pickedTheme);
        syncProfile();
        sProfile.replaceChildren();
        openThemes();
      }),
  );
  sList.scrollTop = 0;
}
applyTheme = (themeArg) => {
  _applyTheme(themeArg);
  if (typeof renderAvatar == "function") {
    try {
      renderAvatar();
    } catch {}
  }
};
applyTheme(liveTheme());
document.querySelector(".menu-btn").addEventListener("click", () => {
  if (!state.dead) {
    play("menu");
    openMainMenu();
  }
});

// =================================================================================================
// 6. MOD SETTINGS
// =================================================================================================
const modBox = (isOn) =>
  phoneEl.classList.contains("gold")
    ? `gold/tableCheckbox${isOn ? FL_I18N.L("MENUS_AND_CHECKED") : FL_I18N.L("MENUS_AND_UNCHECKED")}.png`
    : `menu/Checkbox${isOn ? FL_I18N.L("MENUS_AND_CHECKED") : FL_I18N.L("MENUS_AND_UNCHECKED")}${phoneEl.classList.contains("dark") ? "-dm" : ""}.png`;
function openExpansions() {
  play("choice");
  sTitle.textContent = L("MENUS_AND_EXPANSION_PACKS_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMainMenu;
  var modKey;
  sList.innerHTML = `<div class="sec">${FL_I18N.L("KID_EVENTS_FAMILY")}</div><div class="row" data-mod="${modKey = "extFamily"}"><img src="${"emoji/1f46a.png"}"><div class="t"><b>${L("MENUS_AND_EXTENDED_FAMILY")}</b><span>${L("MENUS_AND_GRANDPARENTS_AUNTS_UNCLES_COUSINS_150")}</span></div><img class="ck" src="${modBox(mods[modKey])}"></div>`;
  sList.querySelectorAll("[data-mod]").forEach(
    (row) =>
      (row.onclick = () => {
        const mod = row.dataset.mod;
        mods[mod] = !mods[mod];
        saveMods();
        row.querySelector(".ck").src = modBox(mods[mod]);
      }),
  );
  sList.scrollTop = 0;
}
const WS_SHOW_PAPAL = false;
const WS_SHOW_SOURCE = false;
function openModSettings() {
  play("choice");
  sTitle.textContent = L("MENUS_AND_MOD_WORKSHOP");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => (window.SETTINGS_UI ? SETTINGS_UI.openSettings() : openActivities());
  const modRow = (modId, modLabel, modIcon, modNote) =>
    `<div class="row" data-mod="${modId}"><img src="${modLabel}"><div class="t"><b>${modIcon}</b><span>${modNote}</span></div><img class="ck" src="${modBox(mods[modId])}"></div>`;
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("MENUS_AND_MODS")}</div>` +
    modRow(
      "modLoader",
      "ui/gear.png",
      `${FL_I18N.L("MODLOADER_VERIFIED_MODS_2")} &amp; ${FL_I18N.L("CONTENT_PACKS_CONTENT_PACKS_2")}`,
      L("MENUS_AND_LOADS_THEM_AND_ADDS_THEIR"),
    ) +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_HEIRLOOMS")}</div>` +
    modRow(
      "keepHeirloom",
      "heirloom/ui-multiPurposeHeirloomIcon.png",
      L("MENUS_AND_KEEP_HEIRLOOM_BUTTON"),
      L("MENUS_AND_THE_FIND_HEIRLOOM_BUTTON_STAYS"),
    ) +
    `<div class="sec">${FL_I18N.L("SPEND_EVENTS_GAMBLING")}</div>` +
    modRow(
      "goldenNeko",
      "casino/neko.png",
      L("PERK_NEKO"),
      L("MENUS_AND_LUCK_AT_GAMBLING_20_BIGGER"),
    ) +
    `<div class="sec">${FL_I18N.L("AVATAR_AND_JOBS")}</div>` +
    modRow(
      "expandedJobs",
      "emoji/1f354.png",
      L("MENUS_AND_EXPANDED_JOB_PACK"),
      L("MENUS_AND_RESTAURANT_JOBS_BIG_EMPLOYERS_IN"),
    ) +
    modRow(
      "painting",
      "art/ui-palette.png",
      FL_I18N.L("AVATAR_AND_PAINTING"),
      L("MENUS_AND_PAINT_EXHIBIT_AND_SELL_YOUR"),
    ) +
    modRow(
      "strictMajors",
      "edu/university.png",
      L("MENUS_AND_STRICT_MAJORS"),
      "Degree jobs only accept their main major (e.g. Accountant = Accounting), not the alternative majors players have reported",
    ) +
    modRow(
      "easyJobs",
      "emoji/1f4bc.png",
      L("MENUS_AND_SKIP_JOB_REQUIREMENTS"),
      L("MENUS_AND_APPLY_FOR_ANY_JOB_WITHOUT"),
    ) +
    `<div class="sec">${FL_I18N.L("MENUS_AND_CARS")}</div>` +
    modRow(
      "accurateCars",
      "cars/suv-red.png",
      L("MENUS_AND_ACCURATE_CAR_PRICES"),
      "Real-world prices for every car; worn-out cars sell for less",
    ) +
    modRow(
      "extendedCars",
      "cars/tesla-model-s.png",
      L("MENUS_AND_EXTENDED_CARS"),
      L("MENUS_AND_ADDS_CUSTOM_CARS_LIKE_THE"),
    ) +
    `<div class="sec">${FL_I18N.L("FAMILY_TREE_LIFE_STORY")}</div>` +
    modRow(
      "showYear",
      "emoji/1f4c5.png",
      L("MENUS_AND_SHOW_YEAR"),
      L("MENUS_AND_SHOW_THE_CALENDAR_YEAR_NEXT"),
    ) +
    `<div class="sec">${FL_I18N.L("KID_EVENTS_FAMILY")}</div>` +
    modRow(
      "extFamily",
      "emoji/1f46a.png",
      L("MENUS_AND_EXTENDED_FAMILY"),
      L("MENUS_AND_GRANDPARENTS_AUNTS_UNCLES_COUSINS_150"),
    ) +
    modRow(
      "familyTree",
      "emoji/1f333.png",
      L("LIFE_AND_FAMILY_TREE"),
      L("MENUS_AND_VIEW_FAMILY_TREE_IN_ASSETS"),
    ) +
    modRow(
      "lateAncestors",
      "ui/skull-and-bones.png",
      FL_I18N.L("GAME_HTML_ANCESTORS"),
      L("MENUS_AND_SHOW_YOUR_LATE_GREAT_ANCESTORS"),
    ) +
    modRow(
      "famousLife",
      "emoji/1f31f.png",
      L("MENUS_AND_BE_BORN_INTO_A_FAMOUS"),
      L("MENUS_AND_YOUR_PARENTS_RELATIVES_CAN_BE"),
    ) +
    modRow(
      "birthTraits",
      "genes/heterochromia.png",
      L("MENUS_AND_BIRTH_TRAITS"),
      L("MENUS_AND_BE_BORN_WITH_RARE_GENES"),
    ) +
    modRow(
      "showMoney",
      "act/lottery.png",
      L("MENUS_AND_SHOW_THEIR_MONEY"),
      L("MENUS_AND_PROFILES_SHOW_EXACTLY_HOW_MUCH"),
    ) +
    modRow(
      "unlimitedGive",
      "rel/givemoney.png",
      L("MENUS_AND_UNLIMITED_GIVE_MONEY"),
      L("MENUS_AND_GIVE_MONEY_HAS_NO_10"),
    ) +
    modRow(
      "infiniteLovers",
      "love/date.png",
      L("MENUS_AND_INFINITE_LOVERS"),
      L("MENUS_AND_DATE_AS_MANY_PEOPLE_AS"),
    ) +
    `<div class="sec">${FL_I18N.L("AVATAR_AND_MILITARY")}</div>` +
    modRow(
      "militaryExpanded",
      "mil/x-combat-helmet.png",
      L("MENUS_AND_MILITARY_EXPANDED"),
      L("MENUS_AND_MOS_CAREERS_SNIPER_MEDIC_PILOT"),
    ) +
    modRow(
      "battleScars",
      "emoji/1fa79.png",
      L("MENUS_AND_BATTLE_SCARS"),
      L("MENUS_AND_WITH_MILITARY_EXPANDED_SOME_ARMY"),
    ) +
    modRow(
      "warReunion",
      "mil/medal-military.png",
      L("MENUS_AND_WAR_REUNIONS"),
      L("MENUS_AND_VETERANS_GET_INVITED_TO_WAR"),
    ) +
    modRow(
      "showMedals",
      "mil/medal-first.png",
      L("MENUS_AND_MEDALS_IN_ASSETS"),
      L("MENUS_AND_SHOW_EVERY_MILITARY_MEDAL_YOU"),
    ) +
    (WS_SHOW_PAPAL
      ? `<div class="sec">${FL_I18N.L("MENUS_AND_RELIGION")}</div>` +
        modRow(
          "papal",
          "church/b-church.png",
          L("MENUS_AND_PAPAL_CAREER_EXPANSION"),
          L("MENUS_AND_FOLLOW_A_CAREER_IN_THE"),
        )
      : "") +
    `<div class="sec">${FL_I18N.L("SETUP_AND_CRIME")}</div>` +
    modRow("crimeDrugs", "crime/pill.png", L("CRIME_AND_SELL_DRUGS"), L("MENUS_AND_ADDS_SELL_DRUGS_TO_ACTIVITIES")) +
    modRow(
      "infiniteGTA",
      "crime/car-front.png",
      L("MENUS_AND_UNLIMITED_CAR_THEFT"),
      L("MENUS_AND_STEAL_AS_MANY_CARS_AS"),
    ) +
    modRow(
      "neverCaught",
      "crime/knife.png",
      FL_I18N.L("MENUS_AND_UNTOUCHABLE"),
      L("MENUS_AND_YOU_NEVER_GET_CAUGHT_FOR"),
    ) +
    modRow(
      "alwaysWinCourt",
      "prison/gavel.png",
      L("MENUS_AND_ALWAYS_WIN_IN_COURT"),
      L("MENUS_AND_EVERY_COURT_CASE_ENDS_IN"),
    ) +
    modRow(
      "infamousKillers",
      "emoji/1f4f0.png",
      L("MENUS_AND_INFAMOUS_KILLERS"),
      L("MENUS_AND_GOING_TO_PRISON_FOR_MURDER"),
    ) +
    `<div class="sec">${FL_I18N.L("SETUP_AND_MENTAL_HEALTH")}</div>` +
    modRow(
      "noMentalHealth",
      "emoji/1f9e0.png",
      L("MENUS_AND_DISABLE_MENTAL_HEALTH_INSANITY"),
      L("MENUS_AND_TURNS_OFF_THE_MENTAL_HEALTH"),
    ) +
    `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_PETS")}</div>` +
    modRow(
      "exoticMarket",
      "pets/ui-exoticpet.png",
      L("22B_NIGHTLIFE_EXOTIC_ANIMAL_MARKET"),
      L("MENUS_AND_SEE_EVERY_EXOTIC_ANIMAL_AT"),
    ) +
    modRow(
      "petDiseases",
      "pets/ui-vet.png",
      L("MENUS_AND_EXPANDED_PET_DISEASES"),
      L("MENUS_AND_OVER_100_SPECIES_SPECIFIC_ILLNESSES"),
    ) +
    modRow(
      "petSymptomPopups",
      "emoji/1f4cb.png",
      L("MENUS_AND_PET_SYMPTOM_ALERTS"),
      L("MENUS_AND_WHEN_A_PET_SHOWS_SIGNS"),
    ) +
    `<div class="sec">${FL_I18N.L("LIFE_EVENTS_LOOKS")}</div>` +
    modRow(
      "modHair",
      "emoji/1f308.png",
      L("MENUS_AND_HAIR_CUSTOMIZATION"),
      L("MENUS_AND_ANY_HAIRSTYLE_COLOR_PLUS_RAINBOW"),
    ) +
    modRow(
      "hairPack",
      "emoji/1f487.png",
      L("MENUS_AND_HAIR_PACK"),
      L("MENUS_AND_61_NEW_HAIRSTYLES_HIP_HOP"),
    ) +
    modRow(
      "gangTats",
      "tattoo/teardrop.png",
      L("MENUS_AND_COMPTON_VARRIO_LOCOS_38ST_GANG"),
      L("MENUS_AND_GANG_FACE_TATTOOS_FOREHEAD_LETTERING"),
    ) +
    modRow(
      "pardinosTats",
      "tattoo/teardrop.png",
      L("AVATAR_AND_BARRIO_LOS_PARDINOS_13"),
      L("MENUS_AND_GANG_FACE_TATTOOS_BLP_TRECE"),
    ) +
    modRow(
      "bloodelTats",
      "tattoo/teardrop.png",
      L("AVATAR_AND_BLOODEL_STREET_PIRU"),
      L("MENUS_AND_GANG_FACE_TATTOOS_BLOODEL_STREET"),
    ) +
    modRow(
      "modSkin",
      "emoji/270b.png",
      L("MENUS_AND_SKIN_CUSTOMIZATION"),
      L("MENUS_AND_SKIN_EYE_COLOR_PLUS_RAINBOW"),
    ) +
    modRow(
      "allAccessories",
      "emoji/1f576-fe0f.png",
      L("MENUS_AND_UNLOCK_ALL_HATS_SUNGLASSES"),
      L("MENUS_AND_WEAR_ANY_HAT_CROWN_OR"),
    ) +
    `<div class="sec">${FL_I18N.L("MENUS_AND_THEMES")}</div>` +
    modRow(
      "allThemes",
      "menu/moon-crescent.png",
      L("MENUS_AND_UNLOCK_ALL_THEMES"),
      L("MENUS_AND_USE_EVERY_THEME_IN_MAIN"),
    ) +
    (WS_SHOW_SOURCE
      ? `<div class="sec">${FL_I18N.L("MENUS_AND_MAKE_YOUR_OWN")}</div><a class="row" id="ghMods" href="${GITHUB_URL}" target="_blank" rel="noopener" style="text-decoration:none;height:auto;min-height:76px;padding-top:12px;padding-bottom:12px"><svg viewBox="0 0 16 16" width="38" height="38" style="flex:none;margin:0 4px"><path fill="#181717" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg><div class="t"><b>${FL_I18N.L("MENUS_AND_MAKE_YOUR_OWN_MODS")}</b><span>${FL_I18N.L("MENUS_AND_BITLIFE_IS_A_FULLY_RECODED")}</span></div>${CHEV}</a>`
      : "");
  sList.querySelectorAll("[data-mod]").forEach(
    (row) =>
      (row.onclick = () => {
        const modName = row.dataset.mod;
        mods[modName] = !mods[modName];
        saveMods();
        row.querySelector(".ck").src = modBox(mods[modName]);
        if (modName === "keepHeirloom") {
          syncHeirBtn();
        }
        if (modName === "allThemes") {
          applyTheme(liveTheme());
          sList.querySelectorAll("[data-mod]").forEach((input) => {
            input.querySelector(".ck").src = modBox(mods[input.dataset.mod]);
          });
        }
        if (modName === "birthTraits") {
          btShow = mods[modName];
          if (btShow) {
            try {
              ftInheritAll(ftSetup(), ftCtx());
            } catch (acc) {}
            revealGenes(false);
          }
          renderStats();
          renderAvatar();
        }
        if (modName === "accurateCars" || modName === "extendedCars") {
          restockCars();
        }
        if (modName === "papal" && window.PAPAL) {
          PAPAL.toggled(mods[modName]);
        }
        if (!mods[modName] && modName === "modHair") {
          Object.assign(state.mod, {
            style: null,
            xHair: null,
            effect: "none",
            color: null,
          });
        }
        if (!mods[modName] && modName === "modSkin") {
          Object.assign(state.mod, {
            eyeColor: null,
            skinColor: null,
            eyeFx: "none",
            skinFx: "none",
          });
        }
        if (!mods[modName] && modName === "allAccessories") {
          for (const accKey in FREE_ACC) {
            const accItem =
              state.acc[accKey] && ACCESSORIES[accKey].find((piece) => piece.id === state.acc[accKey]);
            if (accItem && !accUnlocked(accKey, accItem)) {
              state.acc[accKey] = null;
            }
          }
        }
        if (
          /^(modHair|hairPack|gangTats|pardinosTats|bloodelTats|modSkin|allAccessories|militaryExpanded|battleScars)$/.test(
            modName,
          )
        ) {
          renderAvatar();
        }
      }),
  );
  sList.scrollTop = 0;
}

// =================================================================================================
// 7. FAMILY TREE SCREEN
// =================================================================================================
const ftWrap = document.getElementById("ftWrap");
const ftTree = document.getElementById("ftTree");
const ftScroll = document.getElementById("ftScroll");
function dragScrollX(scroller) {
  let start = null;
  let dragging = false;
  scroller.addEventListener("pointerdown", (downEv) => {
    if (downEv.pointerType === "mouse" && downEv.button === 0) {
      start = {
        x: downEv.clientX,
        left: scroller.scrollLeft,
      };
      dragging = false;
    }
  });
  window.addEventListener("pointermove", (moveEv) => {
    if (!start) {
      return;
    }
    const shift = moveEv.clientX - start.x;
    if (Math.abs(shift) > 5) {
      dragging = true;
      scroller.classList.add("dragging");
    }
    if (dragging) {
      scroller.scrollLeft = start.left - shift;
    }
  });
  window.addEventListener("pointerup", () => {
    start = null;
    setTimeout(() => scroller.classList.remove("dragging"), 0);
  });
  scroller.addEventListener(
    "click",
    (stopEv) => {
      if (dragging) {
        stopEv.stopPropagation();
        stopEv.preventDefault();
        dragging = false;
      }
    },
    true,
  );
  scroller.addEventListener(
    "wheel",
    (wheelEv) => {
      if (!(scroller.scrollWidth <= scroller.clientWidth) && !!wheelEv.deltaY && !wheelEv.deltaX) {
        scroller.scrollLeft += wheelEv.deltaY;
        wheelEv.preventDefault();
      }
    },
    {
      passive: false,
    },
  );
}
dragScrollX(document.getElementById("ftTraits"));
const ftPop = document.getElementById("ftPop");
const ftDlg = document.getElementById("ftDlg");
document.getElementById("ftBack").innerHTML = BACK_ICON;
document.getElementById("ftBack").onclick = () => {
  play("choice");
  ftPop.classList.remove("open");
  ftWrap.classList.remove("open");
  document.getElementById("glWrap").classList.remove("open");
};
ftPop.onclick = (tapEv) => {
  if (tapEv.target === ftPop) {
    ftPop.classList.remove("open");
  }
};
/** Old-fashioned first names, used for people born before 1935. */
const FT_OLD_NAMES = {
  m: [
    FL_I18N.L("MENUS_AND_EZEKIEL"),
    FL_I18N.L("MENUS_AND_BARTHOLOMEW"),
    FL_I18N.L("MENUS_AND_CORNELIUS"),
    FL_I18N.L("BUSINESSES_AND_SILAS"),
    FL_I18N.L("MENUS_AND_AMBROSE"),
    FL_I18N.L("MENUS_AND_THADDEUS"),
    FL_I18N.L("BUSINESSES_AND_HORACE"),
    FL_I18N.L("BUSINESSES_AND_ELIJAH"),
    FL_I18N.L("BUSINESSES_AND_JOSIAH"),
    FL_I18N.L("MENUS_AND_AUGUSTUS"),
    FL_I18N.L("MENUS_AND_CLARENCE"),
    FL_I18N.L("MENUS_AND_MORTIMER"),
    FL_I18N.L("MENUS_AND_ARCHIBALD"),
    FL_I18N.L("MENUS_AND_WILBUR"),
    FL_I18N.L("MENUS_AND_OTIS"),
    FL_I18N.L("MENUS_AND_VIRGIL"),
    FL_I18N.L("MENUS_AND_JEDEDIAH"),
    FL_I18N.L("MENUS_AND_LEOPOLD"),
    FL_I18N.L("MENUS_AND_RUFUS"),
    FL_I18N.L("MENUS_AND_EDMUND"),
    FL_I18N.L("MENUS_AND_HAROLD"),
    FL_I18N.L("BUSINESSES_AND_WALTER"),
    FL_I18N.L("MARKET_HORSES_CHESTER"),
    FL_I18N.L("MENUS_AND_ERNEST"),
  ],
  f: [
    FL_I18N.L("MENUS_AND_MILDRED"),
    FL_I18N.L("BUSINESSES_AND_AGNES"),
    FL_I18N.L("MENUS_AND_GERTRUDE"),
    FL_I18N.L("MENUS_AND_BEATRICE"),
    FL_I18N.L("MENUS_AND_ELEANOR"),
    FL_I18N.L("MENUS_AND_FLORENCE"),
    FL_I18N.L("BUSINESSES_AND_HARRIET"),
    FL_I18N.L("MENUS_AND_JOSEPHINE"),
    FL_I18N.L("MENUS_AND_CLEMENTINE"),
    FL_I18N.L("BUSINESSES_AND_EDITH"),
    FL_I18N.L("MENUS_AND_MABEL"),
    FL_I18N.L("BUSINESSES_AND_IDA"),
    FL_I18N.L("ACCOUNT_MARKET_OPAL"),
    FL_I18N.L("MENUS_AND_WINIFRED"),
    FL_I18N.L("MENUS_AND_CORDELIA"),
    FL_I18N.L("MENUS_AND_PRUDENCE"),
    FL_I18N.L("MENUS_AND_HENRIETTA"),
    FL_I18N.L("BUSINESSES_AND_LOUISA"),
    FL_I18N.L("MENUS_AND_MATILDA"),
    FL_I18N.L("MENUS_AND_DOROTHY"),
    FL_I18N.L("HAIR_AND_VIOLET"),
    FL_I18N.L("HAIR_AND_HAZEL"),
    FL_I18N.L("MENUS_AND_ETHEL"),
    FL_I18N.L("MENUS_AND_ROSALIND"),
  ],
};

// =================================================================================================
// 8. FAMILY TREE NAMES AND ANCESTORS
// =================================================================================================
const ftNow = () => state.birthYear + state.age;
const ftName = (gender, year) => (year < 1935 && chance(0.65) ? any(FT_OLD_NAMES[gender]) : uname(gender));
const ftAn = (word) => (/^[aeiou]/i.test(word) ? "an " : "a ") + word;
const ftCountryName = (code) => (COUNTRIES[code] || [code])[0];
function ftAnc(sex, last, birth, country, end) {
  const now = ftNow();
  let life = Math.max(rint(46, 97), end - birth + rint(1, 30));
  if (birth + life > now && now - birth > 96) {
    life = Math.max(end - birth + 1, now - birth - rint(1, 25));
  }
  return {
    anc: true,
    g: sex,
    first: ftName(sex, birth),
    last: last,
    born: birth,
    life: life,
    country: country,
    look: randomLook(sex, 70),
  };
}
function ftLine(anc, parentYear, lastName, limit, hasSurname) {
  const out = [];
  for (let step = 0; step < limit; step++) {
    const early = parentYear - rint(22, 38);
    const late = Math.min(parentYear - 17, early + rint(-7, 3));
    const moved = chance(0.2)
      ? any(Object.keys(COUNTRIES).filter((countryCode) => countryCode !== lastName))
      : null;
    const moveTo = moved || lastName;
    const maidenName = hasSurname ? SURNAME : ulast();
    const dad = ftAnc("m", maidenName, early, moveTo, parentYear);
    const mom = ftAnc("f", maidenName, late, moveTo, parentYear);
    mom.maiden = ulast();
    dad.spouseOf = mom;
    mom.spouseOf = dad;
    if (moved) {
      dad.movedTo = mom.movedTo = lastName;
    }
    if (!hasSurname && anc.anc) {
      anc.maiden = maidenName;
    }
    out.push([dad, mom]);
    anc = hasSurname ? dad : mom;
    parentYear = hasSurname ? early : late;
    lastName = moveTo;
  }
  return out;
}
const ftBornOf = (person) =>
  person.anc
    ? person.born
    : person.ageAtBirth != null
      ? state.birthYear - person.ageAtBirth
      : state.birthYear - person.ageOffset;
function ftExtend(tree) {
  tree.cave ??= ftCaveClan();
  while (
    tree.p.length < 7 &&
    Math.max(
      ...[tree.p, tree.m].map((list) => Math.min(...list[list.length - 1].map((ancestor) => ancestor.born))),
    ) >= 1800
  ) {
    const dadLast = tree.p[tree.p.length - 1];
    const momLast = tree.m[tree.m.length - 1];
    tree.p.push(...ftLine(dadLast[0], dadLast[0].born, dadLast[0].country, 1, true));
    tree.m.push(...ftLine(momLast[1], momLast[1].born, momLast[1].country, 1, false));
  }
}

// =================================================================================================
// 9. ROYAL FAMILIES
// =================================================================================================
function ftRoyalDynasty(tree) {
  const royal = state.royal;
  if (!royal || !tree.p.length) {
    return;
  }
  if (tree.royalDone) {
    for (const royInfo of [...tree.p.flat(), ...tree.gp]) {
      if (royInfo && royInfo.royal && royInfo.royal.worth == null) {
        royInfo.royal.worth =
          Math.round((ROY_RANKS[royInfo.royal.rank].pay * rint(18, 90)) / 100000) * 100000;
      }
    }
    return ftRoyalSync(tree);
  }
  tree.royalDone = true;
  const rank = royal.rank === "prince" || royal.rank === "monarch" ? "monarch" : royal.rank;
  const country = (COUNTRIES[state.country] || [""])[0];
  const place =
    rank === "monarch"
      ? state.country === "gb"
        ? FL_I18N.L("MENUS_AND_ENGLAND")
        : /^(United|Netherlands)/.test(country)
          ? `the ${country}`
          : country
      : royal.place;
  const pick = rint(Math.min(1, tree.p.length - 1), Math.min(4, tree.p.length - 1));
  const ordinal = (num) =>
    num +
    (num % 100 >= 11 && num % 100 <= 13
      ? "th"
      : {
          1: "st",
          2: "nd",
          3: "rd",
        }[num % 10] || "th");
  const payNow = () => Math.round((ROY_RANKS[rank].pay * rint(18, 90)) / 100000) * 100000;
  const addRoyal = (anc, sex, nth, isMarried, skip) => {
    if (
      anc &&
      ((anc.royal = {
        rank: rank,
        nth: nth,
        consort: !!isMarried,
        founder: !!skip,
        place: place,
        worth: payNow(),
        title: isMarried
          ? L("MENUS_AND_OF_CONSORT", { ROY_WORD: royWord(rank, sex), PLACE: place })
          : `${ordinal(nth)} ${royWord(rank, sex)} of ${place}`,
      }),
      anc.look && (anc.look.crown = royCrown(rank, sex)),
      !anc.anc)
    ) {
      const stats = profileOf(anc, ftYears(anc)[1] - ftYears(anc)[0]);
      stats.money = Math.max(stats.money, anc.royal.worth);
      stats.job = FL_I18N.L("TIMBER_METALS_ROYALTY");
    }
  };
  for (let idx = pick, gen = 1; idx >= 0; idx--, gen++) {
    const [paternal, maternal] = tree.p[idx];
    addRoyal(paternal, "m", gen, false, idx === pick);
    addRoyal(maternal, "f", gen, true);
  }
  tree.p[pick][0].royal.founded = tree.p[pick][0].born + rint(22, 40);
  addRoyal(tree.gp[0], "m", pick + 2);
  addRoyal(tree.gp[1], "f", pick + 2, true);
  const father = state.parents.find((person) => person.role === "Father");
  const mother = state.parents.find((person) => person.role === "Mother");
  if (father && father.royal) {
    Object.assign(
      father.royal,
      {
        nth: pick + 3,
        place: place,
      },
      father.royal.rank === rank
        ? {
            title: `${ordinal(pick + 3)} ${royWord(rank, "m")} of ${place}`,
          }
        : {},
    );
  }
  if (mother && mother.royal) {
    Object.assign(mother.royal, {
      nth: pick + 3,
      consort: true,
      place: place,
    });
  }
  for (const who of [father, mother]) {
    if (who && who.royal) {
      who.royal.worth = payNow();
      const prof = profileOf(who, who.ageAtBirth + state.age);
      prof.money = Math.max(prof.money, who.royal.worth);
    }
  }
  royal.dynasty = {
    nth: pick + 4,
    rank: rank,
    place: place,
  };
  ftRoyalSync(tree);
}
function ftRoyalSync(tree) {
  const fatherR = state.parents.find((isFatherRel) => isFatherRel.role === "Father");
  const motherR = state.parents.find((isMotherRel) => isMotherRel.role === "Mother");
  const siblings = state.family.filter((sibling) => sibling.kind === "sibling" && sibling.royal);
  const pairs = [
    [tree.gp[0], tree.gp[1]],
    [tree.gp[2], tree.gp[3]],
    [fatherR, motherR],
    ...tree.p,
    ...tree.m,
  ];
  const royalOf = (other) => {
    for (const [left, right] of pairs) {
      if (left === other) {
        return right;
      }
      if (right === other) {
        return left;
      }
    }
    return other.spouseOf || null;
  };
  for (const subject of [...tree.p.flat(), ...tree.m.flat(), ...tree.gp, fatherR, motherR, ...siblings]) {
    if (!subject || !subject.royal) {
      continue;
    }
    const sexOf = subject.g || subject.gender || "m";
    const roy = subject.royal;
    const [startYr, endYr] = ftYears(subject);
    if (roy.worth == null) {
      roy.worth = Math.round((ROY_RANKS[roy.rank].pay * rint(18, 90)) / 100000) * 100000;
    }
    if (!subject.anc) {
      const profile = profileOf(subject, endYr - startYr);
      profile.money = Math.max(profile.money, roy.worth);
      profile.job = FL_I18N.L("TIMBER_METALS_ROYALTY");
      const royalRel = royalOf(subject);
      if (royalRel && royalRel.royal) {
        profile.marital = royalRel.dead
          ? FL_I18N.L("HOUSING_CARS_WIDOWED")
          : L("MENUS_AND_MARRIED_TO", { ROY_WORD: royWord(royalRel.royal.rank, royalRel.g || royalRel.gender), FIRST: royalRel.first });
      }
    }
    if (!subject.famous) {
      const title = royWord(roy.rank, sexOf);
      const text = roy.consort
        ? L("MENUS_AND_CONSORT_OF", { VALUE: roy.rank === "monarch" ? FL_I18N.L("SETUP_AND_QUEEN") : title, PLACE: roy.place })
        : roy.title;
      const year = Math.min(endYr - 1, startYr + (roy.consort ? rint(20, 30) : rint(24, 44)));
      const pro = {
        He: sexOf === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He",
        his: sexOf === "f" ? "her" : "his",
        him: sexOf === "f" ? "her" : "him",
      };
      subject.famous = {
        t: roy.consort ? FL_I18N.L("MENUS_AND_CONSORT", { VALUE: roy.rank === "monarch" ? FL_I18N.L("SETUP_AND_QUEEN") : title }) : title,
        ico: "1f451",
        year: year,
        royal: true,
        stars: roy.rank === "monarch" ? 5 : roy.rank === "prince" || roy.rank === "duke" ? 4 : 3,
        hl: roy.founder
          ? L("MENUS_AND_FOUNDED_THE_ROYAL_LINE_AS", { TITLE: roy.title })
          : roy.consort
            ? L("MENUS_AND_MARRIED_INTO_THE_ROYAL_FAMILY", { TEXT: text })
            : L("MENUS_AND_REIGNED_AS_THE", { TITLE: roy.title }),
        story: [
          roy.founder
            ? L("MENUS_AND_IN_BECAME_THE_VERY_FIRST", { YEAR: year, FIRST: subject.first, TITLE: title, PLACE: roy.place, SURNAME: SURNAME })
            : roy.consort
              ? L("MENUS_AND_MARRIED_INTO_THE_ROYAL_FAMILY_2", { FIRST: subject.first, YEAR: year, HIS: pro.his, TEXT: text })
              : L("MENUS_AND_INHERITED_THE_TITLE_IN_AND", { FIRST: subject.first, YEAR: year, TITLE: roy.title }),
          L("MENUS_AND_WAS_ONE_OF_THE_MOST", { HE: pro.He, PLACE: roy.rank === "monarch" ? roy.place : L("MENUS_AND_THE_KINGDOM"), HIS: pro.his, VALUE: roy.rank === "monarch" ? L("MENUS_AND_COINS_STAMPS_AND_BANKNOTES") : L("MENUS_AND_THE_WALLS_OF_EVERY_GRAND") }),
        ],
        feats: [
          roy.consort
            ? FL_I18N.L("MENUS_AND_ROYAL_WEDDING_WATCHED_BY") + (roy.rank === "monarch" ? L("MENUS_AND_THE_WHOLE_NATION") : "thousands")
            : L("MENUS_AND_CROWNED_IN", { YEAR: year }),
          L("MENUS_AND_A_FORTUNE_OF", { USD: usd(roy.worth) }),
          roy.rank === "monarch" ? L("MENUS_AND_HEAD_OF_STATE") : L("MENUS_AND_MEMBER_OF_THE_NOBILITY"),
        ],
        legacy: L("MENUS_AND_IS_STILL_KEPT_IN_THE", { HIS: pro.His, VALUE: roy.consort ? "tiara" : "crown" }),
      };
    }
  }
}
function ftSetup() {
  if (state.ft) {
    ftExtend(state.ft);
    ftRoyalDynasty(state.ft);
    return state.ft;
  }
  const grands = state.family.filter((rel) => rel.kind === "grandparent");
  const fatherRel = state.parents.find((isFather) => isFather.role === "Father");
  const motherRel = state.parents.find((isMother) => isMother.role === "Mother");
  const matLast = (grands[2] || grands[3] || {}).last || ulast();
  const slots = [0, 1, 2, 3].map((index) => {
    if (grands[index]) {
      return grands[index];
    }
    const sexOfKid = index % 2 ? "f" : "m";
    const birth = ftBornOf(index < 2 ? fatherRel : motherRel);
    const ageAt = birth - rint(22, 36);
    const life = ftAnc(sexOfKid, index < 2 ? SURNAME : matLast, ageAt, state.country, birth);
    life.life = Math.max(birth - ageAt + 5, state.birthYear - ageAt - rint(1, 12));
    return life;
  });
  const paternalLine = ftLine(slots[0], ftBornOf(slots[0]), state.country, 3, true);
  const maternalLine = ftLine(slots[3], ftBornOf(slots[3]), state.country, 3, false);
  state.ft = {
    gp: slots,
    p: paternalLine,
    m: maternalLine,
    matLast: matLast,
  };
  ftExtend(state.ft);
  ftRoyalDynasty(state.ft);
  const everyone = [...paternalLine.flat(), ...maternalLine.flat()];
  for (let tries = 0; tries < 20; tries++) {
    const candidate = any(everyone);
    const fame = ftFame(candidate);
    if (fame) {
      candidate.famous = fame;
      break;
    }
  }
  return state.ft;
}

// =================================================================================================
// 10. CAVE ANCESTORS
// =================================================================================================
const FT_CAVE_NAMES = {
  m: [FL_I18N.L("MENUS_AND_UGO"), FL_I18N.L("MENUS_AND_TOR"), FL_I18N.L("MENUS_AND_GRAK"), FL_I18N.L("MENUS_AND_BRU"), FL_I18N.L("MENUS_AND_KAEL"), FL_I18N.L("MENUS_AND_ROK"), FL_I18N.L("MENUS_AND_DAG"), FL_I18N.L("MENUS_AND_THOG"), FL_I18N.L("22B_NIGHTLIFE_ORO"), FL_I18N.L("MENUS_AND_BRAK"), FL_I18N.L("MENUS_AND_HUN"), FL_I18N.L("MENUS_AND_ZUG"), FL_I18N.L("MENUS_AND_ARN"), FL_I18N.L("MENUS_AND_GOR")],
  f: [
    FL_I18N.L("MENUS_AND_AYLA"),
    FL_I18N.L("MENUS_AND_EKI"),
    FL_I18N.L("MENUS_AND_NARA"),
    FL_I18N.L("MENUS_AND_SORA"),
    FL_I18N.L("MENUS_AND_MIRA"),
    FL_I18N.L("MENUS_AND_UNA"),
    FL_I18N.L("MENUS_AND_LIA"),
    FL_I18N.L("MENUS_AND_TALA"),
    FL_I18N.L("MENUS_AND_ENA"),
    FL_I18N.L("MENUS_AND_ISKA"),
    FL_I18N.L("MENUS_AND_REVA"),
    FL_I18N.L("MENUS_AND_OMA"),
    FL_I18N.L("MENUS_AND_KIRA"),
    FL_I18N.L("MENUS_AND_VESA"),
  ],
};
const FT_CAVE_PLACES = [
  L("MENUS_AND_THE_DORDOGNE_VALLEY_FRANCE"),
  L("MENUS_AND_THE_SWABIAN_JURA_GERMANY"),
  L("MENUS_AND_THE_ALTAI_MOUNTAINS_SIBERIA"),
  L("MENUS_AND_THE_ZAGROS_MOUNTAINS_IRAN"),
  L("MENUS_AND_THE_GREAT_RIFT_VALLEY_EAST"),
  L("MENUS_AND_THE_CANTABRIAN_COAST_SPAIN"),
  L("MENUS_AND_THE_CARPATHIAN_MOUNTAINS_ROMANIA"),
];
function ftCaveCause(age, sex) {
  return any(
    age < 3
      ? [
          L("MENUS_AND_A_FEVER_IN_THE_FIRST"),
          L("MENUS_AND_AN_INFECTION"),
          L("MENUS_AND_THE_BITTER_COLD_OF_AN"),
          L("MENUS_AND_HUNGER_IN_A_WINTER_WHEN"),
        ]
      : age < 14
        ? [
            L("MENUS_AND_A_WOLF_ATTACK_WHILE_GATHERING"),
            L("MENUS_AND_FALLING_FROM_THE_ROCKS_ABOVE"),
            L("MENUS_AND_DROWNING_WHILE_FISHING_IN_THE"),
            L("MENUS_AND_A_FEVER_NO_HERB_COULD"),
            L("MENUS_AND_EATING_POISONOUS_MUSHROOMS"),
            L("MENUS_AND_A_VIPER_BITE"),
            L("MENUS_AND_A_HYENA_ATTACK_NEAR_THE"),
          ]
        : age < 40
          ? [
              L("MENUS_AND_BEING_TRAMPLED_BY_A_WOOLLY"),
              L("MENUS_AND_A_CAVE_BEAR_ATTACK"),
              L("MENUS_AND_A_SABER_TOOTHED_CAT_AMBUSH"),
              L("MENUS_AND_AN_INFECTED_SPEAR_WOUND"),
              L("MENUS_AND_A_FIGHT_WITH_A_RIVAL"),
              L("MENUS_AND_FALLING_THROUGH_THIN_ICE_ON"),
              L("MENUS_AND_FREEZING_IN_A_BLIZZARD_WHILE"),
              L("MENUS_AND_A_ROCKFALL_INSIDE_THE_CAVE"),
              L("MENUS_AND_AN_INFECTED_TOOTH"),
              L("MENUS_AND_STARVATION_DURING_A_HARSH_WINTER"),
              L("MENUS_AND_BEING_GORED_BY_A_WOOLLY"),
              ...(sex === "f" ? [L("MENUS_AND_COMPLICATIONS_IN_CHILDBIRTH"), L("MENUS_AND_COMPLICATIONS_IN_CHILDBIRTH")] : []),
            ]
          : [
              L("MENUS_AND_OLD_AGE_RARE_FOR_THE"),
              L("MENUS_AND_PNEUMONIA_IN_A_LONG_ICE"),
              L("MENUS_AND_A_BROKEN_HIP_THAT_NEVER"),
              L("MENUS_AND_A_FEVER_IN_THE_COLD"),
            ],
  );
}
function ftCaveClan() {
  const clan =
    any([FL_I18N.L("JOBS_AND_BEAR"), FL_I18N.L("JOBS_AND_RIVER"), FL_I18N.L("PETS_WOLF"), FL_I18N.L("MENUS_AND_MAMMOTH"), FL_I18N.L("ERA_ACTIVITIES_ELK"), FL_I18N.L("ERA_ACTIVITIES_RAVEN"), FL_I18N.L("SALON_SURGERY_FLINT"), FL_I18N.L("MILEV_RANGERS_FIRE"), L("MENUS_AND_CAVE_LION"), FL_I18N.L("MENUS_AND_REINDEER")]) +
    FL_I18N.L("MENUS_AND_CLAN");
  const place = any(FT_CAVE_PLACES);
  const taken = new Set();
  const pickPlace = (idx) => {
    let res;
    do {
      res = any(FT_CAVE_NAMES[idx]);
    } while (taken.has(res));
    taken.add(res);
    return res;
  };
  const mkCave = (gender, born, years) => ({
    anc: true,
    cave: true,
    g: gender,
    first: pickPlace(gender),
    last: "",
    clan: clan,
    where: place,
    born: born,
    life: years,
  });
  const elder = mkCave(any(["m", "f"]), -rint(39000, 43000), rint(44, 62));
  const dad = mkCave("m", elder.born + rint(16, 24), 0);
  const mom = mkCave("f", dad.born + rint(-4, 3), 0);
  const kids = [];
  const kidCount = rint(3, 5);
  let kidBorn = mom.born + rint(15, 19);
  for (let kid = 0; kid < kidCount; kid++) {
    const kidSex = any(["m", "f"]);
    const roll = Math.random();
    kids.push(
      mkCave(
        kidSex,
        kidBorn,
        roll < 0.35 ? rint(0, 2) : roll < 0.6 ? rint(3, 13) : roll < 0.9 ? rint(14, 34) : rint(35, 52),
      ),
    );
    kidBorn += rint(2, 4);
  }
  const heir = kids.find((adult) => adult.life >= 18) || kids[0];
  if (heir.life < 18) {
    heir.life = rint(18, 36);
  }
  heir.heir = true;
  const lastBorn = kids[kids.length - 1].born;
  dad.life = Math.max(lastBorn - dad.born + 1, chance(0.55) ? rint(24, 39) : rint(40, 56));
  mom.life = chance(0.3)
    ? lastBorn - mom.born
    : Math.max(lastBorn - mom.born + 1, chance(0.6) ? rint(24, 39) : rint(40, 52));
  for (const member of [elder, dad, ...kids]) {
    member.cause = ftCaveCause(member.life, member.g);
  }
  mom.cause =
    mom.born + mom.life === lastBorn
      ? L("MENUS_AND_COMPLICATIONS_GIVING_BIRTH_TO", { FIRST: kids[kids.length - 1].first })
      : ftCaveCause(mom.life, "f");
  dad.spouseOf = mom;
  mom.spouseOf = dad;
  dad.kidsCount = mom.kidsCount = kids.length;
  elder.kidsCount = rint(3, 7);
  for (const leader of kids) {
    leader.kidsCount = leader.heir ? rint(2, 5) : leader.life >= 20 ? rint(0, 3) : 0;
  }
  return {
    clan: clan,
    where: place,
    elder: elder,
    dad: dad,
    mom: mom,
    kids: kids,
  };
}

// =================================================================================================
// 11. FAMILY TREE PACKS AND PREPARATION
// =================================================================================================
const ftY = (yearNum) => (yearNum < 0 ? `${(-yearNum).toLocaleString("en-US")} BC` : `${yearNum}`);
const FT_PACK = {
  us: ["united_states"],
  gb: ["england", "scotland"],
  ie: ["ireland"],
  fr: ["france"],
  de: ["germany"],
  it: ["italy"],
  es: ["spain"],
  pt: ["portugal"],
  nl: ["netherlands"],
  se: ["sweden"],
  pl: ["poland"],
  ru: ["russia"],
  gr: ["greece"],
  tr: ["turkiye"],
  in: ["india_north", "india_south"],
  cn: ["china"],
  jp: ["japan"],
  kr: ["korea"],
  vn: ["vietnam"],
  ph: ["philippines"],
  ir: ["iran"],
  eg: ["egypt"],
  ma: ["morocco"],
  ng: ["nigeria_yoruba"],
  et: ["ethiopia"],
  br: ["brazil"],
  mx: ["mexico"],
  ar: ["argentina"],
  ht: ["haiti"],
  cu: ["cuba"],
  id: ["indonesia"],
};
const FT_PACK_CODE = Object.fromEntries(
  Object.entries(FT_PACK).flatMap(([pair, part]) => part.map((piece) => [piece, pair])),
);
const FT_PACK_SLUGS = Object.keys(FT_PACK_CODE);
const FT_FAME_LVL = {
  "town-famous": "Town-famous",
  "regionally famous": L("MENUS_AND_REGIONALLY_FAMOUS"),
  "nationally recognized": L("MENUS_AND_NATIONALLY_RECOGNIZED"),
  "internationally known": L("MENUS_AND_INTERNATIONALLY_KNOWN"),
};
const FT_FAME_ICO = {
  healthcare: "1f489",
  medicine: "1f489",
  commerce: "1f4b0",
  journalism: "1f4f0",
  "food craft": "1f36a",
  agriculture: "1f333",
  horticulture: "1f333",
  "maritime craft": "26f5",
  law: "2696-fe0f",
  education: "1f4d6",
  theater: "1f3ad",
  literature: "1f4d6",
  "public service": "1f3db-fe0f",
  technology: "1f4a1",
  architecture: "1f3db-fe0f",
  exploration: "1f5fa-fe0f",
  music: "1f3bb",
  publishing: "1f4f0",
  science: "1f52c",
  "visual arts": "1f3a8",
  craftsmanship: "1f528",
  scholarship: "1f393",
  engineering: "2699-fe0f",
};
const ftCap = (word) => (word ? word[0].toUpperCase() + word.slice(1) : word);
const ftPackP = {};
const ftPackLoad = (packs) =>
  Promise.all(
    packs.map((pack) =>
      (window.FT1800 || {})[pack]
        ? null
        : (ftPackP[pack] ||= new Promise((done) => {
            const tag = document.createElement("script");
            tag.src = `family1800s/${pack}.js`;
            tag.charset = "utf-8";
            tag.onload = tag.onerror = () => done();
            document.head.append(tag);
          })),
    ),
  );
function ftPackText(person, txt) {
  const info = person.pack;
  if (info && txt) {
    txt = txt.split(`${info[1]} ${info[2]}`).join(`${person.first} ${person.last}`);
    if (person.g === "m" && person.last !== info[2]) {
      txt = txt.split(info[2]).join(person.last);
    }
    return txt.replace(/\b([Aa]) (?=[aeioAEIO])/g, "$1n ");
  } else {
    return txt;
  }
}
function ftPackSlots(tree) {
  const slotList = [];
  tree.gp.forEach((ancestor, which) => {
    if (ancestor.anc) {
      slotList.push([
        ancestor,
        which < 2 ? tree.parentsSrc?.[0] : tree.parentsSrc?.[1],
        null,
        which < 2 ? "P" : "M",
      ]);
    }
  });
  [
    [tree.p, 0, "P"],
    [tree.m, 1, "M"],
  ].forEach(([gens, hitSide, slot]) =>
    gens.forEach((sides, gap) => {
      const above = gap ? gens[gap - 1][hitSide] : tree.gp[hitSide ? 3 : 0];
      const down = gens[gap + 1] || null;
      sides.forEach((member) =>
        slotList.push([member, above, member === sides[hitSide] ? down : null, slot, sides]),
      );
    }),
  );
  return slotList.filter(([option]) => option.born >= 1800 && option.born <= 1899 && !option.famous);
}
function ftPrepare() {
  const ancTree = ftSetup();
  ancTree.parentsSrc = [
    state.parents.find((isFatherSlot) => isFatherSlot.role === "Father"),
    state.parents.find((isMotherSlot) => isMotherSlot.role === "Mother"),
  ];
  const todo = ftPackSlots(ancTree).filter(([entry]) => !entry.pack && !entry.packTried);
  if (todo.length) {
    ancTree.packLine ||= {};
    todo.forEach(([slug, , , which, hit]) => {
      const packKey = hit ? hit[0] : slug;
      packKey.packSlug ??= FT_PACK[packKey.country]
        ? any(FT_PACK[packKey.country])
        : (ancTree.packLine[which] ||= any(FT_PACK_SLUGS));
      slug.packSlug ??= packKey.packSlug;
    });
    return ftPackLoad([...new Set(todo.map(([slotOwner]) => slotOwner.packSlug))]).then(() => {
      const ids = new Set(
        ftPackSlots(ancTree)
          .filter(([slotItem]) => slotItem.pack)
          .map(([slotRow]) => slotRow.pack[0]),
      );
      for (const [prep, ancient, extra, sexM, okSex] of todo) {
        prep.packTried = true;
        const bornAge = ancient ? ftBornOf(ancient) : prep.born + 30;
        const sameLine = (row, gap) =>
          row[3] === prep.g &&
          !ids.has(row[0]) &&
          Math.abs(row[4] - prep.born) <= gap &&
          bornAge - row[4] >= 16 &&
          bornAge - row[4] <= 48 &&
          row[5] > bornAge;
        let pool = (window.FT1800 || {})[prep.packSlug] || [];
        let fits = pool.filter((packEntry) => sameLine(packEntry, 4));
        if (!fits.length) {
          fits = pool.filter((packEntry2) => sameLine(packEntry2, 10));
        }
        if (!fits.length) {
          continue;
        }
        const packPick = any(fits);
        ids.add(packPick[0]);
        prep.pack = packPick;
        prep.first = packPick[1];
        prep.born = packPick[4];
        prep.life = packPick[5] - packPick[4];
        prep.city = packPick[6];
        prep.job = ftCap(packPick[7]);
        prep.country = FT_PACK_CODE[prep.packSlug] || prep.country;
        delete prep.ftInfo;
        if (extra) {
          extra.forEach((kid) => {
            if (kid.anc) {
              kid.life = Math.max(kid.life, prep.born - kid.born + 1);
            }
          });
        }
        if (prep.g === "f") {
          prep.maiden = packPick[2];
        }
        if (sexM === "M" && prep.g === "m" && okSex) {
          okSex.forEach((sibling) => {
            sibling.last = packPick[2];
          });
          if (ancient && ancient.anc && ancient.g === "f") {
            ancient.maiden = packPick[2];
          }
        }
        const movedTo = ancient && ancient.anc ? ancient.country : state.country;
        if (prep.country !== movedTo) {
          prep.movedTo = movedTo;
        } else {
          delete prep.movedTo;
        }
        if (prep.milRolled) {
          delete prep.milRolled;
          delete prep.mil;
          if (prep.famous && prep.famous.milHero) {
            delete prep.famous;
          }
          if (prep.look) {
            delete prep.look.milHat;
            delete prep.look.milScar;
          }
        }
        const fameText = packPick[9];
        if (fameText === "nationally recognized" || fameText === "internationally known") {
          prep.famous = ftPackFame(prep, packPick);
        } else {
          prep.localFame = {
            level: fameText,
            reason: packPick[11],
            year: packPick[10],
            cat: packPick[8],
          };
        }
      }
      return ancTree;
    });
  } else {
    return Promise.resolve(ancTree);
  }
}
function ftPackFame(owner, fameRow) {
  const textOf = (txt) => ftPackText(owner, txt);
  return {
    t: ftCap(fameRow[7]),
    ico: FT_FAME_ICO[fameRow[8]] || "2b50",
    year: fameRow[10],
    stars: fameRow[9] === "internationally known" ? 5 : 4,
    pack: true,
    hl: `${FT_FAME_LVL[fameRow[9]]}: ${ftCap(fameRow[11])}`,
    story: [textOf(fameRow[16]), textOf(fameRow[17]), textOf(fameRow[18])],
    feats: [
      `${ftCap(fameRow[11])} (${fameRow[10]})`,
      `${FT_FAME_LVL[fameRow[9]]} in ${fameRow[8]}`,
      L("MENUS_AND_LEFT_BEHIND", { FAME_ROW: fameRow[12] }),
    ],
    legacy: textOf(fameRow[19]),
  };
}
setTimeout(() => {
  if (mods.familyTree) {
    ftPrepare().finally(() => {
      try {
        ftInheritAll(ftSetup(), ftCtx());
      } catch (err) {
        console.warn(err);
      }
    });
  }
}, 600);

// =================================================================================================
// 12. SAVING LIVES
// =================================================================================================
const LIVES_INDEX = "bitlifepp-lives-index";
const ACTIVE_KEY = "bitlifepp-active";
let lifeLive = !!PICK;
if (PICK) {
  state.lifeId = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  try {
    localStorage.setItem(ACTIVE_KEY, state.lifeId);
  } catch {}
}
const livesDb = () =>
  (livesDb.p ||= new Promise((resolve, fail) => {
    // [fix] a hung or blocked IndexedDB open used to leave the game hidden forever: give up after 5 s
    const timeout = setTimeout(() => {
      livesDb.p = null;
      fail(new Error(L("MENUS_AND_INDEXEDDB_TIMEOUT")));
    }, 5000);
    let req;
    try {
      req = indexedDB.open("bitlifepp", 1);
    } catch (err) {
      clearTimeout(timeout);
      livesDb.p = null;
      return fail(err);
    }
    req.onupgradeneeded = () =>
      req.result.createObjectStore("lives", {
        keyPath: "id",
      });
    req.onsuccess = () => {
      clearTimeout(timeout);
      return resolve(req.result);
    };
    req.onblocked = () => {
      clearTimeout(timeout);
      livesDb.p = null;
      return fail(new Error(L("MENUS_AND_INDEXEDDB_BLOCKED")));
    };
    req.onerror = () => {
      clearTimeout(timeout);
      livesDb.p = null;
      return fail(req.error);
    };
  }));
const dbDo = (txn, getStore) =>
  livesDb().then(
    (open) =>
      new Promise((onOk, onErr) => {
        const trx = open.transaction("lives", txn);
        const request = getStore(trx.objectStore("lives"));
        trx.oncomplete = () => onOk(request && request.result);
        trx.onerror = trx.onabort = () => onErr(trx.error);
      }),
  );
const livesIndex = () => {
  try {
    return JSON.parse(localStorage.getItem(LIVES_INDEX) || "[]");
  } catch {
    return [];
  }
};
const setLivesIndex = (list) => {
  try {
    localStorage.setItem(LIVES_INDEX, JSON.stringify(list));
  } catch {}
};
function lifeCopy(src) {
  const seen = new Map();
  const copy = {
    __isState: 1,
  };
  const walk = (node) => {
    if (node === state && node !== src) {
      return copy;
    }
    if (!node || typeof node != "object") {
      if (typeof node == "function") {
        return undefined;
      } else {
        return node;
      }
    }
    if (node instanceof Node) {
      return;
    }
    if (seen.has(node)) {
      return seen.get(node);
    }
    if (node instanceof Date) {
      return new Date(node);
    }
    if (node instanceof Set) {
      const setOut = new Set();
      seen.set(node, setOut);
      node.forEach((item) => setOut.add(walk(item)));
      return setOut;
    }
    if (node instanceof Map) {
      const mapOut = new Map();
      seen.set(node, mapOut);
      node.forEach((key, value) => mapOut.set(walk(value), walk(key)));
      return mapOut;
    }
    const clone = Array.isArray(node) ? [] : {};
    seen.set(node, clone);
    for (const prop of Object.keys(node)) {
      const copied = walk(node[prop]);
      if (copied !== undefined || Array.isArray(node)) {
        clone[prop] = copied;
      }
    }
    return clone;
  };
  return walk(src);
}
const lifeSummary = () => ({
  id: state.lifeId,
  first: state.first,
  last: SURNAME,
  g: PG(),
  age: state.age,
  country: state.country,
  look: {
    skin: state.look.skin,
    eyes: state.look.eyes,
    hair: state.look.hair,
    seed: state.look.seed,
    beard: state.look.beard || 0,
  },
  dead: !!state.dead,
  born: state.birthYear,
  money: state.money,
  savedAt: Date.now(),
});
let saving = null;
const lifeSig = () => {
  const html = log.innerHTML;
  let hash = 0;
  for (let start = Math.max(0, html.length - 4000); start < html.length; start++) {
    hash = (hash * 31 + html.charCodeAt(start)) | 0;
  }
  return [
    state.lifeId,
    html.length,
    hash,
    state.age,
    state.money,
    state.dead,
    JSON.stringify(state.stats),
    state.job && state.job.t,
    (state.family || []).length,
    (state.props || []).length,
    (state.lovers || []).length,
    (state.metals || []).length,
    state.first,
    state.country,
  ].join("|");
};
const lastSig = {};
function saveLife() {
  if (!lifeLive || !state.lifeId || window.blTabInactive || (window.blAccount && window.blAccount.locked)) {
    return Promise.resolve(false);
  } else {
    return (saving = (saving || Promise.resolve())
      .then(() => {
        const sig = lifeSig();
        const saved = livesIndex().find((x) => x.id === state.lifeId);
        const summary = lifeSummary();
        if (lastSig[state.lifeId] === sig && saved && saved.savedAt) {
          summary.savedAt = saved.savedAt;
        }
        lastSig[state.lifeId] = sig;
        const entry = {
          id: state.lifeId,
          state: lifeCopy(state),
          log: log.innerHTML,
          mods: {
            ...mods,
          },
          modsV: 4,
          ach: [...achSeen],
          surname: SURNAME,
          summary: summary,
        };
        return dbDo("readwrite", (database) => database.put(entry)).then(() => {
          const others = livesIndex().filter((rowItem) => rowItem.id !== entry.id);
          others.unshift(entry.summary);
          setLivesIndex(others);
          return true;
        });
      })
      .catch((err) => {
        console.warn("Could not save this life", err);
        return false;
      }));
  }
}

// =================================================================================================
// 13. SWITCHING TO ANOTHER PERSON
// =================================================================================================
function startNewLife() {
  openNewLifeMenu({
    closable: lifeLive && !state.dead,
  });
}
window.blSaveLife = saveLife;
window.blLifeStats = () => {
  if (!lifeLive || !state.lifeId || !COUNTRIES[state.country]) {
    return null;
  }
  const [countryName, countryInfo] = COUNTRIES[state.country];
  return {
    life_id: state.lifeId,
    name: `${state.first} ${SURNAME}`,
    country: state.country,
    city: `${state.city || countryInfo}, ${countryName}`,
    age: state.age,
    net_worth: Math.round(netWorth()) || 0,
    children: (state.family || []).filter((kind) => kind.kind === "child").length,
    lovers: (state.lovers || []).length + (state.exes || []).length,
  };
};
const lookOf = (look) =>
  look
    ? {
        ...look,
      }
    : null;
function relationOf(kind) {
  if (state.parents.includes(kind)) {
    return "parent";
  } else if (kind.kind === "child") {
    return "child";
  } else if (kind.kind === "sibling") {
    return "sibling";
  } else if ((state.lovers || []).includes(kind) || kind === state.spouse) {
    return "partner";
  } else {
    return "other";
  }
}
function switchToPerson(rel, age, { died: dead = false } = {}) {
  const ageNow = state.age;
  const kin = relationOf(rel);
  const otherParent = `${state.first} ${SURNAME}`;
  const gender = PG();
  const look = lookOf(state.look);
  const genderLabel = String(
    rel.g ||
      rel.gender ||
      rel.gLabel ||
      (/Mother|Daughter|Sister|Wife|Grandmother|Aunt/.test(rel.role || "") ? "f" : "m"),
  ).toLowerCase();
  const female = /^(f|female|girl|woman|transgender female)$/.test(genderLabel) ? "f" : "m";
  const last = rel.last || SURNAME;
  const full = `${rel.first} ${last}`;
  const relatives = {
    age: age,
    birthYear: state.birthYear + ageNow - age,
    parents: null,
    sibs: null,
    spouse: null,
    kids: null,
    money: 0,
    intro: [],
    notice: null,
    smarts: rel.smarts,
    looks: rel.looks,
  };
  const mkPerson = (src, surname) => ({
    g: src.g,
    first: src.first,
    last: src.last || surname,
    off: relAge(src) - age,
    look: src.look,
    rel: rint(50, 85),
    job: src.job || (src.prof && src.prof.job),
    edu: src.edu,
    prof: src.prof
      ? {
          ...src.prof,
        }
      : null,
  });
  const isMatch = (name) =>
    [state.spouse, ...(state.lovers || []), ...(state.exes || [])].find(
      (who) => who && `${who.first} ${who.last}` === name,
    );
  const myJob = () =>
    state.job ? state.job.t : state.age >= 65 ? FL_I18N.L("FAMILY_EVENTS_RETIRED") : state.age >= 18 ? FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED") : FL_I18N.L("RELATIONSHIPS_AND_STUDENT");
  const myProf = () => ({
    job: myJob(),
    money: state.money,
    edu: state.edu,
    marital: state.spouse ? FL_I18N.L("HOUSING_CARS_MARRIED") : FL_I18N.L("RELATIONSHIPS_AND_SINGLE"),
  });
  if (age >= 18) {
    relatives.friends = Array.from(
      {
        length: rint(3, 6),
      },
      () => {
        const newGender = chance(0.5) ? "m" : "f";
        const newAge = Math.max(18, age + rint(-5, 5));
        return {
          first: uname(newGender),
          last: ulast(),
          g: newGender,
          age: newAge,
          look: randomLook(newGender, newAge),
          rel: rint(55, 90),
        };
      },
    );
  }
  if (kin === "child") {
    const lover = isMatch(rel.otherParent);
    const loverSex = lover ? lover.g : gender === "f" ? "m" : "f";
    const [loverFirst, ...loverLast] = String(rel.otherParent || `${uname(loverSex)} ${ulast()}`).split(" ");
    let ageGap = null;
    try {
      if (lover && ((state.lovers || []).includes(lover) || lover === state.spouse)) {
        ageGap = loverAge(lover);
      }
    } catch {}
    relatives.parents = [
      {
        first: state.first,
        last: SURNAME,
        g: gender,
        look: look,
        ageAtBirth: ageNow - age,
        rel: rel.rel ?? 80,
        dead: dead,
        job: state.job ? state.job.t : null,
        prof: state.job
          ? {
              job: state.job.t,
              money: state.money,
              edu: state.edu,
              marital: state.spouse ? FL_I18N.L("HOUSING_CARS_MARRIED") : FL_I18N.L("RELATIONSHIPS_AND_SINGLE"),
            }
          : null,
      },
      {
        first: loverFirst,
        last: loverLast.join(" "),
        g: loverSex,
        look: lookOf(lover && lover.look),
        ageAtBirth: ageGap != null ? Math.max(16, ageGap - age) : ageNow - age,
        rel: rint(60, 90),
        dead: !!lover && !!lover.dead,
        job: lover && (lover.job || (lover.prof && lover.prof.job)),
        prof:
          lover && lover.prof
            ? {
                ...lover.prof,
              }
            : null,
      },
    ];
    relatives.sibs = state.family
      .filter((kid) => kid.kind === "child" && !kid.dead && kid !== rel)
      .map((withSurname) => mkPerson(withSurname, SURNAME));
    relatives.parents[0].past = pastLifeOf(dead);
    relatives.parents[0].job = relatives.parents[0].past.job;
    relatives.grand = state.parents.map((who) => ({
      first: who.first,
      last: SURNAME,
      g: who.gender,
      look: lookOf(who.look),
      age: who.ageAtBirth + ageNow,
      rel: who.rel ?? 60,
      dead: !!who.dead,
      diedAgo: who.dead ? ageNow - (who.diedAt ?? ageNow) : 0,
      job: who.job || (who.prof && who.prof.job),
      edu: who.edu,
      prof: who.prof
        ? {
            ...who.prof,
          }
        : null,
    }));
    relatives.aunts = state.family
      .filter((who) => who.kind === "sibling")
      .map((relRow) => ({
        first: relRow.first,
        last: relRow.last || SURNAME,
        g: relRow.g,
        look: lookOf(relRow.look),
        age: relAge(relRow),
        rel: rint(40, 75),
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
    relatives.cousins = state.family
      .filter((who) => ["cousin", "cousinkid", "nibling"].includes(who.kind))
      .map((relRow) => ({
        first: relRow.first,
        last: relRow.last || SURNAME,
        g: relRow.g || relRow.gender,
        look: lookOf(relRow.look),
        age: relAge(relRow),
        rel: relRow.rel ?? 50,
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
  } else if (kin === "sibling") {
    relatives.parents = state.parents.map((parent) => ({
      first: parent.first,
      last: SURNAME,
      g: parent.gender,
      look: lookOf(parent.look),
      ageAtBirth: parent.ageAtBirth + ageNow - age,
      rel: parent.rel,
      dead: !!parent.dead,
      diedAgo: parent.dead ? ageNow - (parent.diedAt ?? ageNow) : 0,
      job: parent.job || (parent.prof && parent.prof.job),
      edu: parent.edu,
      prof: parent.prof
        ? {
            ...parent.prof,
          }
        : null,
    }));
    relatives.sibs = [
      {
        g: gender,
        first: state.first,
        last: SURNAME,
        off: ageNow - age,
        look: look,
        rel: rel.rel ?? 60,
        job: myJob(),
      },
      ...state.family
        .filter((sib) => sib.kind === "sibling" && !sib.dead && sib !== rel)
        .map((fullName) => mkPerson(fullName, SURNAME)),
    ];
    relatives.grand = state.family
      .filter((who) => who.kind === "grandparent")
      .map((relRow) => ({
        first: relRow.first,
        last: relRow.last || SURNAME,
        g: relRow.g || relRow.gender,
        look: lookOf(relRow.look),
        age: relAge(relRow),
        rel: relRow.rel ?? 55,
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
    relatives.aunts = state.family
      .filter((who) => who.kind === "auntuncle")
      .map((relRow) => ({
        first: relRow.first,
        last: relRow.last || SURNAME,
        g: relRow.g || relRow.gender,
        look: lookOf(relRow.look),
        age: relAge(relRow),
        rel: relRow.rel ?? 50,
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
    relatives.cousins = state.family
      .filter((who) => ["cousin", "cousinkid"].includes(who.kind))
      .map((relRow) => ({
        first: relRow.first,
        last: relRow.last || SURNAME,
        g: relRow.g || relRow.gender,
        look: lookOf(relRow.look),
        age: relAge(relRow),
        rel: relRow.rel ?? 50,
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
    relatives.nibs = state.family
      .filter((who) => who.kind === "nibling")
      .map((relRow) => ({
        first: relRow.first,
        last: relRow.last || SURNAME,
        g: relRow.g || relRow.gender,
        look: lookOf(relRow.look),
        age: relAge(relRow),
        rel: relRow.rel ?? 50,
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
  } else if (kin === "parent") {
    const aunts = state.family.filter((who) => who.kind === "grandparent");
    const cousins =
      rel.role === "Father"
        ? aunts.filter((lastMatch) => lastMatch.last === SURNAME)
        : aunts.filter((who) => who.last !== SURNAME);
    if (cousins.length) {
      relatives.parents = cousins.slice(0, 2).map((relRow) => ({
        first: relRow.first,
        last: relRow.last,
        g: relRow.g,
        look: lookOf(relRow.look),
        ageAtBirth: Math.max(16, relAge(relRow) - age),
        rel: relRow.rel ?? 60,
        dead: !!relRow.dead,
        diedAgo: relRow.dead ? ageNow - (relRow.diedAt ?? ageNow) : 0,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
    }
    const sib = state.parents.find((sibling) => sibling !== rel);
    const divorced = state.pm && state.pm.status === "divorced";
    if (!!sib && !sib.dead && !divorced) {
      relatives.spouse = {
        first: sib.first,
        last: SURNAME,
        g: sib.gender,
        look: lookOf(sib.look),
        age: sib.ageAtBirth + ageNow,
        rel: rint(55, 90),
        married: true,
        job: sib.job || (sib.prof && sib.prof.job),
        edu: sib.edu,
        prof: sib.prof
          ? {
              ...sib.prof,
            }
          : null,
      };
    }
    const otherName = sib ? `${sib.first} ${SURNAME}` : "";
    relatives.kids = [
      {
        g: gender,
        first: state.first,
        last: SURNAME,
        age: ageNow,
        look: look,
        rel: rel.rel ?? 70,
        otherParent: otherName,
        job: myJob(),
      },
      ...state.family
        .filter((who) => who.kind === "sibling" && !who.dead)
        .map((relRow) => ({
          g: relRow.g,
          first: relRow.first,
          last: relRow.last || SURNAME,
          age: relAge(relRow),
          look: relRow.look,
          rel: relRow.rel ?? 70,
          otherParent: otherName,
          job: relRow.job || (relRow.prof && relRow.prof.job),
          edu: relRow.edu,
          prof: relRow.prof
            ? {
                ...relRow.prof,
              }
            : null,
        })),
    ];
    relatives.sibs = state.family
      .filter((who) => who.kind === "auntuncle" && !who.dead)
      .map((relRow) => ({
        g: relRow.g || relRow.gender,
        first: relRow.first,
        last: relRow.last || SURNAME,
        off: relAge(relRow) - age,
        look: relRow.look,
        rel: relRow.rel ?? 50,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
  } else if (kin === "partner") {
    relatives.spouse = {
      first: state.first,
      last: SURNAME,
      g: gender,
      look: look,
      age: ageNow,
      rel: rel.rel ?? 60,
      married: !!rel.married,
      job: myJob(),
      prof: myProf(),
    };
    relatives.kids = state.family
      .filter((who) => who.kind === "child" && !who.dead && who.otherParent === full)
      .map((relRow) => ({
        g: relRow.g,
        first: relRow.first,
        last: relRow.last,
        age: relAge(relRow),
        look: relRow.look,
        rel: rint(60, 95),
        otherParent: otherParent,
        job: relRow.job || (relRow.prof && relRow.prof.job),
        edu: relRow.edu,
        prof: relRow.prof
          ? {
              ...relRow.prof,
            }
          : null,
      }));
  }
  if (age >= 18 && !dead) {
    try {
      relatives.money = Math.max(0, Math.round(profileOf(rel, age).money || rel.money || 0));
    } catch {
      relatives.money = Math.max(0, rel.money || 0);
    }
  }
  const isRoyalOk = (royal) =>
    royal && royal.royal && !royal.royal.abdicated && ROY_RANKS[royal.royal.rank]
      ? {
          rank: royal.royal.rank,
          title: royal.royal.title || null,
        }
      : null;
  const royalNow =
    state.royal && !state.royal.abdicated && ROY_RANKS[state.royal.rank]
      ? {
          rank: state.royal.rank,
          title: state.royal.title,
        }
      : null;
  const rankOf = (royalCheck) =>
    royalCheck
      ? {
          rank: royalCheck.rank === "monarch" ? "prince" : royalCheck.rank,
          title: null,
        }
      : null;
  const royalLink = (royalLinked, rank) =>
    rank && royalLinked && (royalLinked === state.spouse || royalLinked.married)
      ? {
          rank: rank.rank,
          title: null,
        }
      : null;
  if (kin === "child") {
    const spouse = isMatch(rel.otherParent);
    relatives.parents[0].royal = royalNow;
    relatives.parents[1].royal = isRoyalOk(spouse) || royalLink(spouse, royalNow);
    relatives.sibs.forEach((royalRel, pick) => {
      const kidsList = state.family.filter(
        (kidRel) => kidRel.kind === "child" && !kidRel.dead && kidRel !== rel,
      )[pick];
      royalRel.royal = isRoyalOk(kidsList) || rankOf(royalNow);
    });
    relatives.royal = isRoyalOk(rel) || rankOf(royalNow);
  } else if (kin === "sibling") {
    relatives.parents.forEach((parentEntry, parentIdx) => {
      parentEntry.royal = isRoyalOk(state.parents[parentIdx]);
    });
    relatives.sibs[0].royal = royalNow;
    relatives.sibs.slice(1).forEach((sib, sibIdx) => {
      sib.royal = isRoyalOk(
        state.family.filter((sibRel) => sibRel.kind === "sibling" && !sibRel.dead && sibRel !== rel)[sibIdx],
      );
    });
    relatives.royal = isRoyalOk(rel) || rankOf(royalNow);
  } else if (kin === "parent") {
    const grandsList = state.family.filter((who) => who.kind === "grandparent");
    const pickSet =
      rel.role === "Father"
        ? grandsList.filter((who) => who.last === SURNAME)
        : grandsList.filter((who) => who.last !== SURNAME);
    if (relatives.parents) {
      relatives.parents.forEach((parentEntry2, parentIdx2) => {
        parentEntry2.royal = isRoyalOk(pickSet[parentIdx2]);
      });
    }
    if (relatives.spouse) {
      relatives.spouse.royal = isRoyalOk(state.parents.find((other) => other !== rel));
    }
    relatives.kids[0].royal = royalNow;
    relatives.kids.slice(1).forEach((kidEntry, kidIdx) => {
      kidEntry.royal = isRoyalOk(
        state.family.filter((sibOnly) => sibOnly.kind === "sibling" && !sibOnly.dead)[kidIdx],
      );
    });
    relatives.royal = isRoyalOk(rel);
  } else if (kin === "partner") {
    relatives.spouse.royal = royalNow;
    relatives.kids.forEach((kidEntry2, kids) => {
      kidEntry2.royal = isRoyalOk(
        state.family.filter(
          (kidOnly) => kidOnly.kind === "child" && !kidOnly.dead && kidOnly.otherParent === full,
        )[kids],
      );
    });
    relatives.royal = isRoyalOk(rel) || royalLink(rel, royalNow);
  } else {
    relatives.royal = isRoyalOk(rel);
  }
  const npcAcc = rel.look && rel.look.npcAcc;
  if (npcAcc) {
    relatives.acc = {
      eyewear: npcAcc.eyewear || null,
      headwear: npcAcc.headwear || null,
      mask: npcAcc.mask || null,
      scar: npcAcc.scar || null,
      patch: npcAcc.patch || null,
    };
  }
  if (rel.look && rel.look.faceTat) {
    relatives.faceTat = rel.look.faceTat;
  }
  if (rel.celeb) {
    relatives.celeb = {
      ...rel.celeb,
    };
  }
  if (dead) {
    const parentWord = gender === "f" ? "mother" : "father";
    const plan = state.willPlan;
    const split = !!plan && plan.mode === "split";
    const heirIndex = split ? (plan.heirs || []).indexOf(full) : -1;
    const heir = plan
      ? plan.mode === "split"
        ? heirIndex >= 0
        : plan.mode === "one"
          ? plan.name === full
          : false
      : !!state.will && state.will.replace(/ \(.*\)$/, "") === full;
    const inheritsAssets = heir || (!plan && !state.will);
    const propValue = (state.props || []).reduce(
      (sum, shop) => sum + Math.round(shop.price * (0.8 + shop.cond / 250)),
      0,
    );
    const splitCount = split ? Math.max(1, (plan.heirs || []).length) : 1;
    const share = split
      ? Math.round(Math.max(0, netWorth() - propValue) / splitCount)
      : Math.max(0, Math.round(netWorth()));
    relatives.money = heir ? share : 0;
    relatives.grief = true;
    if (addictions().includes("alcohol")) {
      relatives.alcParent = state.first;
    }
    const caves = ((state.mine || {}).caves || []).filter((claim) => claim.claim);
    if (inheritsAssets && (state.ore || []).length) {
      relatives.ore = state.ore;
    }
    if (inheritsAssets && caves.length) {
      relatives.claims = caves.map((item) => ({
        ...item,
        workers: 0,
      }));
    }
    if (inheritsAssets && state.farm) {
      relatives.farm = {
        ...state.farm,
        hands: 0,
      };
    }
    if (inheritsAssets && (state.metals || []).length) {
      relatives.metals = state.metals;
    }
    if (inheritsAssets && (state.biz || []).length) {
      relatives.biz = state.biz.map((home) => ({
        ...home,
        over: null,
      }));
    }
    if (inheritsAssets && ((state.invent || {}).patents || []).length) {
      relatives.patents = state.invent.patents;
    }
    const props = (state.props || []).filter((old) => old.old && !old.royal);
    if (props.length && inheritsAssets) {
      relatives.homes = (
        split ? props.filter((pieces, splitIndex) => splitIndex % splitCount === heirIndex) : props
      ).map((prop) => ({
        ...prop,
        forSale: null,
      }));
      if (!split && !!heir) {
        relatives.money = Math.max(
          0,
          relatives.money -
            props.reduce((total, shop) => total + Math.round(shop.price * (0.8 + shop.cond / 250)), 0),
        );
      }
    }
    relatives.intro = [
      L("MENUS_AND_MY_PASSED_AWAY_I_M", { PARENT_WORD: parentWord, OTHER_PARENT: otherParent }),
      relatives.money
        ? L("MENUS_AND_I_INHERITED_FROM_MY_S", { USD: usd(relatives.money), PARENT_WORD: parentWord })
        : plan
          ? L("MENUS_AND_MY_S_WILL_LEFT_EVERYTHING", { PARENT_WORD: parentWord, LABEL: plan.label })
          : state.will
            ? L("MENUS_AND_MY_S_WILL_LEFT_ME", { PARENT_WORD: parentWord })
            : L("MENUS_AND_MY_NEVER_WROTE_A_WILL", { PARENT_WORD: parentWord, VALUE: relatives.ore || relatives.claims || relatives.homes || relatives.farm || relatives.metals || relatives.biz || relatives.patents ? " money" : "thing" }),
      ...(relatives.ore || relatives.claims
        ? [
            L("MENUS_AND_THE_FAMILY_S_PASSED_DOWN", { JOIN: [relatives.ore ? L("MENUS_AND_ORE_AND_MINERALS") : "", relatives.claims ? L("MENUS_AND_MINING_CLAIM") + (relatives.claims.length > 1 ? "s" : "") : ""].filter(Boolean).join(" and ") }),
          ]
        : []),
      ...(relatives.farm ? [L("MENUS_AND_I_INHERITED_THE_FAMILY_FARM", { NAME: relatives.farm.name })] : []),
      ...(relatives.metals ? [L("MENUS_AND_I_INHERITED_THE_FAMILY_S")] : []),
      ...(relatives.biz
        ? [
            L("MENUS_AND_I_INHERITED_THE_FAMILY_BUSINESS", { VALUE: relatives.biz.length > 1 ? "es" : "", JOIN: relatives.biz.map((houseName) => houseName.name).join(", ") }),
          ]
        : []),
      ...(relatives.patents
        ? [
            L("MENUS_AND_I_INHERITED_THE_FAMILY_S_2", { VALUE: relatives.patents.length > 1 ? "s" : "", VALUE_2: relatives.patents.length > 1 ? "them" : "it" }),
          ]
        : []),
      ...(relatives.homes
        ? [
            L("MENUS_AND_I_INHERITED_THE_FAMILY", { VALUE: relatives.homes.length > 1 ? `homes: ${relatives.homes.map((homeName) => `the ${homeName.name.toLowerCase()}`).join(", ")}` : `${relatives.homes[0].name.toLowerCase()} at ${relatives.homes[0].addr}` }),
          ]
        : []),
    ];
    relatives.notice = [
      L("MENUS_AND_A_NEW_CHAPTER"),
      `${FL_I18N.L("MENUS_AND_YOU_ARE_NOW_THE_OF", { FULL: full, VALUE: female === "f" ? "daughter" : "son", OTHER_PARENT: otherParent })}<br><br>${relatives.money ? L("MENUS_AND_YOUR_LEFT_YOU_IN_THE", { PARENT_WORD: parentWord, USD: usd(relatives.money) }) : plan ? L("MENUS_AND_YOUR_S_WILL_LEFT_EVERYTHING", { PARENT_WORD: parentWord, LABEL: plan.label }) : state.will ? L("MENUS_AND_YOUR_S_WILL_LEFT_YOU", { PARENT_WORD: parentWord }) : L("MENUS_AND_YOUR_DIDN_T_WRITE_A", { PARENT_WORD: parentWord })}`,
    ];
  } else {
    const gendered = {
      parent: female === "f" ? "mother" : "father",
      child: female === "f" ? "daughter" : "son",
      sibling: female === "f" ? "sister" : "brother",
      partner: rel.married ? (female === "f" ? "wife" : "husband") : "partner",
    }[kin];
    relatives.intro = [
      gendered
        ? L("MENUS_AND_I_SWITCHED_LIVES_FROM_MY", { OTHER_PARENT: otherParent, VALUE: {
              parent: female === "f" ? "daughter" : "son",
              child: gender === "f" ? "mother" : "father",
              sibling: gender === "f" ? "sister" : "brother",
              partner: rel.married ? (gender === "f" ? "wife" : "husband") : "partner",
            }[kin] })
        : L("MENUS_AND_I_M_LIVING_A_BRAND"),
    ];
    relatives.notice = [
      L("MENUS_AND_SWITCHED_LIVES"),
      `${FL_I18N.L("MENUS_AND_YOU_ARE_NOW", { FULL: full, VALUE: gendered ? `, ${otherParent}'s ${gendered}` : "" })}<br><br>${FL_I18N.L("MENUS_AND_S_LIFE_WAS_SAVED_YOU", { OTHER_PARENT: otherParent })}`,
    ];
  }
  const savedLife = {
    g: female,
    first: rel.first,
    last: last,
    look: lookOf(rel.look),
    genes: Array.isArray(state.genes) ? state.genes.slice() : null,
    genesNone: Array.isArray(state.genes) && !state.genes.length,
    species: state.species,
    birthYear: state.birthYear + ageNow - age,
    stats: {
      Smarts: rel.smarts,
      Looks: rel.looks,
    },
    country: state.country,
    city: state.city,
    heir: relatives,
    era: isOldEra() && relatives.birthYear < 1900 ? "1800s" : null,
    sexuality:
      {
        Gay: FL_I18N.L("WAR_AND_GAY"),
        Lesbian: FL_I18N.L("WAR_AND_GAY"),
        Bisexual: FL_I18N.L("WAR_AND_BISEXUAL"),
        Pansexual: FL_I18N.L("WAR_AND_BISEXUAL"),
        Queer: FL_I18N.L("WAR_AND_BISEXUAL"),
      }[rel.sexuality] || FL_I18N.L("WAR_AND_STRAIGHT"),
  };
  try {
    localStorage.setItem("bitlifepp-pick", JSON.stringify(savedLife));
    localStorage.removeItem(ACTIVE_KEY);
  } catch {}
  lifeLoading(() => saveLife().then(blReload, blReload));
}

// =================================================================================================
// 14. PAST LIVES AND THE HEIR
// =================================================================================================
function pastLifeOf(diedAt) {
  const age = state.age;
  const genderCode = PG();
  const first = state.first;
  const possPron = genderCode === "f" ? "her" : "his";
  const reflPron = genderCode === "f" ? "her" : "him";
  const subjPron = genderCode === "f" ? "she" : "he";
  const yearLines = [...log.querySelectorAll(".year > p")]
    .map((paragraph) => paragraph.textContent.trim())
    .filter((text) => /^I\b/.test(text));
  const keepRe =
    /\b(graduated|got (a|my) (job|degree|diploma)|was hired|got hired|promoted|got married|married|divorced|had a (baby|son|daughter)|gave birth|became a (father|mother|grand)|bought (a|my) (house|home|car|mansion)|won |became famous|famous|was arrested|was sentenced|got out of prison|released from prison|retired|enlisted|joined the|started (a|my) (business|company)|moved to|inherited|was cast|award|elected|adopted|founded)\b/i;
  const keep = yearLines.filter((line) => keepRe.test(line) && line.length < 160);
  const shown = keep.length <= 6 ? keep : [...keep.slice(0, 3), ...keep.slice(-3)];
  const lastMatch = [...yearLines]
    .reverse()
    .map((hit) =>
      hit.match(/\b(?:got a job as|was hired as|started working as|became) (?:an? )?([A-Z][^.,!]{2,40})/),
    )
    .find(Boolean);
  const jobNow = state.job
    ? state.job.t
    : lastMatch
      ? lastMatch[1]
      : age >= 65
        ? FL_I18N.L("FAMILY_EVENTS_RETIRED")
        : age >= 18
          ? FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")
          : FL_I18N.L("RELATIONSHIPS_AND_STUDENT");
  let worth = 0;
  try {
    worth = Math.round(netWorth());
  } catch {
    worth = state.money || 0;
  }
  return {
    born: state.birthYear,
    died: diedAt ? state.birthYear + age : null,
    age: age,
    city: state.city || (COUNTRIES[state.country] || [, ""])[1],
    country: state.country,
    job: jobNow,
    cause: (diedAt && state.deathCause) || null,
    kids: state.family.filter((child) => child.kind === "child").length,
    spouse: state.spouse ? `${state.spouse.first} ${state.spouse.last}` : null,
    worth: worth,
    famous: !!state.art && !!state.art.fameOn && !!(state.art.fame >= 30),
    record: state.record || 0,
    story: shown.map((chunk) =>
      chunk
        .replace(/^I\b/, first)
        .replace(/\bI'm\b/g, `${subjPron}'s`)
        .replace(/\bI\b/g, subjPron)
        .replace(/\bmyself\b/gi, `${reflPron}self`)
        .replace(/\bmy\b/gi, possPron)
        .replace(/\bme\b/g, reflPron)
        .replace(/\bmine\b/gi, `${possPron}s`),
    ),
  };
}
const continueAsHeir = (heir) =>
  switchToPerson(heir, Math.max(0, relAge(heir)), {
    died: true,
  });
const confirmSwitch = (person, rel) =>
  iosConfirm(
    L("RELATIONSHIPS_AND_SWITCH_LIVES"),
    L("MENUS_AND_LEAVE_THIS_LIFE_AND_PLAY", { FIRST: person.first, LAST: person.last || SURNAME, REL: rel }),
    () => {
      evWrap.classList.remove("open");
      screen.classList.remove("open");
      switchToPerson(person, rel);
    },
  );
const switchRow = (person) =>
  `<div class="row sm" data-a="switch"><img src="night/switch.png"><div class="t"><b>${FL_I18N.L("RELATIONSHIPS_AND_SWITCH_LIVES")}</b><span>${FL_I18N.L("MENUS_AND_PLAY_AS", { PERSON: person })}</span></div>${DOTS}</div>`;

// =================================================================================================
// 15. NEW LIFE MENU
// =================================================================================================
/** Colour choices shown in the new-life appearance menu. */
const NL_COLS = ["green", "yellow", "orange", "red", "purple", "blue"];
const NL_SLIDE = 450;
const NL_SKIN = [
  "#fde3cc",
  "#ffdad5",
  "#efcfb8",
  "#e9cba9",
  "#f0c895",
  "#f0c189",
  "#e7bc91",
  "#edbf84",
  "#d09e7e",
  "#cc9764",
  "#ab8b65",
  "#b86c4e",
  "#9c6941",
  "#8f5c37",
  "#874f2e",
  "#7e4a21",
  "#6c401a",
  "#5f4028",
  "#463221",
];
const NL_EYES = [
  "#7397a1",
  "#487ca1",
  "#1f6fa1",
  "#0000e3",
  "#80a286",
  "#64a16f",
  "#498e56",
  "#05a200",
  "#916844",
  "#885c35",
  "#744a25",
  "#d40101",
  "#a801ab",
  "#ffa501",
  "#808080",
  "#1c0101",
];
const NL_HAIR = [
  "#1c1a1a",
  "#2a201b",
  "#3b2416",
  "#5b3a22",
  "#6b4226",
  "#8a5a2c",
  "#a8471f",
  "#c4602a",
  "#d99a6c",
  "#d8b26a",
  "#e2c27a",
  "#ece4cf",
  "#9a9a9a",
  "#f2f2f2",
];
const NL_ATTRS = [
  FL_I18N.L("MENUS_AND_DISCIPLINE"),
  FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
  FL_I18N.L("LIFE_EVENTS_HAPPINESS"),
  FL_I18N.L("KID_EVENTS_HEALTH"),
  L("SETUP_AND_MENTAL_HEALTH"),
  FL_I18N.L("SETUP_AND_INSANITY"),
  FL_I18N.L("MENUS_AND_KARMA"),
  FL_I18N.L("LIFE_EVENTS_LOOKS"),
  FL_I18N.L("WAR_AND_SEXUALITY"),
  FL_I18N.L("LIFE_EVENTS_SMARTS"),
  FL_I18N.L("HOUSING_CARS_WILLPOWER"),
];
const sexualityOf = (roll) => (roll <= 33 ? FL_I18N.L("WAR_AND_STRAIGHT") : roll <= 66 ? FL_I18N.L("WAR_AND_BISEXUAL") : FL_I18N.L("WAR_AND_GAY"));
function openNewLifeMenu({ closable = true, edit = null } = {}) {
  document.getElementById("nlm")?.remove();
  const phoneBox = document.querySelector(".phone");
  const overlay = document.createElement("div");
  overlay.id = "nlm";
  phoneBox.append(overlay);
  overlay.style.opacity = 0;
  overlay.offsetWidth;
  overlay.style.transition = "opacity .25s";
  overlay.style.opacity = 1;
  const closeOverlay = () => {
    if (edit) {
      return overlay.remove();
    }
    overlay.style.opacity = 0;
    setTimeout(() => overlay.remove(), 250);
  };
  const randomLooks = (genderArg) => {
    const look = randomLook(genderArg, 25);
    look.beard = 0;
    look.accRoll = look.hatRoll = 1;
    return look;
  };
  const randomGender = chance(0.5) ? "m" : "f";
  const citiesFor = (code) => {
    const cityList = (window.CITIES && CITIES[code]) || [COUNTRIES[code][1]];
    return cityList[Math.floor(Math.random() * cityList.length)];
  };
  const savedCountry = (() => {
    try {
      return localStorage.getItem("bitlifepp-spawn");
    } catch {
      return null;
    }
  })();
  const startCountry =
    savedCountry && COUNTRIES[savedCountry]
      ? savedCountry
      : Object.keys(COUNTRIES)[Math.floor(Math.random() * Object.keys(COUNTRIES).length)];
  const draft = {
    g: randomGender,
    first: uname(randomGender, startCountry),
    last: ulast(startCountry),
    look: randomLooks(randomGender),
    genes: [],
    species: "human",
    nkRuling: false,
    country: startCountry,
    city: citiesFor(startCountry),
    talent: null,
    attrs: null,
    royal: null,
  };
  const editing = edit;
  if (editing) {
    overlay.classList.add("nl-edit");
    Object.assign(draft, {
      g: editing.g,
      first: editing.p.first,
      last: editing.last,
      attrs: {
        ...editing.attrs,
      },
      look: {
        ...editing.p.look,
        wantBeard: editing.p.look.beard || 0,
        accRoll: 1,
        hatRoll: 1,
      },
    });
  }
  const clean = (raw) =>
    String(raw || "")
      .replace(/[<>"&]/g, "")
      .trim()
      .slice(0, 24);
  const flag = (imgSrc) => `<img class="nl-ico" src="${imgSrc}" alt="">`;
  const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const backBtn = () => `<button class="nl-back" data-back>${BACK_ICON}</button>`;
  const header = (title, sub, icon = "emoji/26a1.png") =>
    `<div class="nl-head"><h2>${flag(icon)}${title}</h2><p>${sub}</p></div>`;
  const button = (attr, color, label) => `<button class="nl-btn c-${color}" ${attr}>${label}</button>`;
  let fieldEl = null;
  const show = (markup, keepScroll, offset = 0) => {
    if (edit && offset < 0) {
      offset = 0;
    }
    const box = document.createElement("div");
    box.className = "nl-page";
    box.innerHTML = markup;
    const inner = fieldEl;
    fieldEl = box;
    if (inner && offset) {
      box.style.transform = `translateX(${offset > 0 ? 100 : -100}%)`;
      overlay.append(box);
      box.offsetWidth;
      box.style.transform = "";
      inner.style.transform = `translateX(${offset > 0 ? -100 : 100}%)`;
      inner.style.pointerEvents = "none";
      setTimeout(() => inner.remove(), NL_SLIDE);
    } else {
      const top = inner ? inner.scrollTop : 0;
      inner?.remove();
      overlay.append(box);
      if (!offset) {
        box.scrollTop = top;
      }
    }
    const backEl = box.querySelector("[data-back]");
    if (backEl) {
      backEl.onclick = () => {
        play("choice");
        keepScroll(-1);
      };
    }
    const closeEl = box.querySelector("[data-close]");
    if (closeEl) {
      closeEl.onclick = () => {
        play("dismiss");
        closeOverlay();
      };
    }
    return box;
  };
  const each = (sel, handler) =>
    fieldEl.querySelectorAll(sel).forEach((btn) =>
      btn.addEventListener("click", () => {
        play("choice");
        handler(btn);
      }),
    );
  const setAttrs = (overrides = {}) => {
    const attrs = draft.attrs;
    const lookBase = draft.look;
    const snapshot = {
      g: draft.g,
      first: draft.first,
      last: draft.last,
      look: {
        skin: lookBase.skin,
        eyes: lookBase.eyes,
        hair: lookBase.hair,
        seed: lookBase.seed,
        hairCut: lookBase.hairCut,
        brow: lookBase.brow,
        wantBeard: lookBase.wantBeard,
        eye2: lookBase.eye2,
        xHair: lookBase.xHair || null,
        tats: lookBase.tats || null,
        scar: lookBase.scar || 0,
        patch: lookBase.patch || 0,
      },
      genes: draft.genes,
      genesNone: !!mods.birthTraits && !draft.genes.length,
      country: draft.country,
      city: draft.city,
      talent: draft.talent,
      species: draft.species || "human",
      magic: !!draft.magic, // [Arcana pack] born magical
      nkRuling: draft.country === "kp" && !!draft.nkRuling,
      birthYear: draft.year || null,
      stats: attrs
        ? {
            Happiness: attrs.Happiness,
            Health: attrs.Health,
            Smarts: attrs.Smarts,
            Looks: attrs.Looks,
          }
        : null,
      attrs: attrs
        ? {
            Discipline: attrs.Discipline,
            Fertility: attrs.Fertility,
            Karma: attrs.Karma,
            Willpower: attrs.Willpower,
          }
        : null,
      mind:
        attrs && attrs["Mental Health"] != null
          ? {
              mh: attrs["Mental Health"],
              ins: attrs.Insanity ?? 0,
            }
          : null,
      sexuality: attrs ? sexualityOf(attrs.Sexuality) : null,
      royal: ROYAL_LANDS.includes(draft.country) ? draft.royal : null,
      era: draft.era || null,
      ...overrides,
    };
    snapshot.lookMods = ["hairPack", ...TAT_GANGS.map((entry) => entry.mod)].filter((key) => mods[key]);
    const persist = () => {
      try {
        localStorage.setItem("bitlifepp-pick", JSON.stringify(snapshot));
        localStorage.removeItem(ACTIVE_KEY);
      } catch {}
      blReload();
    };
    lifeLoading(() => saveLife().then(persist, persist));
  };
  const pill = (dataAttr, cap, iconHtml) =>
    `<button class="nl-btn ${draft.g === "f" ? "c-pink" : "c-blue"} nl-two" data-go="${dataAttr}"><b>${cap}</b><small>${iconHtml}</small></button>`;
  const godTag = '<img class="nl-god" src="newlife/godmode.png" alt="God Mode">';
  const nextStep = (start = 0) => {
    if (editing) {
      return ((openNext = 0) => {
        const possessive = editing.g === "f" ? "her" : "his";
        const ageLine = editing.age;
        const boltIcon = '<img class="nl-ico nl-bolt" src="rel/godmode-bolt.png" alt="">';
        const bar = show(
          `<button class="nl-back nl-x" data-close>${X_ICON}</button>\n        ${header(L("MENUS_AND_GOD_MODE"), L("MENUS_AND_EDIT_YOUR_A_YEAR_OLD", { ESC: esc(editing.role.toLowerCase()), AGE_LINE: ageLine, VALUE: editing.g === "f" ? "female" : "male" }))}\n        ${pill("name", `<i class="nl-face"></i>${esc(draft.first)}${draft.last ? " " + esc(draft.last) : ""}`, FL_I18N.L("WAR_AND_NAME"))}\n        ${button('data-go="look"', "yellow", L("MENUS_AND_EDIT_APPEARANCE", { BOLT_ICON: boltIcon, POSSESSIVE: possessive }))}\n        ${button('data-go="attrs"', "yellow", L("MENUS_AND_EDIT_ATTRIBUTES", { BOLT_ICON: boltIcon, POSSESSIVE: possessive }))}\n        ${button('data-go="save"', L("MENUS_AND_GREEN_NL_SAVE_NL_END"), FL_I18N.L("BANKING_AND_SAVE"))}`,
          null,
          openNext,
        );
        const { wantBeard: wantBeard, accRoll: accRoll, hatRoll: hatRoll, ...restLook } = draft.look;
        bar.querySelector(".nl-face").replaceWith(
          npcFace(
            {
              ...restLook,
              accRoll: editing.p.look.accRoll ?? 1,
              hatRoll: editing.p.look.hatRoll ?? 1,
              beard: (editing.g === "m" && wantBeard) || 0,
            },
            editing.g,
            ageLine,
            moodOf(editing.p.rel ?? 100),
            "nl-face",
          ),
        );
        each("[data-go]", (btnEl) => {
          const dest = btnEl.dataset.go;
          if (dest === "save") {
            editing.save(draft);
            return closeOverlay();
          }
          ({
            name: nameStep,
            look: appearanceStep,
            attrs: attrStep,
          })[dest](1);
        });
      })(start);
    }
    if (!mods.birthTraits) {
      draft.genes = [];
    }
    const geneCount = draft.genes.length
      ? draft.genes.length === 1
        ? BT[draft.genes[0]].name
        : FL_I18N.L("MENUS_AND_TRAITS", { LENGTH: draft.genes.length })
      : FL_I18N.L("JOBS_NONE");
    show(
      `${closable ? `<button class="nl-back nl-x" data-close>${X_ICON}</button>` : ""}
        <button class="nl-reroll" data-reroll aria-label="Random name"></button>
        ${header(L("MENUS_AND_NEW_LIFE"), L("MENUS_AND_START_A_NEW_LIFE"), "splash/seedling.png")}
        ${button('data-go="start"', "green", L("MENUS_AND_START_S_LIFE", { ESC: esc(draft.first) }))}
        <button class="nl-btn nl-million" data-go="million">${FL_I18N.L("MENUS_AND_START_WITH_1_000_000")}</button>
        <button class="nl-btn nl-million nl-famous" data-go="famous"><img src="freelife/apple/2b50.png" alt="">${FL_I18N.L("MENUS_AND_START_FAMOUS")}</button>
        <hr class="nl-line">
        ${pill("name", `${esc(draft.first)} ${esc(draft.last)}`, FL_I18N.L("WAR_AND_NAME"))}
        ${pill("gender", `<span class="nl-sym">${draft.g === "f" ? "&#9792;" : "&#9794;"}</span>${draft.g === "f" ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE")}`, FL_I18N.L("WAR_AND_GENDER_2"))}
        ${pill("species", draft.species && draft.species !== "human" ? FL_I18N.L("MENUS_AND_HYBRID", { SPECIES: draft.species }) : FL_I18N.L("MENUS_AND_HUMAN"), FL_I18N.L("MENUS_AND_SPECIES"))}
        ${window.FL_NL_EXTRA ? FL_NL_EXTRA(draft, button) : ""}
        ${pill("country", `${flag(`flags/${draft.country}.png`)}${esc(COUNTRIES[draft.country][0])}`, FL_I18N.L("RELATIONSHIPS_AND_COUNTRY"))}
        ${pill("city", `${flag(`flags/${draft.country}.png`)}${esc(draft.city)}`, FL_I18N.L("MENUS_AND_CITY"))}
        ${pill("year", `${flag(draft.year && draft.year < 1900 ? "emoji/1f3a9.png" : "emoji/1f4c5.png")}${draft.year || FL_I18N.L("MENUS_AND_RANDOM")}`, L("MENUS_AND_BIRTH_YEAR"))}
        ${ROYAL_LANDS.includes(draft.country) ? `<button class="nl-btn c-purple nl-two" data-go="royal"><b>${flag(draft.royal ? ROY_RANKS[draft.royal].ico : "royal/broom.png")}${draft.royal ? royWord(draft.royal, draft.g) : FL_I18N.L("MENUS_AND_COMMONER")}<img class="nl-god nl-god-w" src="royal/godmode.png" alt="God Mode"></b><small>${FL_I18N.L("MENUS_AND_ROYAL_STATUS")}</small></button>` : ""}
        ${draft.country === "kp" ? button('data-go="nkfam"', "purple", draft.nkRuling ? L("MENUS_AND_CHILD_OF_THE_LEADER") : L("MENUS_AND_ORDINARY_CITIZEN")) : ""}
        ${mods.birthTraits ? button('data-go="genes"', "yellow", L("MENUS_AND_GENETIC_TRAIT", { FLAG: flag("emoji/1f9e0.png"), ESC: esc(geneCount) })) : ""}
        ${button('data-go="talent"', "orange", draft.talent ? `${flag(TALENTS[draft.talent].ico)}${TALENTS[draft.talent].name}` : L("MENUS_AND_SELECT_YOUR_SPECIAL_TALENT"))}
        ${button('data-go="look"', "yellow", L("MENUS_AND_SELECT_YOUR_APPEARANCE", { GOD_TAG: godTag }))}
        ${button('data-go="attrs"', "yellow", L("MENUS_AND_SELECT_YOUR_ATTRIBUTES", { GOD_TAG: godTag }))}`,
      null,
      start,
    );
    const steps = {
      start: () => setAttrs(),
      million: () =>
        setAttrs({
          money: 1000000,
        }),
      famous: () =>
        setAttrs({
          famous: true,
        }),
      genes: genesStep,
      country: countryStep,
      city: (city) => cityStep(draft.country, city),
      talent: talentStep,
      look: appearanceStep,
      attrs: attrStep,
      name: nameStep,
      gender: genderStep,
      species: speciesStep,
      magic: () => {
        // [Arcana pack] toggles "born magical" (draft.magic); only reachable through the pack's FL_NL_EXTRA button
        draft.magic = !draft.magic;
        nextStep();
      },
      nkfam: NKFAM,
      royal: royalStep,
      year: yearStep,
    };
    each("[data-go]", (tap) => {
      const dest2 = tap.dataset.go;
      if (dest2 === "start" || dest2 === "million" || dest2 === "famous") {
        steps[dest2]();
      } else {
        steps[dest2](1);
      }
    });
    each("[data-reroll]", () => {
      (() => {
        const countryList = Object.keys(COUNTRIES);
        draft.g = chance(0.5) ? "m" : "f";
        draft.country = countryList[Math.floor(Math.random() * countryList.length)];
        draft.city = citiesFor(draft.country);
        draft.first = uname(draft.g, draft.country);
        draft.last = ulast(draft.country);
        draft.typed = false;
        draft.look = randomLooks(draft.g);
        draft.attrs = Object.fromEntries(
          NL_ATTRS.map((attrName) => [
            attrName,
            attrName === "Sexuality" ? rint(0, 33) : attrName === "Insanity" ? rint(0, 15) : rint(5, 100),
          ]),
        );
        draft.talent = null;
        draft.year = draft.era = null;
        draft.royal = null;
      })();
      nextStep();
    });
  };
  const yearStep = (wait = 0) => {
    const yearPanel = show(
      `${backBtn()}<div class="nl-panel">${header(L("MENUS_AND_BIRTH_YEAR"), L("MENUS_AND_PICK_THE_YEAR_YOU_RE"), "emoji/1f4c5.png")}
        <div class="nl-form"><label>${FL_I18N.L("MENUS_AND_BIRTH_YEAR")}</label><input id="nlYear" type="number" inputmode="numeric" min="1800" max="2026" placeholder="Random" value="${draft.year || ""}"></div></div>
        ${button('data-y="save"', L("MENUS_AND_GREEN_NL_SAVE"), FL_I18N.L("BANKING_AND_SAVE"))}${button('data-y="random"', "yellow", L("MENUS_AND_RANDOM_YEAR", { FLAG: flag("emoji/1f3b2.png") }))}`,
      nextStep,
      wait,
    );
    each("[data-y]", (el) => {
      if (el.dataset.y === "random") {
        draft.year = draft.era = null;
        return nextStep(-1);
      }
      let yearVal = parseInt(yearPanel.querySelector("#nlYear").value, 10);
      if (Number.isFinite(yearVal)) {
        yearVal = Math.max(1800, Math.min(2026, yearVal));
        if (yearVal >= 1900 && yearVal < 1980) {
          yearVal = yearVal < 1940 ? 1899 : 1980;
        }
      }
      draft.year = Number.isFinite(yearVal) ? yearVal : null;
      draft.era = draft.year && draft.year < 1900 ? "1800s" : null;
      nextStep(-1);
    });
  };
  const genesStep = (pickDelay = 0) => {
    const genesSet = new Set(draft.genes);
    const genesPanel = (step) => {
      show(
        `${backBtn()}${header(L("MENUS_AND_GENETIC_TRAITS"), L("MENUS_AND_PICK_AS_MANY_AS_YOU"))}\n        ${button('data-g="random"', "yellow", `${flag("stat-emoji/face-smile.png")}None${genesSet.size ? "" : '<img class="nl-ck" src="emoji/2705.png" alt="">'}`)}${BIRTH_TRAITS.map((gene, idx) => button(`data-g="${gene.id}"`, NL_COLS[(idx + 1) % NL_COLS.length], `${flag(btIcon(gene.id))}${gene.name}${genesSet.has(gene.id) ? '<img class="nl-ck" src="emoji/2705.png" alt="">' : ""}`)).join("")}${button('data-g="save"', "green", FL_I18N.L("BANKING_AND_SAVE"))}`,
        nextStep,
        step,
      );
      each("[data-g]", (node) => {
        const mode = node.dataset.g;
        if (mode === "save") {
          draft.genes = [...genesSet];
          return nextStep(-1);
        }
        if (mode === "random") {
          genesSet.clear();
        } else if (genesSet.has(mode)) {
          genesSet.delete(mode);
        } else {
          genesSet.add(mode);
        }
        genesPanel(0);
      });
    };
    genesPanel(pickDelay);
  };
  const countryStep = (pickIdx = 0) => {
    const codes = Object.keys(COUNTRIES).sort((codeA, codeB) =>
      COUNTRIES[codeA][0].localeCompare(COUNTRIES[codeB][0]),
    );
    show(
      `${backBtn()}${header(FL_I18N.L("RELATIONSHIPS_AND_COUNTRY"), L("MENUS_AND_PICK_YOUR_COUNTRY"))}${codes.map((code, idx) => button(`data-c="${code}"`, NL_COLS[idx % NL_COLS.length], `${flag(`flags/${code}.png`)}${COUNTRIES[code][0]}`)).join("")}`,
      nextStep,
      pickIdx,
    );
    each("[data-c]", (node2) => {
      const code2 = node2.dataset.c;
      if (code2 !== draft.country) {
        draft.country = code2;
        draft.city = citiesFor(code2);
        if (!ROYAL_LANDS.includes(code2)) {
          draft.royal = null;
        }
        if (!draft.typed) {
          draft.first = uname(draft.g, code2);
          draft.last = ulast(code2);
        }
      }
      nextStep(-1);
    });
  };
  const cityStep = (pickCity, wait2 = 0) => {
    const cities = ((window.CITIES && CITIES[pickCity]) || [COUNTRIES[pickCity][1]])
      .slice()
      .sort((x, y) => x.localeCompare(y));
    show(
      `${backBtn()}${header(FL_I18N.L("MENUS_AND_CITY"), L("MENUS_AND_PICK_YOUR_PLACE_OR_CITY"))}${cities.map((label, idx2) => button(`data-i="${idx2}"`, NL_COLS[idx2 % NL_COLS.length], `${flag(`flags/${pickCity}.png`)}${label}`)).join("")}`,
      nextStep,
      wait2,
    );
    each("[data-i]", (node3) => {
      draft.city = cities[+node3.dataset.i];
      nextStep(-1);
    });
  };
  const royalStep = (pickRoy = 0) => {
    show(
      `${backBtn()}${header(L("MENUS_AND_ROYAL_STATUS"), L("MENUS_AND_PICK_YOUR_ROYAL_STATUS"))}\n        ${button('data-r=""', draft.royal ? "purple" : "yellow", `${flag("royal/broom.png")}Commoner`)}${ROY_PICKABLE.map((key) => button(`data-r="${key}"`, draft.royal === key ? "yellow" : "purple", `${flag(ROY_RANKS[key].ico)}${royWord(key, draft.g)}`)).join("")}`,
      nextStep,
      pickRoy,
    );
    each("[data-r]", (node4) => {
      draft.royal = node4.dataset.r || null;
      nextStep(-1);
    });
  };
  const talentStep = (pickTalent = 0) => {
    show(
      `${backBtn()}${header(L("MENUS_AND_SPECIAL_TALENT"), L("MENUS_AND_PICK_YOUR_SPECIAL_TALENT"))}\n        ${button('data-t=""', "yellow", `${flag("talent/none.png")}None`)}${Object.entries(
        TALENTS,
      )
        .map(([key2, talent]) => button(`data-t="${key2}"`, "orange", `${flag(talent.ico)}${talent.name}`))
        .join("")}`,
      nextStep,
      pickTalent,
    );
    each("[data-t]", (node5) => {
      draft.talent = node5.dataset.t || null;
      nextStep(-1);
    });
  };
  const appearanceStep = (pickLook = 0) => {
    const lookCopy = {
      ...draft.look,
    };
    const gender3b = draft.g;
    const layers = editing ? stage(editing.age) : 3;
    const layer = (gender3b === "f" ? FACE_LAYERS_F : FACE_LAYERS)[layers];
    const parts = editing
      ? [
          ["eyes", FL_I18N.L("HAIR_AND_EYES")],
          ["skin", FL_I18N.L("MONEY_AND_SKIN")],
          ["brows", FL_I18N.L("MENUS_AND_BROWS")],
          ["hair", FL_I18N.L("HAIR_AND_HAIR")],
          ["xhair", L("MENUS_AND_NEW_HAIRSTYLES")],
          ...(layer.glasses && layer.glasses.length ? [["glasses", FL_I18N.L("MENUS_AND_GLASSES")]] : []),
          ...(gender3b === "m" && editing.age >= 16 ? [["beard", L("MENUS_AND_FACIAL_HAIR")]] : []),
          ...(gangTatsOn()
            ? [
                ["tfh", L("AVATAR_AND_FOREHEAD_TATTOO")],
                ["tcl", L("MENUS_AND_LEFT_CHEEK")],
                ["tcr", L("MENUS_AND_RIGHT_CHEEK")],
                ["ttd", FL_I18N.L("MENUS_AND_TEARDROP")],
              ]
            : []),
          ["tft", L("SALON_SURGERY_FACE_TATTOO")],
        ]
      : [
          ["eyes", FL_I18N.L("HAIR_AND_EYES")],
          ["skin", FL_I18N.L("MONEY_AND_SKIN")],
          ["brows", FL_I18N.L("MENUS_AND_BROWS")],
          ["hair", FL_I18N.L("HAIR_AND_HAIR")],
          ["xhair", L("MENUS_AND_NEW_HAIRSTYLES")],
          ...(gender3b === "m" ? [["beard", L("MENUS_AND_FACIAL_HAIR")]] : []),
          ["scar", FL_I18N.L("SALON_SURGERY_SCARS")],
          ["patch", L("SALON_SURGERY_EYE_PATCH")],
          ...(gangTatsOn()
            ? [
                ["tfh", L("AVATAR_AND_FOREHEAD_TATTOO")],
                ["tcl", L("MENUS_AND_LEFT_CHEEK")],
                ["tcr", L("MENUS_AND_RIGHT_CHEEK")],
                ["ttd", FL_I18N.L("MENUS_AND_TEARDROP")],
              ]
            : []),
          ["tft", L("SALON_SURGERY_FACE_TATTOO")],
        ];
    const tabs = {
      eyes: {
        cols: [NL_EYES, "eyes"],
      },
      skin: {
        cols: [NL_SKIN, "skin"],
      },
      brows: {
        style: ["brow", layer["eyebrows-happy"].length],
      },
      hair: {
        cols: [NL_HAIR, "hair"],
        style: ["hairCut", layer["hair-base"].length],
      },
      xhair: {
        cols: [NL_HAIR, "hair"],
        style: ["xHair", hairPackList().length + 1],
      },
      tfh: {
        style: ["fh", 1],
      },
      tcl: {
        style: ["cl", 1],
      },
      tcr: {
        style: ["cr", 1],
      },
      ttd: {
        style: ["td", 1],
      },
      tft: {
        style: ["faceTat", FULL_FACE_TATS.length],
      },
      beard: {
        style: ["wantBeard", 14],
      },
      glasses: {
        style: ["glasses", (layer.glasses || []).length + 1],
      },
      scar: {
        style: ["scar", ACCESSORIES.scar.length + 1],
      },
      patch: {
        style: ["patch", ACCESSORIES.patch.length + 1],
      },
    };
    let activeTab = "eyes";
    const setColor = (list, value) => {
      if (!/^#[0-9a-f]{6}$/i.test(value || "")) {
        return list[0];
      }
      const hexToRgb = (str) =>
        str
          .slice(1)
          .match(/../g)
          .map((digits) => parseInt(digits, 16));
      return list.reduce((acc, cur) =>
        hexToRgb(cur).reduce((total, comp, idx3) => total + (comp - hexToRgb(value)[idx3]) ** 2, 0) <
        hexToRgb(acc).reduce((sum, comp2, idx4) => sum + (comp2 - hexToRgb(value)[idx4]) ** 2, 0)
          ? cur
          : acc,
      );
    };
    lookCopy.skin = setColor(NL_SKIN, lookCopy.skin);
    lookCopy.eyes = setColor(NL_EYES, lookCopy.eyes);
    lookCopy.scar ??= 0;
    lookCopy.patch ??= 0;
    const arrow2b = (dir) =>
      `<button class="nl-arw" data-step="${dir}" aria-label="${dir > 0 ? FL_I18N.L("MONEY_AND_NEXT") : FL_I18N.L("MENUS_AND_PREVIOUS")}"><svg viewBox="0 0 30 64"><polygon points="${dir > 0 ? "2,2 28,32 2,62" : "28,2 2,32 28,62"}"/></svg></button>`;
    const panelWrap = show(
      `${backBtn()}${header(FL_I18N.L("TIMBER_METALS_APPEARANCE"), editing ? L("MENUS_AND_EDIT_YOUR_S_APPEARANCE", { ESC: esc(editing.role.toLowerCase()) }) : L("MENUS_AND_SELECT_YOUR_APPEARANCE_2"))}<div class="nl-dbl"></div>\n        <div class="nl-stage">${arrow2b(-1)}<div class="nl-look"><canvas width="250" height="250"></canvas></div>${arrow2b(1)}</div>\n        ${button('data-a="save"', L("MENUS_AND_GREEN_NL_SAVE"), FL_I18N.L("BANKING_AND_SAVE"))}\n        <div class="nl-dock"><div class="nl-tabs"></div><div class="nl-sw"></div></div>`,
      nextStep,
      pickLook,
    );
    panelWrap.classList.add("nl-app");
    dragScrollX(panelWrap.querySelector(".nl-tabs"));
    dragScrollX(panelWrap.querySelector(".nl-sw"));
    const ctx = panelWrap.querySelector(".nl-look canvas").getContext("2d");
    const paint = () => {
      const build = ((base) => {
        const lookNow = {
          ...base,
          beard: (gender3b === "m" && base.wantBeard) || 0,
          accRoll: 1,
          hatRoll: 1,
        };
        if (lookNow.eye2 === lookNow.eyes) {
          delete lookNow.eye2;
        }
        if (!editing) {
          geneLook(lookNow, draft.genes);
          if (lookNow.eye2) {
            lookCopy.eye2 = lookNow.eye2;
          } else {
            delete lookCopy.eye2;
          }
        }
        const noAcc = {
          eyewear: null,
          headwear: null,
          mask: null,
          scar: base.scar ? `scar${base.scar}` : null,
          patch: base.patch ? "patch" + (base.patch - 1) : null,
        };
        return composeFace(layers, "happy", lookNow, gender3b, noAcc, {
          genes: true,
        });
      })(lookCopy);
      const json = JSON.stringify(lookCopy);
      build.then((bitmap) => {
        if (JSON.stringify(lookCopy) === json) {
          ctx.clearRect(0, 0, 250, 250);
          ctx.drawImage(bitmap, 0, 0);
        }
      });
    };
    const cycle = (stepBy) => {
      const spec = tabs[activeTab].style;
      if (!spec) {
        return;
      }
      const [tats, tatsList] = spec;
      if (activeTab === "xhair") {
        const hairPacks = hairPackList();
        const nextIdx =
          (((hairPacks.findIndex((tatEntry) => tatEntry[0] === lookCopy.xHair) + 1 + stepBy) % tatsList) +
            tatsList) %
          tatsList;
        if (nextIdx) {
          lookCopy.xHair = hairPacks[nextIdx - 1][0];
        } else {
          delete lookCopy.xHair;
        }
      } else if (activeTab === "tft") {
        const full =
          (((Math.max(
            0,
            FULL_FACE_TATS.findIndex((tat) => tat[0] === (lookCopy.faceTat || null)),
          ) +
            stepBy) %
            tatsList) +
            tatsList) %
          tatsList;
        if (FULL_FACE_TATS[full][0]) {
          lookCopy.faceTat = FULL_FACE_TATS[full][0];
        } else {
          delete lookCopy.faceTat;
        }
      } else if (/^t(fh|cl|cr|td)$/.test(activeTab)) {
        const tatsNow = (lookCopy.tats = {
          fh: null,
          cl: null,
          cr: null,
          td: 0,
          ...myTats(lookCopy),
        });
        const names = tatOpts(tats).map((tat2) => tat2[0]);
        const count = names.length;
        tatsNow[tats] =
          names[(((Math.max(0, names.indexOf(tatsNow[tats])) + stepBy) % count) + count) % count];
      } else {
        lookCopy[tats] =
          ((((lookCopy[tats] ?? (stepBy > 0 ? -1 : 0)) + stepBy) % tatsList) + tatsList) % tatsList;
        if (activeTab === "hair") {
          delete lookCopy.xHair;
        }
      }
      play("choice");
      paint();
    };
    panelWrap
      .querySelectorAll("[data-step]")
      .forEach((node6) => (node6.onclick = () => cycle(+node6.dataset.step)));
    const wrapEl = panelWrap.querySelector(".nl-look");
    let dragX = null;
    wrapEl.addEventListener("pointerdown", (pointerEv) => {
      dragX = pointerEv.clientX;
    });
    wrapEl.addEventListener("pointerup", (upEv) => {
      if (dragX == null) {
        return;
      }
      const delta = upEv.clientX - dragX;
      dragX = null;
      if (Math.abs(delta) > 30) {
        cycle(delta < 0 ? 1 : -1);
      }
    });
    wrapEl.addEventListener("pointerleave", () => {
      dragX = null;
    });
    const refresh = (keep) => {
      const rowEl = tabs[activeTab];
      panelWrap.querySelector(".nl-stage").classList.toggle("no-arw", !rowEl.style);
      panelWrap.querySelector(".nl-tabs").innerHTML = parts
        .map(
          ([tabKey, tabLabel]) =>
            `<button data-tab="${tabKey}" class="${tabKey === activeTab ? "on" : ""}">${tabLabel}</button>`,
        )
        .join("");
      panelWrap.querySelectorAll("[data-tab]").forEach(
        (node7) =>
          (node7.onclick = () => {
            play("choice");
            activeTab = node7.dataset.tab;
            refresh();
          }),
      );
      const swatchRow = panelWrap.querySelector(".nl-sw");
      const prevScroll = keep ? swatchRow.scrollLeft : 0;
      swatchRow.innerHTML = "";
      swatchRow.style.display = rowEl.cols ? "" : "none";
      if (rowEl.cols) {
        const [cols, colIdx] = rowEl.cols;
        cols.forEach((color) => {
          const swatch = document.createElement("button");
          swatch.className = "nl-swatch" + (lookCopy[colIdx] === color ? " on" : "");
          swatch.style.background = color;
          swatch.onclick = () => {
            play("choice");
            lookCopy[colIdx] = color;
            paint();
            refresh(true);
          };
          swatchRow.append(swatch);
        });
      }
      swatchRow.scrollLeft = prevScroll;
      if (!keep) {
        swatchRow.querySelector(".on")?.scrollIntoView({
          inline: "center",
          block: "nearest",
        });
      }
    };
    each("[data-a]", () => {
      draft.look = {
        ...lookCopy,
      };
      nextStep(-1);
    });
    paint();
    refresh();
  };
  const attrStep = (wait3 = 0) => {
    const attrList = editing ? editing.attrList || GOD_ATTRS : NL_ATTRS;
    const rnd = (attrRoll) =>
      attrRoll === "Sexuality" ? rint(0, 33) : attrRoll === "Insanity" ? rint(0, 15) : rint(5, 100);
    const vals = {
      ...Object.fromEntries(NL_ATTRS.map((pair) => [pair, rnd(pair)])),
      ...(draft.attrs || {}),
    };
    const valueOf = (attrValue, val) =>
      attrValue === "Sexuality"
        ? sexualityOf(val)
        : attrValue === "Wealth"
          ? usd(wealthMoney(val))
          : val + "%";
    const icons = {
      Craziness: "emoji/1f92a.png",
      Generosity: "emoji/1f381.png",
      Wealth: "emoji/1f4b0.png",
      ...(document.querySelector(".phone").classList.contains("flui")
        ? {
            "Mental Health": "emoji/1f60a.png",
            Insanity: "emoji/1f92a.png",
          }
        : {
            "Mental Health": "stat-emoji/face-slight-smile.png",
            Insanity: "stat-emoji/face-silly.png",
          }),
    };
    const panel = show(
      `${backBtn()}<div class="nl-panel">${header(FL_I18N.L("MENUS_AND_ATTRIBUTES"), editing ? L("MENUS_AND_EDIT_YOUR_S_ATTRIBUTES", { ESC: esc(editing.role.toLowerCase()) }) : L("MENUS_AND_SELECT_YOUR_ATTRIBUTES_2"))}${attrList.map((attrHtml) => `<div class="nl-attr"><label><img src="${icons[attrHtml] || `newlife/${attrHtml.toLowerCase()}.png`}" alt="">${attrHtml}<b data-v="${attrHtml}">${valueOf(attrHtml, vals[attrHtml])}</b></label><input type="range" min="0" max="100" value="${vals[attrHtml]}" data-s="${attrHtml}"></div>`).join("")}</div>\n        ${button('data-st="save"', L("MENUS_AND_GREEN_NL_SAVE"), FL_I18N.L("BANKING_AND_SAVE"))}`,
      nextStep,
      wait3,
    );
    panel.querySelectorAll("[data-s]").forEach(
      (node8) =>
        (node8.oninput = () => {
          panel.querySelector(`[data-v="${node8.dataset.s}"]`).textContent = valueOf(
            node8.dataset.s,
            +node8.value,
          );
        }),
    );
    each("[data-st]", () => {
      draft.attrs = Object.fromEntries(
        [...panel.querySelectorAll("[data-s]")].map((box) => [box.dataset.s, +box.value]),
      );
      nextStep(-1);
    });
  };
  const nameStep = (wait4 = 0) => {
    const panel = show(
      `${backBtn()}<div class="nl-panel">${header(FL_I18N.L("WAR_AND_NAME"), L("MENUS_AND_SELECT_YOUR_NAME"))}
        <div class="nl-form"><label>${FL_I18N.L("MENUS_AND_FIRST_NAME")}</label><input id="nlFirst" maxlength="24" value="${esc(draft.first)}">
        <label>${FL_I18N.L("TIMBER_METALS_LAST_NAME")}</label><input id="nlLast" maxlength="24" value="${esc(draft.last)}"></div></div>
        ${button('data-n="save"', L("MENUS_AND_GREEN_NL_SAVE"), FL_I18N.L("BANKING_AND_SAVE"))}`,
      nextStep,
      wait4,
    );
    each("[data-n]", () => {
      draft.first = clean(panel.querySelector("#nlFirst").value) || draft.first;
      draft.last = clean(panel.querySelector("#nlLast").value) || draft.last;
      draft.typed = true;
      nextStep(-1);
    });
  };
  const genderStep = (wait5 = 0) => {
    show(
      `${backBtn()}${header(FL_I18N.L("WAR_AND_GENDER_2"), L("MENUS_AND_PICK_YOUR_GENDER"))}\n        ${button('data-gd="m"', "blue", `<span class="nl-sym">&#9794;</span>${FL_I18N.L("WAR_AND_MALE")}`)}${button('data-gd="f"', "pink", `<span class="nl-sym">&#9792;</span>${FL_I18N.L("WAR_AND_FEMALE")}`)}`,
      nextStep,
      wait5,
    );
    each("[data-gd]", (node9) => {
      const gender = node9.dataset.gd;
      if (gender !== draft.g) {
        draft.g = gender;
        if (!draft.typed) {
          draft.first = uname(gender, draft.country);
        }
        draft.look = randomLooks(gender);
      }
      nextStep(-1);
    });
  };
  const speciesStep = (wait6 = 0) => {
    const SPECIES_OPTS = [
      "human",
      FL_I18N.L("PETS_WOLF"),
      L("ERA_ACTIVITIES_RED_FOX"),
      L("MENUS_AND_FENNEC_FOX"),
      FL_I18N.L("PETS_LION"),
      L("PETS_BENGAL_TIGER"),
      FL_I18N.L("PETS_JAGUAR"),
      FL_I18N.L("PETS_LEOPARD"),
      FL_I18N.L("MENUS_AND_CHEETAH"),
      L("MENUS_AND_PANDA_BEAR"),
      L("MENUS_AND_GRIZZLY_BEAR"),
      FL_I18N.L("MENUS_AND_HYENA"),
      FL_I18N.L("MENUS_AND_LYNX"),
      L("MENUS_AND_SNOW_LEOPARD"),
      L("PETS_BLACK_PANTHER"),
      FL_I18N.L("PETS_RABBIT"),
      FL_I18N.L("MENUS_AND_DEER"),
      FL_I18N.L("FERTILITY_AND_OWL"),
      FL_I18N.L("ERA_ACTIVITIES_RAVEN"),
      FL_I18N.L("MENUS_AND_OTTER"),
      L("PETS_KOMODO_DRAGON"),
    ];
    show(
      `${backBtn()}${header(FL_I18N.L("MENUS_AND_SPECIES"), L("MENUS_AND_PICK_YOUR_SPECIES"))}\n        ${SPECIES_OPTS.map((species) => button(`data-sp="${species}"`, "yellow", species === "human" ? FL_I18N.L("MENUS_AND_HUMAN") : FL_I18N.L("MENUS_AND_HYBRID", { SPECIES: species }))).join("")}`,
      nextStep,
      wait6,
    );
    each("[data-sp]", (node10) => {
      draft.species = node10.dataset.sp;
      nextStep(-1);
    });
  };
  const NKFAM = (wait7 = 0) => {
    show(
      `${backBtn()}${header(L("MENUS_AND_BIRTH_STATUS"), L("MENUS_AND_WERE_YOU_BORN_INTO_NORTH"))}\n        ${button('data-nkf="0"', "blue", L("MENUS_AND_ORDINARY_CITIZEN"))}${button('data-nkf="1"', "purple", L("MENUS_AND_CHILD_OF_THE_LEADER"))}`,
      nextStep,
      wait7,
    );
    each("[data-nkf]", (node11) => {
      draft.nkRuling = node11.dataset.nkf === "1";
      nextStep(-1);
    });
  };
  nextStep();
}

// =================================================================================================
// 16. MARKETPLACE AND STAT BOOSTS
// =================================================================================================
const MKT = [
  [
    L("MENUS_AND_BEST_FIRST_PURCHASE"),
    "#f39a12",
    "#fdf6dc",
    [
      ["boss", L("MENUS_AND_BOSS_MODE"), L("MENUS_AND_BUNDLE_AND_SAVE_UNLOCK_ALL"), L("MENUS_AND_BEST_VALUE")],
      ["fighter", L("MENUS_AND_ULTIMATE_FIGHTER_MODE"), L("MENUS_AND_GET_READY_TO_RUMBLE"), "NEW"],
      ["vampire", L("MENUS_AND_VAMPIRE_MODE"), L("MENUS_AND_GO_FOR_THE_JUGULAR"), FL_I18N.L("MENUS_AND_POPULAR")],
      ["director", L("MENUS_AND_MOVIE_DIRECTOR"), L("MENUS_AND_BECOME_A_FAMOUS_MOVIE_DIRECTOR"), "NEW"],
    ],
  ],
  [
    L("MENUS_AND_NABLOOLIFE_ESSENTIALS"),
    "#5e2b5e",
    "#ebe9fb",
    [
      ["luxury", L("MENUS_AND_LUXURY_LIFESTYLE"), L("MENUS_AND_ENJOY_THE_PERKS_OF_BEING"), FL_I18N.L("MENUS_AND_POPULAR")],
      ["outdoor", L("MENUS_AND_OUTDOOR_LIFESTYLE"), L("MENUS_AND_SPEND_TIME_WITH_MOTHER_NATURE")],
    ],
  ],
  [
    L("MENUS_AND_EXPANSION_PACKS"),
    "#203e5e",
    "#e8f1fc",
    [
      ["landlord", L("MENUS_AND_LANDLORD_EXPANSION_PACK"), L("MENUS_AND_MANAGE_TENANTS_UNLOCK_EXCLUSIVE_HOMES"), FL_I18N.L("MENUS_AND_POPULAR")],
      ["casino", L("MENUS_AND_CASINO_EXPANSION_PACK"), L("MENUS_AND_START_YOUR_OWN_CASINO"), FL_I18N.L("MENUS_AND_POPULAR")],
      ["racing", L("MENUS_AND_RACING_EXPANSION_PACK"), L("MENUS_AND_COMPETE_IN_STREET_RACES_F1")],
      ["agent", L("MENUS_AND_SECRET_AGENT_EXPANSION_PACK"), L("MENUS_AND_START_A_SPY_AGENCY_TAKE")],
      ["blackmarket", L("MENUS_AND_BLACK_MARKET_EXPANSION_PACK"), L("MENUS_AND_OPEN_A_MUSEUM_PURCHASE_CONTRABAND")],
      ["zoo", L("MENUS_AND_ZOO_EXPANSION_PACK"), L("MENUS_AND_OPEN_YOUR_OWN_ZOO_COLLECT")],
    ],
  ],
  [
    FL_I18N.L("MENUS_AND_BUNDLES"),
    "#f39a12",
    "#fdf6dc",
    [
      ["fame", L("MENUS_AND_FAME_FORTUNE_BUNDLE"), L("MENUS_AND_LIVE_A_LIFE_OF_PURE"), null, "$22.99"],
      ["crimepays", L("MENUS_AND_CRIME_PAYS_BUNDLE"), L("MENUS_AND_BECOME_NABLOOLIFE_S_WEALTHIEST_CRIME"), null, "$15.99"],
      ["party", L("MENUS_AND_PARTY_ANIMAL_BUNDLE"), L("MENUS_AND_TAKE_A_WALK_ON_THE"), null, "$27.99"],
    ],
  ],
  [
    FL_I18N.L("MENUS_AND_ITEMS"),
    "#8b6a2f",
    "#f6edd5",
    [
      ["resume", L("PERK_RESUME"), L("MENUS_AND_GET_THAT_DREAM_JOB"), FL_I18N.L("MENUS_AND_POPULAR")],
      ["diploma", L("PERK_DIPLOMA"), L("MENUS_AND_BECOME_AN_OVERNIGHT_EXPERT"), FL_I18N.L("MENUS_AND_POPULAR")],
      ["pacifier", L("PERK_PACIFIER"), L("MENUS_AND_MAKE_YOUR_DREAM_BABIES")],
      ["bracelet", L("PERK_BRACELET"), L("MENUS_AND_BECOME_EVERYONE_S_FAVORITE_PERSON")],
      ["blade", L("PERK_BLADE"), L("MENUS_AND_GET_AWAY_WITH_MURDER")],
      ["aura", L("PERK_AURA"), L("MENUS_AND_GENERATE_SWAG_WITHOUT_TRYING")],
      ["jailcard", L("CRIME_AND_GET_OUT_OF_JAIL_FREE"), L("CRIME_AND_GET_OUT_OF_JAIL_WHENEVER")],
      ["pixie", L("PERK_PIXIE"), L("MENUS_AND_EMBARK_ON_THE_TRIP_OF")],
      ["neko", L("PERK_NEKO"), L("MENUS_AND_MAKE_IT_RAIN")],
      ["passport", L("TIMBER_METALS_GOLDEN_PASSPORT"), L("MENUS_AND_EMIGRATE_TO_ANY_COUNTRY_OF")],
      ["piggy", L("PERK_PIGGY"), L("MENUS_AND_GET_RICH_QUICK")],
      ["wrench", L("PERK_WRENCH"), L("MENUS_AND_AUTO_MAINTAIN_ALL_OF_YOUR")],
      ["potion", L("PERK_POTION"), L("MENUS_AND_NEVER_CATCH_AN_STD")],
    ],
  ],
  [
    FL_I18N.L("MENUS_AND_MISCELLANEOUS"),
    "#8e2c2c",
    "#fbe6e6",
    [
      ["streak", L("MENUS_AND_STREAK_SAVERS_X5"), L("MENUS_AND_KEEP_YOUR_STREAK_ALIVE")],
      ["vault", L("MENUS_AND_CHALLENGE_VAULT"), L("MENUS_AND_GAIN_ACCESS_TO_PAST_CHALLENGES")],
      ["superstar", FL_I18N.L("MENUS_AND_SUPERSTAR"), L("MENUS_AND_UNLOCK_AN_EXCLUSIVE_NABLOOLIFE_THEME")],
    ],
  ],
];
const MKT_OWNED = [
  ["bitizen", FL_I18N.L("MENUS_AND_BITIZENSHIP"), L("MENUS_AND_GET_RID_OF_ADS_PLAY")],
  ["godmode", L("MENUS_AND_GOD_MODE"), L("MENUS_AND_CUSTOMIZE_NEW_LIVES_START_ROYAL")],
  ["investor", L("MENUS_AND_INVESTOR_EXPANSION_PACK"), L("MENUS_AND_INVEST_IN_STOCKS_BONDS_CRYPTO")],
  ["cult", L("MENUS_AND_CULT_EXPANSION_PACK"), L("MENUS_AND_START_A_COMMUNE_LEAD_YOUR")],
  ["hollywood", L("MENUS_AND_HOLLYWOOD_STAR"), L("MENUS_AND_SKYROCKET_YOUR_WAY_TO_STARDOM")],
  ["actor", FL_I18N.L("JOBS_ACTOR"), L("JOBS_AND_BECOME_A_FAMOUS_TV_OR")],
  ["astronaut", FL_I18N.L("JOBS_ASTRONAUT"), L("JOBS_AND_EXPLORE_THE_COSMOS")],
  ["business", FL_I18N.L("KID_EVENTS_BUSINESS"), L("JOBS_AND_START_UP_ACQUIRE_OR_LEAD")],
  ["dealer", FL_I18N.L("JOBS_AND_DEALER"), L("JOBS_AND_JOIN_A_DRUG_CARTEL")],
  ["mafia", FL_I18N.L("JOBS_MAFIA"), L("JOBS_AND_JOIN_AN_ORGANIZED_CRIME_SYNDICATE")],
  ["model", FL_I18N.L("JOBS_MODEL"), L("JOBS_AND_BECOME_A_FAMOUS_SUPERMODEL")],
  ["producer", L("JOBS_MUSIC_PRODUCER"), L("JOBS_AND_BECOME_A_FAMOUS_MUSIC_PRODUCER")],
  ["musician", FL_I18N.L("JOBS_MUSICIAN"), L("JOBS_AND_JOIN_A_BAND_OR_GO")],
  ["politician", FL_I18N.L("JOBS_POLITICIAN"), L("MENUS_AND_RUN_FOR_POLITICAL_OFFICE")],
  ["athlete", L("JOBS_AND_PRO_ATHLETE"), L("JOBS_AND_BECOME_A_PROFESSIONAL_ATHLETE")],
  ["hustler", L("JOBS_STREET_HUSTLER"), L("JOBS_AND_HIT_THE_STREETS_AND_GET")],
  ["timemachine", L("MENUS_AND_UNLIMITED_TIME_MACHINE"), L("MENUS_AND_GO_BACK_IN_TIME_AS")],
];
SND.boost = new Audio("sounds/a16_sndBoost.wav");
const LOOKS_BOOSTS = [
  [
    `A friend who is a plastic surgeon offers you a free calf implant procedure, telling you {he} doesn't know anyone who could use them as much as you.<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_FEELING_INSECURE")}`,
    L("MENUS_AND_LET_S_DO_IT"),
    L("MENUS_AND_NO_MAYBE_I_LL_TRY"),
    L("MENUS_AND_YOU_ACCEPTED_A_PLASTIC_SURGEON"),
  ],
  [
    `${FL_I18N.L("MENUS_AND_A_CELEBRITY_MAKEUP_ARTIST_SPOTS")}<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_AVOIDING_MIRRORS")}`,
    L("MENUS_AND_MAKE_ME_OVER"),
    L("MENUS_AND_NO_THANKS_I_LIKE_MY"),
    L("MENUS_AND_YOU_LET_A_CELEBRITY_MAKEUP"),
  ],
  [
    `Your dentist offers to whiten and straighten your teeth for free if you'll let {him} use your before and after photos in an ad.<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_HIDING_YOUR")}`,
    L("MENUS_AND_SMILE_FOR_THE_CAMERA"),
    L("MENUS_AND_NO_I_LL_KEEP_MY"),
    L("MENUS_AND_YOU_LET_YOUR_DENTIST_FIX"),
  ],
  [
    `A personal trainer at your gym says {he} can turn your body around in a month, free of charge, if you follow {his} plan.<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_FEELING_OUT")}`,
    L("MENUS_AND_SIGN_ME_UP"),
    L("MENUS_AND_NO_THE_COUCH_IS_CALLING"),
    L("MENUS_AND_YOU_TOOK_A_PERSONAL_TRAINER"),
  ],
  [
    `A dermatologist friend offers you a free laser treatment for your skin, saying {he} has seen worse but not by much.<br><br>${FL_I18N.L("MENUS_AND_YOUR_SKIN_HAS_BEEN_BOTHERING")}`,
    L("MENUS_AND_ZAP_AWAY"),
    L("MENUS_AND_NO_LASERS_SCARE_ME"),
    L("MENUS_AND_YOU_GOT_A_FREE_LASER"),
  ],
];
/** Stat boosts you can buy; each one lists its own possible effects. */
const STAT_BOOSTS = {
  Looks: {
    ico: "mkt/fire.png",
    titles: [L("MENUS_AND_MUCH_SEXIER"), L("MENUS_AND_GLOW_UP"), L("MENUS_AND_LOOKING_GOOD")],
    list: LOOKS_BOOSTS,
  },
  Health: {
    ico: "stat-emoji/heart-red.png",
    titles: [L("MENUS_AND_FEELING_GREAT"), L("MENUS_AND_HEALTHY_AS_A_HORSE"), L("MENUS_AND_NEW_LEASE_ON_LIFE")],
    list: [
      [
        `A friend tells you {his} rowing team needs a replacement for the week.<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_LOOKING_FOR")}`,
        L("MENUS_AND_WHERE_S_MY_PADDLE"),
        L("MENUS_AND_I_PREFER_SPEEDBOATS"),
        L("MENUS_AND_YOU_FILLED_IN_ON_YOUR"),
      ],
      [
        `${FL_I18N.L("MENUS_AND_A_NUTRITIONIST_AT_THE_FARMERS")}<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_EATING_NOTHING")}`,
        L("MENUS_AND_FEED_ME_KALE"),
        L("MENUS_AND_PASS_THE_FRIES"),
        L("MENUS_AND_YOU_LET_A_NUTRITIONIST_PLAN"),
      ],
      [
        `A neighbor invites you to join {his} morning running club.<br><br>${FL_I18N.L("MENUS_AND_YOU_GET_WINDED_WALKING_UP")}`,
        L("MENUS_AND_LACE_UP_MY_SNEAKERS"),
        L("MENUS_AND_I_ONLY_RUN_LATE"),
        L("MENUS_AND_YOU_JOINED_YOUR_NEIGHBOR_S"),
      ],
      [
        `${FL_I18N.L("MENUS_AND_A_YOGA_INSTRUCTOR_OFFERS_YOU")}<br><br>${FL_I18N.L("MENUS_AND_YOUR_BACK_HAS_BEEN_KILLING")}`,
        FL_I18N.L("MENUS_AND_NAMASTE"),
        L("MENUS_AND_I_M_NOT_THAT_FLEXIBLE"),
        L("MENUS_AND_YOU_TOOK_A_FREE_MONTH"),
      ],
    ],
  },
  Happiness: {
    ico: "stat-emoji/face-xd.png",
    titles: [L("MENUS_AND_GOOD_VIBES"), L("MENUS_AND_FEELING_BETTER"), L("MENUS_AND_TURNED_THAT_FROWN_UPSIDE_DOWN")],
    list: [
      [
        `${FL_I18N.L("MENUS_AND_A_FRIEND_INVITES_YOU_TO")}<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_FEELING_DOWN")}`,
        L("MENUS_AND_BRING_ON_THE_PUPPIES"),
        L("MENUS_AND_I_M_MORE_OF_A"),
        L("MENUS_AND_YOU_SPENT_THE_AFTERNOON_CUDDLING"),
      ],
      [
        `${FL_I18N.L("MENUS_AND_YOUR_COWORKER_HAS_A_SPARE")}<br><br>${FL_I18N.L("MENUS_AND_YOU_HAVEN_T_LAUGHED_IN")}`,
        L("MENUS_AND_MAKE_ME_LAUGH"),
        L("MENUS_AND_I_D_RATHER_MOPE"),
        L("MENUS_AND_YOU_WENT_TO_A_STAND"),
      ],
      [
        `${FL_I18N.L("MENUS_AND_A_SPA_OFFERS_YOU_A")}<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_SO_STRESSED")}`,
        L("MENUS_AND_TREAT_YOURSELF"),
        L("MENUS_AND_SPAS_ARE_OVERRATED"),
        L("MENUS_AND_YOU_SPENT_A_FREE_DAY"),
      ],
    ],
  },
  Smarts: {
    ico: "stat-emoji/brain.png",
    titles: [L("MENUS_AND_BIG_BRAIN"), L("MENUS_AND_SMARTY_PANTS"), L("MENUS_AND_KNOWLEDGE_IS_POWER")],
    list: [
      [
        `A retired professor offers to tutor you for free in exchange for help with {his} garden.<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_FEELING_A")}`,
        L("MENUS_AND_TEACH_ME_EVERYTHING"),
        L("MENUS_AND_I_HATE_GARDENING"),
        L("MENUS_AND_YOU_TRADED_GARDEN_WORK_FOR"),
      ],
      [
        `${FL_I18N.L("MENUS_AND_YOUR_LOCAL_LIBRARY_IS_OFFERING")}<br><br>${FL_I18N.L("MENUS_AND_YOU_HAVEN_T_FINISHED_A")}`,
        L("MENUS_AND_SIGN_ME_UP"),
        L("MENUS_AND_BOOKS_ARE_BORING"),
        L("MENUS_AND_YOU_TOOK_A_FREE_SPEED"),
      ],
      [
        `${FL_I18N.L("MENUS_AND_A_CHESS_CLUB_INVITES_YOU")}<br><br>${FL_I18N.L("MENUS_AND_YOU_VE_BEEN_LOOKING_FOR_2")}`,
        FL_I18N.L("MENUS_AND_CHECKMATE"),
        L("MENUS_AND_CHESS_IS_FOR_NERDS"),
        L("MENUS_AND_YOU_JOINED_A_WEEKLY_CHESS"),
      ],
    ],
  },
};
function statBoost(stat) {
  state.boosts ||= {};
  if (state.boosts[stat] === state.age || state.dead || !STAT_BOOSTS[stat]) {
    return;
  }
  const boost = STAT_BOOSTS[stat];
  const seen = ((state.boostSeen ||= {})[stat] ||= []);
  let pool = boost.list.filter((item, i) => !seen.includes(i));
  if (!pool.length) {
    seen.length = 0;
    pool = boost.list;
  }
  const n13b = any(pool);
  seen.push(boost.list.indexOf(n13b));
  const [s6b, r4b, i2b, l2b] = n13b;
  const sex = chance(0.5) ? "m" : "f";
  const fill = (makeText) =>
    makeText
      .replace(/\{he\}/g, sex === "m" ? "he" : "she")
      .replace(/\{him\}/g, sex === "m" ? "him" : "her")
      .replace(/\{his\}/g, sex === "m" ? "his" : "her");
  const val = state.stats[stat];
  play("boost");
  jCard({
    tag: FL_I18N.L("MENUS_AND_BOOST"),
    iconSrc: boost.ico,
    title: stat,
    lead: `${fill(s6b)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    bars: [[FL_I18N.L("MENUS_AND_YOUR", { STAT: stat }), val, val < 13 ? "#b3261e" : barCol(val)]],
    choices: [
      [
        r4b,
        () => {
          state.boosts[stat] = state.age;
          state.stats[stat] = clamp(val + rint(10, 25));
          renderStats();
          play("boost");
          say(
            fill(l2b)
              .replace(/^You /, "I ")
              .replace(/\byour\b/g, "my"),
          );
          notice(
            any(boost.titles),
            fill(l2b),
            null,
            true,
            `<div class="ev-bars nb"><b>${FL_I18N.L("MENUS_AND_OLD", { STAT: stat })}</b><i><u style="width:${Math.max(val, 2)}%;background:${barCol(val)}"></u></i><b>${FL_I18N.L("MENUS_AND_NEW", { STAT: stat })}</b><i><u style="width:${state.stats[stat]}%;background:${barCol(state.stats[stat])}"></u></i></div>`,
          );
        },
      ],
      [
        i2b,
        () => {
          state.boosts[stat] = state.age;
          renderStats();
          say(L("MENUS_AND_I_PASSED_ON_A_CHANCE", { TO_LOWER_CASE: stat.toLowerCase() }));
        },
      ],
    ],
  });
}
stats.addEventListener("click", (click) => {
  const target = click.target.closest("[data-boost]");
  if (target) {
    statBoost(target.dataset.boost);
  }
});
new MutationObserver(() => {
  if (!screen.classList.contains("open") && screen.classList.contains("mkt")) {
    screen.classList.remove("mkt");
  }
}).observe(screen, {
  attributes: true,
  attributeFilter: ["class"],
});
const mktOwned = () => {
  try {
    return JSON.parse(localStorage.getItem("bitlifepp-owned") || "[]");
  } catch {
    return [];
  }
};
