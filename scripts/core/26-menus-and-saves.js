// Main menu, community, leaderboards, themes, mod settings, the family tree setup, saving lives,
// switching to another person, the new-life menu and the marketplace boosts.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. MAIN MENU (line 27)
//  2. COMMUNITY AND LEADERBOARDS (line 180)
//  3. CUSTOM LIFE (line 361)
//  4. THEMES AND THE PHONE LOOK (line 399)
//  5. 2018 ICON SWAP (line 464)
//  6. THEMES SCREEN (line 542)
//  7. MOD SETTINGS (line 667)
//  8. FAMILY TREE SCREEN (line 1028)
//  9. FAMILY TREE NAMES AND ANCESTORS (line 1158)
//  10. ROYAL FAMILIES (line 1231)
//  11. CAVE ANCESTORS (line 1465)
//  12. FAMILY TREE PACKS AND PREPARATION (line 1615)
//  13. SAVING LIVES (line 1874)
//  14. SWITCHING TO ANOTHER PERSON (line 2074)
//  15. PAST LIVES AND THE HEIR (line 2802)
//  16. NEW LIFE MENU (line 2882)
//  17. MARKETPLACE AND STAT BOOSTS (line 3797)

// =================================================================================================
// 1. MAIN MENU
// =================================================================================================
function openMainMenu() {
  syncProfile();
  sProfile.replaceChildren();
  sTitle.textContent = "MAIN MENU";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const row = (id, img, label, note, arrow = CHEV, extra = "") =>
    `<div class="row mm ${extra}" data-mm="${id}"><img src="${img}"><div class="t"><b>${label}</b>${note ? `<span>${note}</span>` : ""}</div>${arrow}</div>`;
  const menuIcon = (name) => `menu/${name}.png`;
  const accCount = Object.values(state.acc).filter(Boolean).length;
  sList.innerHTML =
    '<div class="sec">Store</div>' +
    row("market", menuIcon("cart"), "BitLife++ Marketplace", "Discover new ways to play!", CHEV, "mm-gold") +
    '<div class="sec">My Lives</div>' +
    row("newlife", menuIcon("bang"), "New Life", "Save this life and start a new one", DOTS) +
    row("save", menuIcon("floppy-disk"), "Save Life", "Save this life in this browser", DOTS) +
    row("lives", menuIcon("users"), "View Past Lives", "Switch between your saved lives") +
    '<div class="sec">My Stuff</div>' +
    row("stuff", menuIcon("shopping-bags"), "My Stuff", "Use your account-wide perks", DOTS) +
    '<div class="sec">Community</div>' +
    row(
      "community",
      "emoji/1f5e3-fe0f.png",
      "BitLife++ Community",
      "See what other BitLife players are doing",
    ) +
    '<div class="sec">Collectibles</div>' +
    row("acc", menuIcon("hat-womens"), `Accessories <em>(${accCount})</em>`, "Own them all") +
    row("ach", menuIcon("trophy"), `Achievements <em>(${achSeen.size}/410)</em>`, "Earn them all") +
    '<div class="sec">Stats</div>' +
    row("cemetery", menuIcon("skull-and-bones"), "Cemetery", "Compare your past lives") +
    '<div class="sec">Configure</div>' +
    row("cities", menuIcon("cityscape"), "Custom Cities", "Add your hometown to the game!") +
    row("people", menuIcon("hand-writing"), "Custom People", "Make your friends appear in the game!") +
    row("sports", menuIcon("basketball"), "Edit Sports Teams", "Change team names & more!") +
    row("fav", menuIcon("heart-yellow"), "Favorite Activities", "Customize your favorites") +
    row("help", menuIcon("help-center"), "Help", "Seek help and/or contact us", DOTS) +
    row("jobpacks", menuIcon("top-hat"), "Job Packs", "Collect them all", "", "dis") +
    row("expansion", "emoji/1f4bc.png", "Expansion Packs", "") +
    row("settings", menuIcon("gear"), "Settings", "", CHEV, "") +
    row("themes", menuIcon("moon-crescent"), "Themes", "") +
    row("redeem", menuIcon("star"), "Redeem Code", "Redeem a gift code", DOTS) +
    '<div class="mm-foot">NaBlooLife v0.2<br>99% bug-free. The other 1% is a feature.<span class="solo">Made by Nan089111 and ItzBloodie.dev</span></div>';
  const phone = document.querySelector(".phone");
  const flat = phone.classList.contains("flui") && !phone.classList.contains("y2018");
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
      redeemText.textContent = "Redeem a mod code";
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
    jobpacks: () => notice("Error", "Job Packs are not available right now.", null, true),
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
          ? notice("Success", "You've successfully saved this life in this browser!", null, true)
          : notice(
              "Not Saved",
              "This life couldn't be saved. Your browser may be blocking site storage (private mode) or it's full.",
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
      iosConfirm("Confirm", "Do you want to save your current life and start a new life?", done);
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
  sTitle.textContent = "BITLIFE COMMUNITY";
  sSub.style.display = "none";
  sBack.innerHTML = back ? BACK_ICON : X_ICON;
  sBack.onclick = back || (() => screen.classList.remove("open"));
  const socialRow = (icon, handle, count, label) =>
    `<div class="row cm" data-cm><img src="community/${icon}.png"><div class="t"><b>${handle}${count ? ` <em>(${count})</em>` : ""}</b><span>${label}</span></div>${DOTS}</div>`;
  sList.innerHTML =
    '<div class="sec">Social Media</div>' +
    socialRow("social-instagram", "@BitLifeApp", "Instagram", "Enjoy our favorite BitLife memes") +
    socialRow("social-snapchat", "BitLifeApp", "Snapchat", "Get your BitLife news in a Snap") +
    socialRow("social-tiktok", "@BitLifeApp", "TikTok", "Follow our official TikTok account") +
    socialRow("social-twitter", "@BitLifeApp", "Twitter", "Keep up on news from BitLife HQ") +
    socialRow("social-youtube", "/BitLifeApp", "YouTube", "View our favorite BitLife videos") +
    socialRow("help-center", "BitLife Support", "", "Visit our help center") +
    socialRow("help-center", "BitLife Account", "", "Request account deletion") +
    '<div class="act-surrender cm-tell" data-cm><img src="community/shout.png" alt=""><span>Tell a Friend...</span></div>';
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
  ["age", "Age"],
  ["networth", "Net Worth"],
  ["children", "Children"],
  ["lovers", "Lovers"],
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
    ? `Age ${person.age}`
    : col === "networth"
      ? `${person.net_worth < 0 ? "-" : ""}$${Math.abs(person.net_worth).toLocaleString("en-US")}`
      : col === "children"
        ? `${person.children} ${person.children === 1 ? "Child" : "Children"}`
        : `${person.lovers} ${person.lovers === 1 ? "Lover" : "Lovers"}`;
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
    return notice("Error", "Error", null, true);
  }
  syncProfile();
  sProfile.replaceChildren();
  sTitle.textContent = "TODAY'S LEADERBOARDS";
  sSub.style.display = "none";
  screen.classList.add("lb");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => {
    screen.classList.remove("lb");
    openMainMenu();
  };
  const key = LB_COL[sort];
  sList.innerHTML = `<div class="lb-sort"><span>Sort by:</span>${LB_SORTS.map(([lbKey, label]) => `<a data-lb="${lbKey}"${lbKey === sort ? ' class="on"' : ""}>${label}</a>`).join("")}</div><div class="sec">Version 0.2</div>${data.length ? data.map((entry) => `<div class="row lb-row cm"><img src="flags/${lbEsc(entry.country)}.png" alt=""><div class="t"><b>${((row) => 1 + data.filter((item) => item[key] > row[key]).length)(entry)}. ${lbEsc(entry.name)} <em>(${lbScore(entry, sort)})</em></b><span>Played in ${lbEsc(entry.city)}</span></div></div>`).join("") : '<div class="lb-empty">No scores in the last 24 hours yet.</div>'}`;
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
    "Today's Leaderboards",
    "These are the top scores in the world over the last 24 hours.<br><br>Each new score lasts for one day on the leaderboard before falling off!<br><br>Net Worth scores are recorded for the first life in a legacy only!",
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
  sTitle.textContent = "CUSTOM LIFE";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMainMenu;
  const chosen = new Set();
  sList.innerHTML =
    '<div class="sec">Birth Traits</div>' +
    BIRTH_TRAITS.map(
      (gene) =>
        `<div class="row cl-row" data-gene="${gene.id}"><img src="${btIcon(gene.id)}"><div class="t"><b>${gene.name}</b><span>${gene.desc}</span></div><img class="ck" src="${modBox(false)}"></div>`,
    ).join("") +
    '<div class="cl-go"><span>Tick the traits you want to be born with. Leave them all unticked for none.</span><button id="clStart">Start Life</button></div>';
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
    return localStorage.getItem(THEME_KEY) || "dark";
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
  phoneEl.classList.toggle("y2018", theme === "2018");
  phoneEl.classList.toggle("famous-theme", theme === "famous" || theme === "famous-dark");
  phoneEl.classList.toggle("halloween", theme === "halloween" || theme === "halloween-dark");
  if (theme !== "halloween" && theme !== "halloween-dark" && state.acc && state.acc.mask) {
    state.acc.mask = null;
    try {
      renderAvatar();
    } catch {}
  }
};
/** Icons from the 2018 look: swapped in when the phone is set to y2018. */
const OLD_EMOJI = new Set(window.EMOJI_2018 || []);
const JOB2018 = {};
Object.values(JOB_DATA)
  .flat()
  .forEach((group) =>
    (group.items || [group]).forEach((item) => {
      if (item.s && item.e && !JOB2018[item.s]) {
        JOB2018[item.s] = item.e;
      }
    }),
  );

// =================================================================================================
// 5. 2018 ICON SWAP
// =================================================================================================
const swapIcon = (el) => {
  const isOld = phoneEl.classList.contains("y2018");
  const src = el.getAttribute("src") || "";
  if (isOld) {
    const match = src.match(/^([a-z0-9-]+\/[\w-]+)\.png$/);
    let iconKey = match && (window.ICON_2018 || {})[match[1]];
    if (!iconKey && match) {
      const [parts, pieces] = match[1].split("/");
      if (parts !== "pets" || pieces.startsWith("ui-")) {
        if (parts === "houses") {
          iconKey = /house(1|2|4|5|6|7|12|13|15|16|17|20|26)\b|garden/.test(pieces) ? "1f3e1" : "1f3e0";
        } else if (parts !== "cars" || pieces.startsWith("ui-")) {
          if (parts === "job-emoji") {
            const oldJob = JOB2018[pieces];
            if (oldJob) {
              iconKey = oldJob;
            }
          }
        } else {
          iconKey = "1f698";
        }
      } else {
        iconKey = (window.PET_2018 || {})[pieces.replace(/[a-z]$/, "")];
      }
    }
    if (iconKey && !OLD_EMOJI.has(iconKey) && OLD_EMOJI.has(iconKey.replace(/-fe0f/g, ""))) {
      iconKey = iconKey.replace(/-fe0f/g, "");
    }
    if (iconKey && !OLD_EMOJI.has(iconKey)) {
      iconKey = null;
    }
    if (iconKey) {
      el.dataset.newSrc = src;
      el.setAttribute("src", `2018/emoji/${iconKey}.png`);
      return;
    }
    const emojiMatch = src.match(/^emoji\/([0-9a-f-]+)\.png$/);
    if (!emojiMatch) {
      return;
    }
    const code = OLD_EMOJI.has(emojiMatch[1])
      ? emojiMatch[1]
      : OLD_EMOJI.has(emojiMatch[1].replace(/-fe0f/g, ""))
        ? emojiMatch[1].replace(/-fe0f/g, "")
        : null;
    if (code) {
      el.dataset.newSrc = src;
      el.setAttribute("src", `2018/emoji/${code}.png`);
    }
  } else if (el.dataset.newSrc) {
    el.setAttribute("src", el.dataset.newSrc);
    delete el.dataset.newSrc;
  }
};
const swapAllIcons = (root) =>
  (root.matches && root.matches("img")
    ? [root]
    : [...(root.querySelectorAll ? root.querySelectorAll("img") : [])]
  ).forEach(swapIcon);
new MutationObserver((mutations) => {
  if (phoneEl.classList.contains("y2018")) {
    mutations.forEach((mutation) =>
      mutation.type === "attributes"
        ? swapIcon(mutation.target)
        : mutation.addedNodes.forEach((node) => node.nodeType === 1 && swapAllIcons(node)),
    );
  }
}).observe(phoneEl, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["src"],
});
const _applyTheme = applyTheme;

// =================================================================================================
// 6. THEMES SCREEN
// =================================================================================================
function styleRows(style, mark) {
  const settingsUi = window.SETTINGS_UI;
  if (!settingsUi) {
    return "";
  }
  const bitlifeMode = !!settingsUi.settings.bitlifeMode;
  const themeRow = (styleKey, iconSrc, titleText, sub, locked) =>
    `<div class="row th" data-style="${styleKey}"><img src="${iconSrc}"><div class="t"><b>${titleText}</b><span>${sub}</span></div>${((checked) => (style === "superstar" ? `<img class="ck" src="gold/tableCheckbox${checked ? "Checked" : "Unchecked"}.png">` : `<img class="ck" src="menu/Checkbox${checked ? "Checked" : "Unchecked"}${mark}.png">`))(locked)}</div>`;
  const dark = style === "dark";
  return (
    '<div class="sec">Style</div>' +
    themeRow(
      "freelife",
      "freelife/penguin1.png",
      "NaBlooLife Mode",
      "Snowy blue look and the penguin loading screen",
      !bitlifeMode && !dark,
    ) +
    themeRow(
      "freelife-dark",
      "freelife/penguin1.png",
      "NaBlooLife Dark Mode",
      "The snowy blue look on a dark background",
      !bitlifeMode && dark,
    ) +
    themeRow(
      "bitlife",
      "splash/sperm0.png",
      "BitLife Mode",
      "The classic red BitLife++ look and loading screen",
      bitlifeMode,
    )
  );
}
function openThemes() {
  play("choice");
  sTitle.textContent = "THEMES";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMainMenu;
  const activeTheme = liveTheme();
  const suffix = /dark/.test(activeTheme) ? "-dm" : "";
  const themeRowB = (themeKey, themeIcon, themeName, lockedNote, badge) =>
    `<div class="row th${themeOK(themeKey) ? "" : " locked"}" data-th="${themeKey}"><img src="menu/${themeIcon}.png"><div class="t"><b>${themeName}</b><span>${themeOK(themeKey) ? lockedNote : "Locked: needs the Unlock All Themes mod"}</span></div>${badge}</div>`;
  const checkbox = (isCurrent) =>
    activeTheme === "superstar"
      ? `<img class="ck" src="gold/tableCheckbox${activeTheme === isCurrent ? "Checked" : "Unchecked"}.png">`
      : `<img class="ck" src="menu/Checkbox${activeTheme === isCurrent ? "Checked" : "Unchecked"}${suffix}.png">`;
  sList.innerHTML =
    themeRowB("dark", "moon-crescent", "Dark Mode", "Go dark", checkbox("dark")) +
    themeRowB("light", "sun", "Light Mode", "Go light", checkbox("light")) +
    themeRowB("superstar", "star-glowing", "Superstar Mode", "Go superstar", checkbox("superstar")) +
    themeRowB("halloween", "ghost", "Halloween Mode", "Go spooky", checkbox("halloween")) +
    themeRowB("halloween-dark", "bat", "Halloween Dark Mode", "Go extra spooky", checkbox("halloween-dark")) +
    themeRowB("christmas", "xmas-tree", "Christmas Mode", "Go festive", checkbox("christmas")) +
    themeRowB("christmas-dark", "snowflake", "Christmas Dark Mode", "Go frosty", checkbox("christmas-dark")) +
    themeRowB("famous", "star-plain", "Famous Mode", "Live like a star", checkbox("famous")) +
    themeRowB("famous-dark", "star-plain", "Famous Dark Mode", "Star of the night", checkbox("famous-dark")) +
    themeRowB("rainbow", "../emoji/1f308", "Rainbow Mode", "Go RGB", checkbox("rainbow")) +
    themeRowB("2018", "../2018/sperm1", "2018 BitLife", "Go back to where it all began", checkbox("2018")) +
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
            "Theme Locked",
            "Turn on Unlock All Themes in Settings → Mod Workshop to use this theme.",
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
  swapAllIcons(phoneEl);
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
// 7. MOD SETTINGS
// =================================================================================================
const modBox = (isOn) =>
  phoneEl.classList.contains("gold")
    ? `gold/tableCheckbox${isOn ? "Checked" : "Unchecked"}.png`
    : `menu/Checkbox${isOn ? "Checked" : "Unchecked"}${phoneEl.classList.contains("dark") ? "-dm" : ""}.png`;
function openExpansions() {
  play("choice");
  sTitle.textContent = "EXPANSION PACKS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMainMenu;
  var modKey;
  sList.innerHTML = `<div class="sec">Family</div><div class="row" data-mod="${(modKey = "extFamily")}"><img src="${"emoji/1f46a.png"}"><div class="t"><b>${"Extended Family"}</b><span>${"Grandparents, aunts, uncles & cousins + 150 family events"}</span></div><img class="ck" src="${modBox(mods[modKey])}"></div>`;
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
  sTitle.textContent = "MOD WORKSHOP";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => (window.SETTINGS_UI ? SETTINGS_UI.openSettings() : openActivities());
  const modRow = (modId, modLabel, modIcon, modNote) =>
    `<div class="row" data-mod="${modId}"><img src="${modLabel}"><div class="t"><b>${modIcon}</b><span>${modNote}</span></div><img class="ck" src="${modBox(mods[modId])}"></div>`;
  sList.innerHTML =
    '<div class="sec">Mods</div>' +
    modRow(
      "modLoader",
      "ui/gear.png",
      "Verified Mods &amp; Content Packs",
      "Loads them and adds their screens to the Main Menu. Changing this takes effect after a reload",
    ) +
    '<div class="sec">Heirlooms</div>' +
    modRow(
      "keepHeirloom",
      "heirloom/ui-multiPurposeHeirloomIcon.png",
      "Keep Heirloom Button",
      "The Find Heirloom button stays there and never goes away",
    ) +
    '<div class="sec">Gambling</div>' +
    modRow(
      "goldenNeko",
      "casino/neko.png",
      "Golden Neko Statue",
      "Luck at gambling: 20% bigger casino and horse race winnings, and luckier blackjack hits",
    ) +
    '<div class="sec">Jobs</div>' +
    modRow(
      "expandedJobs",
      "emoji/1f354.png",
      "Expanded Job Pack",
      "Restaurant Jobs & Big Employers in Occupation",
    ) +
    modRow(
      "painting",
      "art/ui-palette.png",
      "Painting",
      "Paint, exhibit and sell your art from Occupation and School. Win fans and unlock Fame",
    ) +
    modRow(
      "strictMajors",
      "edu/university.png",
      "Strict Majors",
      "Degree jobs only accept their main major (e.g. Accountant = Accounting), not the alternative majors players have reported",
    ) +
    modRow(
      "easyJobs",
      "emoji/1f4bc.png",
      "Skip Job Requirements",
      "Apply for any job without the right degree, major, experience or rank (the old behavior)",
    ) +
    '<div class="sec">Cars</div>' +
    modRow(
      "accurateCars",
      "cars/suv-red.png",
      "Accurate Car Prices",
      "Real-world prices for every car; worn-out cars sell for less",
    ) +
    modRow(
      "extendedCars",
      "cars/tesla-model-s.png",
      "Extended Cars",
      "Adds custom cars like the Tesla Model S and Cybertruck to the dealerships",
    ) +
    '<div class="sec">Life Story</div>' +
    modRow(
      "showYear",
      "emoji/1f4c5.png",
      "Show Year",
      'Show the calendar year next to your age, e.g. "Age: 5 years (2019)"',
    ) +
    '<div class="sec">Family</div>' +
    modRow(
      "extFamily",
      "emoji/1f46a.png",
      "Extended Family",
      "Grandparents, aunts, uncles & cousins + 150 family events",
    ) +
    modRow(
      "familyTree",
      "emoji/1f333.png",
      "Family Tree",
      "View Family Tree in Assets: your bloodline back 5 generations, with a famous ancestor",
    ) +
    modRow(
      "lateAncestors",
      "ui/skull-and-bones.png",
      "Ancestors",
      "Show your late great-ancestors from the Family Tree under Late Relationships in Relationships",
    ) +
    modRow(
      "famousLife",
      "emoji/1f31f.png",
      "Be Born Into a Famous Life",
      "Your parents & relatives can be celebrities (even megastars): their fame fills your Fame bar (up to 100%) and brings you followers every year",
    ) +
    modRow(
      "birthTraits",
      "genes/heterochromia.png",
      "Birth Traits",
      "Be born with rare genes like heterochromia, werewolf syndrome or two heads. They run in families, and Custom Life lets you pick them",
    ) +
    modRow(
      "showMoney",
      "act/lottery.png",
      "Show Their Money",
      "Profiles show exactly how much money each person has",
    ) +
    modRow(
      "unlimitedGive",
      "rel/givemoney.png",
      "Unlimited Give Money",
      "Give Money has no $10,000 cap. Give anyone as much as you have",
    ) +
    modRow(
      "infiniteLovers",
      "love/date.png",
      "Infinite Lovers",
      "Date as many people as you want at once, with no limit. Your partner never finds out!",
    ) +
    '<div class="sec">Military</div>' +
    modRow(
      "militaryExpanded",
      "mil/x-combat-helmet.png",
      "Military Expanded",
      "MOS careers (sniper, medic, pilot…), Special Forces selection, wars, real medals and rank insignia",
    ) +
    modRow(
      "battleScars",
      "emoji/1fa79.png",
      "Battle Scars",
      "With Military Expanded, some Army & Marines soldiers have scars or an eye patch",
    ) +
    modRow(
      "warReunion",
      "mil/medal-military.png",
      "War Reunions",
      "Veterans get invited to war reunions decades after they served",
    ) +
    modRow(
      "showMedals",
      "mil/medal-first.png",
      "Medals in Assets",
      "Show every military medal you have earned in your Assets tab",
    ) +
    (WS_SHOW_PAPAL
      ? '<div class="sec">Religion</div>' +
        modRow(
          "papal",
          "church/b-church.png",
          "Papal Career Expansion",
          "Follow a career in the Catholic Church, rise through the clergy, become a cardinal, participate in papal conclaves, and potentially become Pope.",
        )
      : "") +
    '<div class="sec">Crime</div>' +
    modRow("crimeDrugs", "crime/pill.png", "Sell Drugs", "Adds Sell Drugs to Activities → Crime") +
    modRow(
      "infiniteGTA",
      "crime/car-front.png",
      "Unlimited Car Theft",
      "Steal as many cars as you want each year instead of 4. You can still get caught!",
    ) +
    modRow(
      "neverCaught",
      "crime/knife.png",
      "Untouchable",
      "You never get caught for murder or car theft. The cops never show up.",
    ) +
    modRow(
      "alwaysWinCourt",
      "prison/gavel.png",
      "Always Win in Court",
      "Every court case ends in Not Guilty, no matter your lawyer or your plea.",
    ) +
    modRow(
      "infamousKillers",
      "emoji/1f4f0.png",
      "Infamous Killers",
      "Going to prison for murder makes you famous. More kills means more fame: a huge count stays at 100% for years, then slowly fades but never fully goes away",
    ) +
    '<div class="sec">Mental Health</div>' +
    modRow(
      "noMentalHealth",
      "emoji/1f9e0.png",
      "Disable Mental Health & Insanity",
      "Turns off the Mental Health and Insanity bars, therapy, conditions, trauma, the psych ward and every Mental Health expansion",
    ) +
    '<div class="sec">Pets</div>' +
    modRow(
      "exoticMarket",
      "pets/ui-exoticpet.png",
      "Exotic Animal Market",
      "See every exotic animal at once, with real-world prices (Activities → Pets)",
    ) +
    modRow(
      "petDiseases",
      "pets/ui-vet.png",
      "Expanded Pet Diseases",
      "Over 100 species-specific illnesses for dogs, cats, small mammals, birds, reptiles, fish, horses and exotics (BitLife's own 6 pet illnesses are always on)",
    ) +
    modRow(
      "petSymptomPopups",
      "emoji/1f4cb.png",
      "Pet Symptom Alerts",
      "When a pet shows signs of illness, a popup tells you as well as the life story",
    ) +
    '<div class="sec">Looks</div>' +
    modRow(
      "modHair",
      "emoji/1f308.png",
      "Hair Customization",
      "Any hairstyle & color, plus rainbow and 100+ hair effects",
    ) +
    modRow(
      "hairPack",
      "emoji/1f487.png",
      "Hair Pack",
      "61 new hairstyles (hip-hop, long, short, plus afros, twists, locs and braids) in Barber Expanded",
    ) +
    modRow(
      "gangTats",
      "tattoo/teardrop.png",
      "Compton Varrio Locos 38St Gang",
      "Gang face tattoos: forehead lettering, 38th St & Street Gang cheek pieces and teardrops. Pick them in New Life → Appearance or Salon & Spa",
    ) +
    modRow(
      "pardinosTats",
      "tattoo/teardrop.png",
      "Barrio Los Pardinos 13",
      "Gang face tattoos: BLP Trece, Barrio Pardinos X3 & Got Barrio P forehead pieces, BLSP cheek pieces and teardrops",
    ) +
    modRow(
      "bloodelTats",
      "tattoo/teardrop.png",
      "Bloodel Street Piru",
      "Gang face tattoos: Bloodel Street Piru, Everybody Killa Gangstaz, WBLST & SPY BP forehead pieces, BLST Piru & Bloodel Piru cheek pieces and teardrops",
    ) +
    modRow(
      "modSkin",
      "emoji/270b.png",
      "Skin Customization",
      "Skin & eye color, plus rainbow and other effects",
    ) +
    modRow(
      "allAccessories",
      "emoji/1f576-fe0f.png",
      "Unlock All Hats & Sunglasses",
      "Wear any hat, crown or pair of glasses",
    ) +
    '<div class="sec">Themes</div>' +
    modRow(
      "allThemes",
      "menu/moon-crescent.png",
      "Unlock All Themes",
      "Use every theme in Main Menu → Themes: Superstar, Halloween, Christmas, Famous, Rainbow and 2018 BitLife",
    ) +
    (WS_SHOW_SOURCE
      ? `<div class="sec">Make Your Own</div><a class="row" id="ghMods" href="${GITHUB_URL}" target="_blank" rel="noopener" style="text-decoration:none;height:auto;min-height:76px;padding-top:12px;padding-bottom:12px"><svg viewBox="0 0 16 16" width="38" height="38" style="flex:none;margin:0 4px"><path fill="#181717" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg><div class="t"><b>Make your own mods</b><span>BitLife++ is a fully recoded version, meaning you can download the source code and put it into any AI code editor and get any option you have ever wanted in BitLife. View my source code here!</span></div>${CHEV}</a>`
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
// 8. FAMILY TREE SCREEN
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
    "Ezekiel",
    "Bartholomew",
    "Cornelius",
    "Silas",
    "Ambrose",
    "Thaddeus",
    "Horace",
    "Elijah",
    "Josiah",
    "Augustus",
    "Clarence",
    "Mortimer",
    "Archibald",
    "Wilbur",
    "Otis",
    "Virgil",
    "Jedediah",
    "Leopold",
    "Rufus",
    "Edmund",
    "Harold",
    "Walter",
    "Chester",
    "Ernest",
  ],
  f: [
    "Mildred",
    "Agnes",
    "Gertrude",
    "Beatrice",
    "Eleanor",
    "Florence",
    "Harriet",
    "Josephine",
    "Clementine",
    "Edith",
    "Mabel",
    "Ida",
    "Opal",
    "Winifred",
    "Cordelia",
    "Prudence",
    "Henrietta",
    "Louisa",
    "Matilda",
    "Dorothy",
    "Violet",
    "Hazel",
    "Ethel",
    "Rosalind",
  ],
};

// =================================================================================================
// 9. FAMILY TREE NAMES AND ANCESTORS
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
// 10. ROYAL FAMILIES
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
        ? "England"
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
          ? `${royWord(rank, sex)} of ${place} (consort)`
          : `${ordinal(nth)} ${royWord(rank, sex)} of ${place}`,
      }),
      anc.look && (anc.look.crown = royCrown(rank, sex)),
      !anc.anc)
    ) {
      const stats = profileOf(anc, ftYears(anc)[1] - ftYears(anc)[0]);
      stats.money = Math.max(stats.money, anc.royal.worth);
      stats.job = "Royalty";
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
      profile.job = "Royalty";
      const royalRel = royalOf(subject);
      if (royalRel && royalRel.royal) {
        profile.marital = royalRel.dead
          ? "Widowed"
          : `Married to ${royWord(royalRel.royal.rank, royalRel.g || royalRel.gender)} ${royalRel.first}`;
      }
    }
    if (!subject.famous) {
      const title = royWord(roy.rank, sexOf);
      const text = roy.consort
        ? `${roy.rank === "monarch" ? "Queen" : title} consort of ${roy.place}`
        : roy.title;
      const year = Math.min(endYr - 1, startYr + (roy.consort ? rint(20, 30) : rint(24, 44)));
      const pro = {
        He: sexOf === "f" ? "She" : "He",
        his: sexOf === "f" ? "her" : "his",
        him: sexOf === "f" ? "her" : "him",
      };
      subject.famous = {
        t: roy.consort ? `${roy.rank === "monarch" ? "Queen" : title} Consort` : title,
        ico: "1f451",
        year: year,
        royal: true,
        stars: roy.rank === "monarch" ? 5 : roy.rank === "prince" || roy.rank === "duke" ? 4 : 3,
        hl: roy.founder
          ? `Founded the royal line as the ${roy.title}`
          : roy.consort
            ? `Married into the royal family and became ${text}`
            : `Reigned as the ${roy.title}`,
        story: [
          roy.founder
            ? `In ${year}, ${subject.first} became the very first ${title} of ${roy.place}, founding the dynasty every ${SURNAME} royal descends from.`
            : roy.consort
              ? `${subject.first} married into the royal family and from ${year} reigned beside ${pro.his} spouse as ${text}.`
              : `${subject.first} inherited the title in ${year} and reigned as the ${roy.title}.`,
          `${pro.He} was one of the most recognized people in ${roy.rank === "monarch" ? roy.place : "the kingdom"}, with ${pro.his} portrait on ${roy.rank === "monarch" ? "coins, stamps and banknotes" : "the walls of every grand house"}.`,
        ],
        feats: [
          roy.consort
            ? "Royal wedding watched by " + (roy.rank === "monarch" ? "the whole nation" : "thousands")
            : `Crowned in ${year}`,
          `A fortune of ${usd(roy.worth)}`,
          roy.rank === "monarch" ? "Head of state" : "Member of the nobility",
        ],
        legacy: `${pro.His} ${roy.consort ? "tiara" : "crown"} is still kept in the family vault.`,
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
// 11. CAVE ANCESTORS
// =================================================================================================
const FT_CAVE_NAMES = {
  m: ["Ugo", "Tor", "Grak", "Bru", "Kael", "Rok", "Dag", "Thog", "Oro", "Brak", "Hun", "Zug", "Arn", "Gor"],
  f: [
    "Ayla",
    "Eki",
    "Nara",
    "Sora",
    "Mira",
    "Una",
    "Lia",
    "Tala",
    "Ena",
    "Iska",
    "Reva",
    "Oma",
    "Kira",
    "Vesa",
  ],
};
const FT_CAVE_PLACES = [
  "the Dordogne Valley (France)",
  "the Swabian Jura (Germany)",
  "the Altai Mountains (Siberia)",
  "the Zagros Mountains (Iran)",
  "the Great Rift Valley (East Africa)",
  "the Cantabrian coast (Spain)",
  "the Carpathian Mountains (Romania)",
];
function ftCaveCause(age, sex) {
  return any(
    age < 3
      ? [
          "a fever in the first winter",
          "an infection",
          "the bitter cold of an Ice Age winter",
          "hunger, in a winter when the reindeer herds never came",
        ]
      : age < 14
        ? [
            "a wolf attack while gathering berries",
            "falling from the rocks above the cave",
            "drowning while fishing in the river",
            "a fever no herb could cure",
            "eating poisonous mushrooms",
            "a viper bite",
            "a hyena attack near the camp",
          ]
        : age < 40
          ? [
              "being trampled by a woolly mammoth during a hunt",
              "a cave bear attack",
              "a saber-toothed cat ambush",
              "an infected spear wound",
              "a fight with a rival clan",
              "falling through thin ice on the river",
              "freezing in a blizzard while tracking reindeer",
              "a rockfall inside the cave",
              "an infected tooth",
              "starvation during a harsh winter",
              "being gored by a woolly rhinoceros",
              ...(sex === "f" ? ["complications in childbirth", "complications in childbirth"] : []),
            ]
          : [
              "old age (rare for the Stone Age!)",
              "pneumonia in a long Ice Age winter",
              "a broken hip that never healed",
              "a fever in the cold season",
            ],
  );
}
function ftCaveClan() {
  const clan =
    any(["Bear", "River", "Wolf", "Mammoth", "Elk", "Raven", "Flint", "Fire", "Cave Lion", "Reindeer"]) +
    " Clan";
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
      ? `complications giving birth to ${kids[kids.length - 1].first}`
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
// 12. FAMILY TREE PACKS AND PREPARATION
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
  "regionally famous": "Regionally famous",
  "nationally recognized": "Nationally recognized",
  "internationally known": "Internationally known",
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
      `Left behind ${fameRow[12]}`,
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
// 13. SAVING LIVES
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
      fail(new Error("IndexedDB timeout"));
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
      return fail(new Error("IndexedDB blocked"));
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
// 14. SWITCHING TO ANOTHER PERSON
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
    state.job ? state.job.t : state.age >= 65 ? "Retired" : state.age >= 18 ? "Unemployed" : "Student";
  const myProf = () => ({
    job: myJob(),
    money: state.money,
    edu: state.edu,
    marital: state.spouse ? "Married" : "Single",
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
              marital: state.spouse ? "Married" : "Single",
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
      `My ${parentWord}, ${otherParent}, passed away. I'm carrying on the family story.`,
      relatives.money
        ? `I inherited ${usd(relatives.money)} from my ${parentWord}'s will.`
        : plan
          ? `My ${parentWord}'s will left everything to ${plan.label}.`
          : state.will
            ? `My ${parentWord}'s will left me nothing.`
            : `My ${parentWord} never wrote a will, so I didn't inherit any${relatives.ore || relatives.claims || relatives.homes || relatives.farm || relatives.metals || relatives.biz || relatives.patents ? " money" : "thing"}.`,
      ...(relatives.ore || relatives.claims
        ? [
            `The family's ${[relatives.ore ? "ore and minerals" : "", relatives.claims ? "mining claim" + (relatives.claims.length > 1 ? "s" : "") : ""].filter(Boolean).join(" and ")} passed down to me.`,
          ]
        : []),
      ...(relatives.farm ? [`I inherited the family farm, ${relatives.farm.name}.`] : []),
      ...(relatives.metals ? ["I inherited the family's gold and silver."] : []),
      ...(relatives.biz
        ? [
            `I inherited the family business${relatives.biz.length > 1 ? "es" : ""}: ${relatives.biz.map((houseName) => houseName.name).join(", ")}.`,
          ]
        : []),
      ...(relatives.patents
        ? [
            `I inherited the family's patent${relatives.patents.length > 1 ? "s" : ""} and the royalties that come with ${relatives.patents.length > 1 ? "them" : "it"}.`,
          ]
        : []),
      ...(relatives.homes
        ? [
            `I inherited the family ${relatives.homes.length > 1 ? `homes: ${relatives.homes.map((homeName) => `the ${homeName.name.toLowerCase()}`).join(", ")}` : `${relatives.homes[0].name.toLowerCase()} at ${relatives.homes[0].addr}`}.`,
          ]
        : []),
    ];
    relatives.notice = [
      "A new chapter",
      `You are now ${full}, the ${female === "f" ? "daughter" : "son"} of ${otherParent}.<br><br>${relatives.money ? `Your ${parentWord} left you ${usd(relatives.money)} in the will!` : plan ? `Your ${parentWord}'s will left everything to ${plan.label}.` : state.will ? `Your ${parentWord}'s will left you nothing.` : `Your ${parentWord} didn't write a will, so you didn't inherit anything.`}`,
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
        ? `I switched lives from ${otherParent}, my ${
            {
              parent: female === "f" ? "daughter" : "son",
              child: gender === "f" ? "mother" : "father",
              sibling: gender === "f" ? "sister" : "brother",
              partner: rel.married ? (gender === "f" ? "wife" : "husband") : "partner",
            }[kin]
          }.`
        : "I'm living a brand new life.",
    ];
    relatives.notice = [
      "Switched lives",
      `You are now ${full}${gendered ? `, ${otherParent}'s ${gendered}` : ""}.<br><br>${otherParent}'s life was saved. You can switch back any time from My Lives.`,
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
        Gay: "Gay",
        Lesbian: "Gay",
        Bisexual: "Bisexual",
        Pansexual: "Bisexual",
        Queer: "Bisexual",
      }[rel.sexuality] || "Straight",
  };
  try {
    localStorage.setItem("bitlifepp-pick", JSON.stringify(savedLife));
    localStorage.removeItem(ACTIVE_KEY);
  } catch {}
  lifeLoading(() => saveLife().then(blReload, blReload));
}

// =================================================================================================
// 15. PAST LIVES AND THE HEIR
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
        ? "Retired"
        : age >= 18
          ? "Unemployed"
          : "Student";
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
    "Switch Lives",
    `Leave this life and play as ${person.first} ${person.last || SURNAME} (age ${rel})? This life is saved first.`,
    () => {
      evWrap.classList.remove("open");
      screen.classList.remove("open");
      switchToPerson(person, rel);
    },
  );
const switchRow = (person) =>
  `<div class="row sm" data-a="switch"><img src="night/switch.png"><div class="t"><b>Switch Lives</b><span>Play as ${person}</span></div>${DOTS}</div>`;

// =================================================================================================
// 16. NEW LIFE MENU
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
  "Discipline",
  "Fertility",
  "Happiness",
  "Health",
  "Mental Health",
  "Insanity",
  "Karma",
  "Looks",
  "Sexuality",
  "Smarts",
  "Willpower",
];
const sexualityOf = (roll) => (roll <= 33 ? "Straight" : roll <= 66 ? "Bisexual" : "Gay");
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
          `<button class="nl-back nl-x" data-close>${X_ICON}</button>\n        ${header("God Mode", `Edit your ${esc(editing.role.toLowerCase())}, a ${ageLine}-year old ${editing.g === "f" ? "female" : "male"}.`)}\n        ${pill("name", `<i class="nl-face"></i>${esc(draft.first)}${draft.last ? " " + esc(draft.last) : ""}`, "Name")}\n        ${button('data-go="look"', "yellow", `${boltIcon}Edit ${possessive} appearance`)}\n        ${button('data-go="attrs"', "yellow", `${boltIcon}Edit ${possessive} attributes`)}\n        ${button('data-go="save"', "green nl-save nl-end", "Save")}`,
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
        : `${draft.genes.length} traits`
      : "None";
    show(
      `${closable ? `<button class="nl-back nl-x" data-close>${X_ICON}</button>` : ""}\n        <button class="nl-reroll" data-reroll aria-label="Random name"></button>\n        ${header("New Life", "Start a new life!", "splash/seedling.png")}\n        ${button('data-go="start"', "green", `Start ${esc(draft.first)}'s life!`)}\n        <button class="nl-btn nl-million" data-go="million">Start with $1,000,000!</button>\n        <button class="nl-btn nl-million nl-famous" data-go="famous"><img src="freelife/apple/2b50.png" alt="">Start famous</button>\n        <hr class="nl-line">\n        ${pill("name", `${esc(draft.first)} ${esc(draft.last)}`, "Name")}\n        ${pill("gender", `<span class="nl-sym">${draft.g === "f" ? "&#9792;" : "&#9794;"}</span>${draft.g === "f" ? "Female" : "Male"}`, "Gender")}\n        ${pill("species", draft.species && draft.species !== "human" ? `${draft.species} Hybrid` : "Human", "Species")}\n        ${pill("country", `${flag(`flags/${draft.country}.png`)}${esc(COUNTRIES[draft.country][0])}`, "Country")}\n        ${pill("city", `${flag(`flags/${draft.country}.png`)}${esc(draft.city)}`, "City")}\n        ${pill("year", `${flag(draft.year && draft.year < 1900 ? "emoji/1f3a9.png" : "emoji/1f4c5.png")}${draft.year || "Random"}`, "Birth Year")}\n        ${ROYAL_LANDS.includes(draft.country) ? `<button class="nl-btn c-purple nl-two" data-go="royal"><b>${flag(draft.royal ? ROY_RANKS[draft.royal].ico : "royal/broom.png")}${draft.royal ? royWord(draft.royal, draft.g) : "Commoner"}<img class="nl-god nl-god-w" src="royal/godmode.png" alt="God Mode"></b><small>Royal Status</small></button>` : ""}
        ${draft.country === "kp" ? button('data-go="nkfam"', "purple", draft.nkRuling ? "Child of the Leader" : "Ordinary Citizen") : ""}\n        ${mods.birthTraits ? button('data-go="genes"', "yellow", `${flag("emoji/1f9e0.png")}Genetic trait: ${esc(geneCount)}`) : ""}\n        ${button('data-go="talent"', "orange", draft.talent ? `${flag(TALENTS[draft.talent].ico)}${TALENTS[draft.talent].name}` : "Select your special talent")}\n        ${button('data-go="look"', "yellow", `${godTag}Select your appearance`)}\n        ${button('data-go="attrs"', "yellow", `${godTag}Select your attributes`)}`,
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
      `${backBtn()}<div class="nl-panel">${header("Birth Year", "Pick the year you're born (1800-1899 or 1980-2026)!", "emoji/1f4c5.png")}\n        <div class="nl-form"><label>Birth Year</label><input id="nlYear" type="number" inputmode="numeric" min="1800" max="2026" placeholder="Random" value="${draft.year || ""}"></div></div>\n        ${button('data-y="save"', "green nl-save", "Save")}${button('data-y="random"', "yellow", `${flag("emoji/1f3b2.png")}Random year`)}`,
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
        `${backBtn()}${header("Genetic Traits", "Pick as many as you want!")}\n        ${button('data-g="random"', "yellow", `${flag("stat-emoji/face-smile.png")}None${genesSet.size ? "" : '<img class="nl-ck" src="emoji/2705.png" alt="">'}`)}${BIRTH_TRAITS.map((gene, idx) => button(`data-g="${gene.id}"`, NL_COLS[(idx + 1) % NL_COLS.length], `${flag(btIcon(gene.id))}${gene.name}${genesSet.has(gene.id) ? '<img class="nl-ck" src="emoji/2705.png" alt="">' : ""}`)).join("")}${button('data-g="save"', "green", "Save")}`,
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
      `${backBtn()}${header("Country", "Pick your country!")}${codes.map((code, idx) => button(`data-c="${code}"`, NL_COLS[idx % NL_COLS.length], `${flag(`flags/${code}.png`)}${COUNTRIES[code][0]}`)).join("")}`,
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
      `${backBtn()}${header("City", "Pick your place or city!")}${cities.map((label, idx2) => button(`data-i="${idx2}"`, NL_COLS[idx2 % NL_COLS.length], `${flag(`flags/${pickCity}.png`)}${label}`)).join("")}`,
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
      `${backBtn()}${header("Royal Status", "Pick your royal status!")}\n        ${button('data-r=""', draft.royal ? "purple" : "yellow", `${flag("royal/broom.png")}Commoner`)}${ROY_PICKABLE.map((key) => button(`data-r="${key}"`, draft.royal === key ? "yellow" : "purple", `${flag(ROY_RANKS[key].ico)}${royWord(key, draft.g)}`)).join("")}`,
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
      `${backBtn()}${header("Special Talent", "Pick your special talent!")}\n        ${button('data-t=""', "yellow", `${flag("talent/none.png")}None`)}${Object.entries(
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
          ["eyes", "Eyes"],
          ["skin", "Skin"],
          ["brows", "Brows"],
          ["hair", "Hair"],
          ["xhair", "New Hairstyles"],
          ...(layer.glasses && layer.glasses.length ? [["glasses", "Glasses"]] : []),
          ...(gender3b === "m" && editing.age >= 16 ? [["beard", "Facial Hair"]] : []),
          ...(gangTatsOn()
            ? [
                ["tfh", "Forehead Tattoo"],
                ["tcl", "Left Cheek"],
                ["tcr", "Right Cheek"],
                ["ttd", "Teardrop"],
              ]
            : []),
          ["tft", "Face Tattoo"],
        ]
      : [
          ["eyes", "Eyes"],
          ["skin", "Skin"],
          ["brows", "Brows"],
          ["hair", "Hair"],
          ["xhair", "New Hairstyles"],
          ...(gender3b === "m" ? [["beard", "Facial Hair"]] : []),
          ["scar", "Scars"],
          ["patch", "Eye Patch"],
          ...(gangTatsOn()
            ? [
                ["tfh", "Forehead Tattoo"],
                ["tcl", "Left Cheek"],
                ["tcr", "Right Cheek"],
                ["ttd", "Teardrop"],
              ]
            : []),
          ["tft", "Face Tattoo"],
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
      `<button class="nl-arw" data-step="${dir}" aria-label="${dir > 0 ? "Next" : "Previous"}"><svg viewBox="0 0 30 64"><polygon points="${dir > 0 ? "2,2 28,32 2,62" : "28,2 2,32 28,62"}"/></svg></button>`;
    const panelWrap = show(
      `${backBtn()}${header("Appearance", editing ? `Edit your ${esc(editing.role.toLowerCase())}'s appearance!` : "Select your appearance!")}<div class="nl-dbl"></div>\n        <div class="nl-stage">${arrow2b(-1)}<div class="nl-look"><canvas width="250" height="250"></canvas></div>${arrow2b(1)}</div>\n        ${button('data-a="save"', "green nl-save", "Save")}\n        <div class="nl-dock"><div class="nl-tabs"></div><div class="nl-sw"></div></div>`,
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
      `${backBtn()}<div class="nl-panel">${header("Attributes", editing ? `Edit your ${esc(editing.role.toLowerCase())}'s attributes!` : "Select your attributes!")}${attrList.map((attrHtml) => `<div class="nl-attr"><label><img src="${icons[attrHtml] || `newlife/${attrHtml.toLowerCase()}.png`}" alt="">${attrHtml}<b data-v="${attrHtml}">${valueOf(attrHtml, vals[attrHtml])}</b></label><input type="range" min="0" max="100" value="${vals[attrHtml]}" data-s="${attrHtml}"></div>`).join("")}</div>\n        ${button('data-st="save"', "green nl-save", "Save")}`,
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
      `${backBtn()}<div class="nl-panel">${header("Name", "Select your name!")}\n        <div class="nl-form"><label>First Name</label><input id="nlFirst" maxlength="24" value="${esc(draft.first)}">\n        <label>Last Name</label><input id="nlLast" maxlength="24" value="${esc(draft.last)}"></div></div>\n        ${button('data-n="save"', "green nl-save", "Save")}`,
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
      `${backBtn()}${header("Gender", "Pick your gender!")}\n        ${button('data-gd="m"', "blue", '<span class="nl-sym">&#9794;</span>Male')}${button('data-gd="f"', "pink", '<span class="nl-sym">&#9792;</span>Female')}`,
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
      "Wolf",
      "Red Fox",
      "Fennec Fox",
      "Lion",
      "Bengal Tiger",
      "Jaguar",
      "Leopard",
      "Cheetah",
      "Panda Bear",
      "Grizzly Bear",
      "Hyena",
      "Lynx",
      "Snow Leopard",
      "Black Panther",
      "Rabbit",
      "Deer",
      "Owl",
      "Raven",
      "Otter",
      "Komodo Dragon",
    ];
    show(
      `${backBtn()}${header("Species", "Pick your species!")}\n        ${SPECIES_OPTS.map((species) => button(`data-sp="${species}"`, "yellow", species === "human" ? "Human" : `${species} Hybrid`)).join("")}`,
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
      `${backBtn()}${header("Birth Status", "Were you born into North Korea's ruling family?")}\n        ${button('data-nkf="0"', "blue", "Ordinary Citizen")}${button('data-nkf="1"', "purple", "Child of the Leader")}`,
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
// 17. MARKETPLACE AND STAT BOOSTS
// =================================================================================================
const MKT = [
  [
    "Best First Purchase",
    "#f39a12",
    "#fdf6dc",
    [
      ["boss", "Boss Mode", "Bundle and save! Unlock all 11 Job Packs!", "Best Value"],
      ["fighter", "Ultimate Fighter Mode", "Get ready to rumble!", "NEW"],
      ["vampire", "Vampire Mode", "Go for the jugular!", "Popular"],
      ["director", "Movie Director", "Become a famous movie director!", "NEW"],
    ],
  ],
  [
    "BitLife Essentials",
    "#5e2b5e",
    "#ebe9fb",
    [
      ["luxury", "Luxury Lifestyle", "Enjoy the perks of being a VIP", "Popular"],
      ["outdoor", "Outdoor Lifestyle", "Spend time with Mother Nature"],
    ],
  ],
  [
    "Expansion Packs",
    "#203e5e",
    "#e8f1fc",
    [
      ["landlord", "Landlord Expansion Pack", "Manage tenants, unlock exclusive homes, and more!", "Popular"],
      ["casino", "Casino Expansion Pack", "Start your own casino!", "Popular"],
      ["racing", "Racing Expansion Pack", "Compete in street races, F1 races, and more!"],
      ["agent", "Secret Agent Expansion Pack", "Start a spy agency, take on missions, and more!"],
      ["blackmarket", "Black Market Expansion Pack", "Open a museum, purchase contraband, and more!"],
      ["zoo", "Zoo Expansion Pack", "Open your own zoo, collect animals, and more!"],
    ],
  ],
  [
    "Bundles",
    "#f39a12",
    "#fdf6dc",
    [
      ["fame", "Fame & Fortune Bundle", "Live a life of pure luxury!", null, "$22.99"],
      ["crimepays", "Crime Pays Bundle", "Become BitLife's wealthiest crime lord!", null, "$15.99"],
      ["party", "Party Animal Bundle", "Take a walk on the WILD side of life!", null, "$27.99"],
    ],
  ],
  [
    "Items",
    "#8b6a2f",
    "#f6edd5",
    [
      ["resume", "Golden Resume", "Get that dream job!", "Popular"],
      ["diploma", "Golden Diploma", "Become an overnight expert!", "Popular"],
      ["pacifier", "Golden Pacifier", "Make your dream babies!"],
      ["bracelet", "Friendship Bracelet", "Become everyone's favorite person!"],
      ["blade", "Assassin's Blade", "Get away with murder!"],
      ["aura", "Aura Ring", "Generate swag without trying!"],
      ["jailcard", "Get Out Of Jail Free Card", "Get out of jail whenever you want!"],
      ["pixie", "Dab of Pixie Dust", "Embark on the trip of a lifetime!"],
      ["neko", "Golden Neko Statue", "Make it rain!"],
      ["passport", "Golden Passport", "Emigrate to any country of your choice!"],
      ["piggy", "Golden Piggy Bank", "Get rich quick!"],
      ["wrench", "Golden Wrench", "Auto-maintain all of your vehicles!"],
      ["potion", "Promiscuity Potion", "Never catch an STD!"],
    ],
  ],
  [
    "Miscellaneous",
    "#8e2c2c",
    "#fbe6e6",
    [
      ["streak", "Streak Savers (x5)", "Keep your streak alive!"],
      ["vault", "Challenge Vault", "Gain access to past challenges!"],
      ["superstar", "Superstar", "Unlock an exclusive BitLife theme!"],
    ],
  ],
];
const MKT_OWNED = [
  ["bitizen", "Bitizenship", "Get rid of ads, play unlimited generations, and more!"],
  ["godmode", "God Mode", "Customize new lives, start royal lives, and more!"],
  ["investor", "Investor Expansion Pack", "Invest in stocks, bonds, crypto, and more!"],
  ["cult", "CULT Expansion Pack", "Start a commune, lead your followers, and more!"],
  ["hollywood", "Hollywood Star", "Skyrocket your way to stardom!"],
  ["actor", "Actor", "Become a famous TV or movie star!"],
  ["astronaut", "Astronaut", "Explore the cosmos!"],
  ["business", "Business", "Start up, acquire, or lead a company!"],
  ["dealer", "Dealer", "Join a drug cartel!"],
  ["mafia", "Mafia", "Join an organized crime syndicate!"],
  ["model", "Model", "Become a famous supermodel!"],
  ["producer", "Music Producer", "Become a famous music producer!"],
  ["musician", "Musician", "Join a band or go for a solo career!"],
  ["politician", "Politician", "Run for political office!"],
  ["athlete", "Pro Athlete", "Become a professional athlete!"],
  ["hustler", "Street Hustler", "Hit the streets and get your hustle on!"],
  ["timemachine", "Unlimited Time Machine", "Go back in time as much as you want!"],
];
SND.boost = new Audio("sounds/a16_sndBoost.wav");
const LOOKS_BOOSTS = [
  [
    "A friend who is a plastic surgeon offers you a free calf implant procedure, telling you {he} doesn't know anyone who could use them as much as you.<br><br>You've been feeling insecure about your scrawny calves recently.",
    "Let's do it!",
    "No, maybe I'll try cycling",
    "You accepted a plastic surgeon's offer for free calf implants.",
  ],
  [
    "A celebrity makeup artist spots you at the mall and offers you a free makeover, saying you're a \"fixer-upper.\"<br><br>You've been avoiding mirrors lately.",
    "Make me over!",
    "No thanks, I like my face",
    "You let a celebrity makeup artist give you a free makeover.",
  ],
  [
    "Your dentist offers to whiten and straighten your teeth for free if you'll let {him} use your before and after photos in an ad.<br><br>You've been hiding your smile for months.",
    "Smile for the camera!",
    "No, I'll keep my teeth",
    "You let your dentist fix your teeth in exchange for some before and after photos.",
  ],
  [
    "A personal trainer at your gym says {he} can turn your body around in a month, free of charge, if you follow {his} plan.<br><br>You've been feeling out of shape.",
    "Sign me up!",
    "No, the couch is calling",
    "You took a personal trainer up on a free month of workouts.",
  ],
  [
    "A dermatologist friend offers you a free laser treatment for your skin, saying {he} has seen worse but not by much.<br><br>Your skin has been bothering you lately.",
    "Zap away!",
    "No, lasers scare me",
    "You got a free laser skin treatment from a dermatologist friend.",
  ],
];
/** Stat boosts you can buy; each one lists its own possible effects. */
const STAT_BOOSTS = {
  Looks: {
    ico: "mkt/fire.png",
    titles: ["Much sexier", "Glow up", "Looking good"],
    list: LOOKS_BOOSTS,
  },
  Health: {
    ico: "stat-emoji/heart-red.png",
    titles: ["Feeling great", "Healthy as a horse", "New lease on life"],
    list: [
      [
        "A friend tells you {his} rowing team needs a replacement for the week.<br><br>You've been looking for a way to tone up a bit.",
        "Where's my paddle?",
        "I prefer speedboats",
        "You filled in on your friend's rowing team for the week.",
      ],
      [
        "A nutritionist at the farmers market offers to plan your meals for a month, free of charge.<br><br>You've been eating nothing but junk food lately.",
        "Feed me kale!",
        "Pass the fries",
        "You let a nutritionist plan your meals for a month.",
      ],
      [
        "A neighbor invites you to join {his} morning running club.<br><br>You get winded walking up the stairs these days.",
        "Lace up my sneakers!",
        "I only run late",
        "You joined your neighbor's morning running club.",
      ],
      [
        "A yoga instructor offers you a free month of classes after seeing you hunched over your phone.<br><br>Your back has been killing you.",
        "Namaste!",
        "I'm not that flexible",
        "You took a free month of yoga classes.",
      ],
    ],
  },
  Happiness: {
    ico: "stat-emoji/face-xd.png",
    titles: ["Good vibes", "Feeling better", "Turned that frown upside down"],
    list: [
      [
        "A friend invites you to spend the afternoon cuddling puppies at an animal shelter.<br><br>You've been feeling down lately.",
        "Bring on the puppies!",
        "I'm more of a cat person",
        "You spent the afternoon cuddling puppies at an animal shelter.",
      ],
      [
        "Your coworker has a spare ticket to a stand-up comedy show tonight.<br><br>You haven't laughed in weeks.",
        "Make me laugh!",
        "I'd rather mope",
        "You went to a stand-up comedy show and laughed until you cried.",
      ],
      [
        "A spa offers you a free day of pampering as their millionth customer.<br><br>You've been so stressed out.",
        "Treat yourself!",
        "Spas are overrated",
        "You spent a free day being pampered at a spa.",
      ],
    ],
  },
  Smarts: {
    ico: "stat-emoji/brain.png",
    titles: ["Big brain", "Smarty pants", "Knowledge is power"],
    list: [
      [
        "A retired professor offers to tutor you for free in exchange for help with {his} garden.<br><br>You've been feeling a little slow lately.",
        "Teach me everything!",
        "I hate gardening",
        "You traded garden work for tutoring from a retired professor.",
      ],
      [
        "Your local library is offering a free speed-reading course.<br><br>You haven't finished a book in years.",
        "Sign me up!",
        "Books are boring",
        "You took a free speed-reading course at the library.",
      ],
      [
        "A chess club invites you to play with them every week.<br><br>You've been looking for a way to sharpen your mind.",
        "Checkmate!",
        "Chess is for nerds",
        "You joined a weekly chess club.",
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
    tag: "Boost",
    iconSrc: boost.ico,
    title: stat,
    lead: `${fill(s6b)}<br><br>What will you do?`,
    bars: [[`Your ${stat}`, val, val < 13 ? "#b3261e" : barCol(val)]],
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
            `<div class="ev-bars nb"><b>Old ${stat}</b><i><u style="width:${Math.max(val, 2)}%;background:${barCol(val)}"></u></i><b>New ${stat}</b><i><u style="width:${state.stats[stat]}%;background:${barCol(state.stats[stat])}"></u></i></div>`,
          );
        },
      ],
      [
        i2b,
        () => {
          state.boosts[stat] = state.age;
          renderStats();
          say(`I passed on a chance to improve my ${stat.toLowerCase()}.`);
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
