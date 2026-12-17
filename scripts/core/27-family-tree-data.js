// Marketplace, past lives, the life picker and start screen, the family tree data, celebrity
// relatives, fame and military service.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. MARKETPLACE (line 23)
//  2. SAVING, LOADING AND RESTORING A LIFE (line 87)
//  3. SLIDING LIST PANES (line 262)
//  4. PAST LIVES (line 315)
//  5. LIFE PICKER (line 453)
//  6. START SCREEN AND TUTORIAL (line 535)
//  7. FAMILY TREE DATA: ARCHIVE, SCENES AND LOCAL FAME (line 705)
//  8. CELEBRITY RELATIVES (line 860)
//  9. FAME, FAMILY FAME AND THE TRUST FUND (line 1031)
//  10. HISTORICAL EVENTS FOR FAME STORIES (line 1198)
//  11. MILITARY SERVICE (line 1883)
//  12. PERSONAL DETAILS: PRONOUNS, JOBS AND CAUSES OF DEATH (line 2042)
//  13. FAMILY INFO CARD AND FACTS (line 2228)
//  14. CONDITIONS AND BIRTH TRAITS (line 2339)

// =================================================================================================
// 1. MARKETPLACE
// =================================================================================================
function openMarketplace() {
  sTitle.textContent = L("FAMILY_TREE_NABLOOLIFE_MARKETPLACE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  screen.classList.add("mkt");
  sBack.onclick = () => {
    play("choice");
    slideList(() => {
      screen.classList.remove("mkt");
      openMainMenu();
    }, -1);
  };
  const owned = mktOwned();
  const dark = document.querySelector(".phone").classList.contains("dark");
  const mktRow = ([id, name, desc, badge, oldPrice], isOwned, bg) =>
    `<div class="row mkt-row" data-mkt="${id}" style="background:${bg}"><img src="mkt/${id}.png" alt=""><div class="t"><b>${name}</b><span>${desc}</span></div>${isOwned ? `<img class="mkt-owned" src="mkt/${dark ? "owned-dm" : "owned"}.png" alt="Owned">` : `<div class="mkt-price">${FL_I18N.L("FAMILY_TREE_FREE_ZOMG", { VALUE: oldPrice ? `<s>${oldPrice}</s>` : "" })}</div>`}${!isOwned && badge ? `<i class="mkt-badge ${badge === "NEW" ? "new" : ""}">${badge}</i>` : ""}</div>`;
  const allItems = MKT.flatMap((item) => item[3]);
  const rowBg = (shade, fallback) => (dark ? `color-mix(in srgb, ${shade} 16%, #26282c)` : fallback);
  sList.innerHTML =
    MKT.map(([title, color, lightBg, items]) => {
      const unowned = items.filter((item) => !owned.includes(item[0]));
      if (unowned.length) {
        return `<div class="sec" style="background:${color}">${title}</div>${unowned.map((id) => mktRow(id, false, rowBg(color, lightBg))).join("")}`;
      } else {
        return "";
      }
    }).join("") +
    `<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_OWNED")}</div>` +
    [...MKT_OWNED, ...owned.map((ownedId) => allItems.find((item) => item[0] === ownedId)).filter(Boolean)]
      .map((item) => mktRow(item, true, rowBg("#3f9a4c", "#eef8e8")))
      .join("") +
    `<div class="mkt-restore"><img src="mkt/restore.png" alt=""><span>${FL_I18N.L("FAMILY_TREE_RESTORE_EARLIER_PURCHASE_2")}</span></div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-mkt]").forEach(
    (row) =>
      (row.onclick = () => {
        const found =
          allItems.find((item) => item[0] === row.dataset.mkt) ||
          MKT_OWNED.find((item) => item[0] === row.dataset.mkt);
        if (mktOwned().includes(found[0]) || MKT_OWNED.includes(found)) {
          return notice(found[1], L("FAMILY_TREE_YOU_ALREADY_OWN", { FOUND: found[1] }), null, true);
        }
        try {
          localStorage.setItem("bitlifepp-owned", JSON.stringify([...mktOwned(), found[0]]));
        } catch {}
        new Audio("sounds/a16_sndLuxuryPurchaseAsset.wav").play().catch(() => {});
        notice(L("FAMILY_TREE_THANK_YOU"), L("FAMILY_TREE_IS_NOW_YOURS_ENJOY", { FOUND: found[1] }), null, true);
        const scroll = sList.scrollTop;
        openMarketplace();
        sList.scrollTop = scroll;
      }),
  );
  sList.querySelector(".mkt-restore").onclick = () => {
    play("choice");
    notice(L("FAMILY_TREE_RESTORE_EARLIER_PURCHASE"), L("FAMILY_TREE_ALL_OF_YOUR_EARLIER_PURCHASES"), null, true);
  };
  if (window.FL_VIP && FL_VIP.decorateMarket) {
    FL_VIP.decorateMarket();
  }
}

// =================================================================================================
// 2. SAVING, LOADING AND RESTORING A LIFE
// =================================================================================================
function lifeLoading(done) {
  if (document.getElementById("lifeLoad")) {
    return;
  }
  const loader = document.createElement("div");
  loader.id = "lifeLoad";
  const phone = document.querySelector(".phone");
  const fluid = phone.classList.contains("flui");
  if (fluid) {
    loader.className = "ll-fl";
    loader.innerHTML = window.FL_LOADER_HTML || "";
    try {
      sessionStorage.setItem("bitlifepp-fl-fadein", "1");
    } catch {}
  }
  if (fluid) loader.style.transition = "opacity .2s"; // [boot] quick fade-in: the reload does the real waiting
  phone.append(loader);
  if (fluid) {
    loader.offsetWidth;
    loader.classList.add("on");
  }
  setTimeout(done, fluid ? 250 : rint(900, 1300));
}
function switchLife(lifeId) {
  const afterSave = () => {
    try {
      localStorage.setItem(ACTIVE_KEY, lifeId);
    } catch {}
    blReload();
  };
  const phone = document.querySelector(".phone");
  if (phone.classList.contains("flui")) {
    lifeLoading(() => saveLife().then(afterSave, afterSave));
  } else {
    saveLife().then(afterSave, afterSave);
  }
}
async function restoreLife(lifeId) {
  const record = await dbDo("readonly", (tx) => tx.get(lifeId));
  if (!record || !record.state || (record.summary && record.summary.dead)) {
    throw new Error(L("FAMILY_TREE_NO_PLAYABLE_SAVE"));
  }
  const savedState = record.state;
  const seen = new Set();
  if (savedState.bankOpen === undefined) {
    savedState.bankOpen = (savedState.age || 0) >= 13 || "custodial";
  }
  savedState.bankOpen ||= "custodial";
  for (const stateKey of Object.keys(state)) {
    delete state[stateKey];
  }
  Object.assign(state, savedState);
  const walk = (obj) => {
    if (obj && typeof obj == "object" && !seen.has(obj)) {
      seen.add(obj);
      if (obj instanceof Set) {
        const members = [...obj].map((member) =>
          member === savedState || (member && member.__isState) ? state : member,
        );
        obj.clear();
        members.forEach((member) => {
          obj.add(member);
          walk(member);
        });
        return;
      }
      if (obj instanceof Map) {
        obj.forEach((value, key) => {
          if (value === savedState || (value && value.__isState)) {
            obj.set(key, state);
          } else {
            walk(value);
          }
        });
      } else {
        for (const childKey of Object.keys(obj)) {
          const child = obj[childKey];
          if (child === savedState || (child && child.__isState)) {
            obj[childKey] = state;
          } else {
            walk(child);
          }
        }
      }
    }
  };
  walk(state);
  if (!Number.isFinite(state.money)) {
    state.money = 0;
  }
  SURNAME = record.surname || SURNAME;
  for (const modKey of Object.keys(mods)) {
    mods[modKey] = false;
  }
  Object.assign(mods, record.mods || {});
  if ((record.modsV || 0) < 2) {
    for (const oldMod of ["showMoney", "hairPack", "gangTats", "pardinosTats", "bloodelTats"]) {
      mods[oldMod] = true;
    }
  }
  if ((record.modsV || 0) < 3) {
    for (const midMod of [
      "famousLife",
      "birthTraits",
      "militaryExpanded",
      "battleScars",
      "warReunion",
      "showMedals",
    ]) {
      mods[midMod] = true;
    }
  }
  if ((record.modsV || 0) < 4) {
    for (const newMod of ["extFamily", "familyTree", "lateAncestors"]) {
      mods[newMod] = true;
    }
  }
  lockMods();
  saveMods();
  btShow = !!mods.birthTraits;
  (record.ach || []).forEach((ach) => achAll.add(ach));
  saveAchAll();
  achSeen.clear();
  achAll.forEach((ach) => achSeen.add(ach));
  for (const cache of [faceCache, previewCache]) {
    for (const cacheKey of Object.keys(cache)) {
      delete cache[cacheKey];
    }
  }
  faceKey = "";
  log.innerHTML = record.log || "";
  log.scrollTop = log.scrollHeight;
  document.getElementById("pname").textContent = `${state.first} ${SURNAME}`;
  const flag = document.querySelector(".phone > .profile .pflag");
  flag.src = `flags/${state.country}.png`;
  flag.alt = (COUNTRIES[state.country] || [""])[0];
  applyTheme(liveTheme());
  jailUI();
  lifeLive = true;
  window.dispatchEvent(new Event("bl-life-ready"));
}
if (RESUME_ID) {
  document.querySelector(".phone").classList.add("picking");
  restoreLife(RESUME_ID)
    .catch((err) => {
      console.warn("Saved life not found, starting a new one", err);
      try {
        localStorage.removeItem(ACTIVE_KEY);
      } catch {}
      showStartScreen();
      return "new";
    })
    .then((result) => {
      if (result !== "new") {
        document.querySelector(".phone").classList.remove("picking");
      }
    });
}
document.getElementById("ageBtn").addEventListener("click", () => setTimeout(saveLife, 900));
setInterval(() => {
  if (!document.hidden) {
    saveLife();
  }
}, 20000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    saveLife();
  }
});
window.addEventListener("pagehide", () => {
  saveLife();
});

// =================================================================================================
// 3. SLIDING LIST PANES
// =================================================================================================
let slideDone = null;
function slideList(done, dir) {
  slideDone?.();
  const oldNodes = [...sList.childNodes];
  const scroll = sList.scrollTop;
  done();
  const newPanel = document.createElement("div");
  const oldPanel = document.createElement("div");
  newPanel.className = "sl-pane";
  oldPanel.className = "sl-pane";
  newPanel.append(...sList.childNodes);
  oldPanel.append(...oldNodes);
  oldPanel.style.marginTop = -scroll + "px";
  const bgColor = getComputedStyle(screen).background;
  const height = sList.clientHeight + "px";
  for (const pane of [oldPanel, newPanel]) {
    pane.style.background = bgColor;
    pane.style.minHeight = height;
  }
  oldPanel.style.minHeight = sList.clientHeight + scroll + "px";
  sList.classList.add("sl-run");
  sList.append(oldPanel, newPanel);
  sList.scrollTop = 0;
  newPanel.style.transform = `translateX(${dir * 100}%)`;
  newPanel.offsetWidth;
  newPanel.style.transform = "";
  oldPanel.style.transform = `translateX(${-dir * 100}%)`;
  const finish = () => {
    clearTimeout(timer);
    slideDone = null;
    sList.classList.remove("sl-run");
    observer.disconnect();
    if (newPanel.parentNode === sList) {
      oldPanel.remove();
      sList.append(...newPanel.childNodes);
      newPanel.remove();
    }
  };
  const observer = new MutationObserver(() => {
    if (newPanel.parentNode !== sList) {
      finish();
    }
  });
  observer.observe(sList, {
    childList: true,
  });
  const timer = setTimeout(finish, 340);
  slideDone = finish;
}

// =================================================================================================
// 4. PAST LIVES
// =================================================================================================
function openPastLives(slid) {
  if (slid !== true) {
    play("choice");
    return slideList(() => openPastLives(true), 1);
  }
  if (!slid) {
    play("choice");
  }
  sTitle.textContent = FL_I18N.L("FAMILY_TREE_LIVES");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  const lives = livesIndex();
  const currentId = state.lifeId;
  const current =
    lifeLive && currentId && !state.dead
      ? lives.find((life) => life.id === currentId) || lifeSummary()
      : null;
  const others = lives.filter((life) => life.id !== currentId);
  const trash = `<img class="pl-trash" src="menu/${document.querySelector(".phone").classList.contains("dark") ? "trash-dm" : "trash"}.png" alt="Delete">`;
  const lifeRow = (life, attr, extra) =>
    `<div class="row pl-row" data-${attr}><i class="pl-face"></i><div class="t"><b>${life.first} ${life.last}</b><span>${((
      saved,
    ) =>
      L("FAMILY_TREE_LAST_PLAYED", { TO_LOCALE_DATE_STRING: new Date(saved.savedAt || Date.now()).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
      }) }))(life)}</span></div>${extra}</div>`;
  sList.innerHTML = `<div class="sec">${FL_I18N.L("FAMILY_TREE_START_NEW_LIFE")}</div><div class="row" data-new><img src="menu/bang.png"><div class="t"><b>${FL_I18N.L("MENUS_AND_NEW_LIFE")}</b><span>${FL_I18N.L("MENUS_AND_SAVE_THIS_LIFE_AND_START")}</span></div>${DOTS}</div>${current ? `<div class="sec">${FL_I18N.L("FAMILY_TREE_CURRENT_LIFE")}</div>` + lifeRow(current, "cur", DOTS) : ""}${others.length ? `<div class="sec">${FL_I18N.L("FAMILY_TREE_LIVES_ON_THIS_DEVICE")}</div>` + others.map((life, index) => lifeRow(life, `life="${index}"`, trash)).join("") : ""}`;
  const drawFace = (row, person) => {
    const face = npcFace(
      {
        ...person.look,
        accRoll: 1,
        hatRoll: 1,
      },
      person.g,
      Math.max(0, person.age),
      person.dead ? "sad" : "happy",
      "pl-face",
    );
    if (person.dead) {
      face.style.filter = "grayscale(1)";
    }
    row.querySelector(".pl-face").replaceWith(face);
  };
  sBack.onclick = () => {
    play("choice");
    slideList(openMainMenu, -1);
  };
  sList.querySelector("[data-new]").onclick = () => {
    const startNew = () => {
      screen.classList.remove("open");
      startNewLife();
    };
    if (!current) {
      return startNew();
    }
    iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("MENUS_AND_DO_YOU_WANT_TO_SAVE"), startNew);
  };
  if (current) {
    const curRow = sList.querySelector("[data-cur]");
    drawFace(curRow, current);
    curRow.onclick = () => pastLifeCard(current, true);
  }
  sList.querySelectorAll("[data-life]").forEach((row) => {
    const pastLife = others[+row.dataset.life];
    drawFace(row, pastLife);
    row.onclick = (ev) => {
      if (ev.target.closest(".pl-trash")) {
        return iosConfirm(
          L("FAMILY_TREE_DELETE_LIFE"),
          L("FAMILY_TREE_ARE_YOU_SURE_YOU_WANT", { FIRST: pastLife.first, LAST: pastLife.last }),
          () => {
            dbDo("readwrite", (tx) => tx.delete(pastLife.id)).catch(() => {});
            setLivesIndex(livesIndex().filter((entry) => entry.id !== pastLife.id));
            openPastLives(true);
          },
        );
      }
      pastLifeCard(pastLife);
    };
  });
  sList.scrollTop = 0;
}
function pastLifeCard(life, isCurrent) {
  const [country] = COUNTRIES[life.country] || [FL_I18N.L("JOBS_AND_UNKNOWN")];
  ev.innerHTML = `<div class="jm-x" id="plX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="ev-tag" style="margin-top:12px"><i class="pl-av"></i><span class="who">${life.first} ${life.last}</span><span class="kind">${life.dead ? L("FAMILY_TREE_PAST_LIFE") : L("FAMILY_TREE_SAVED_LIFE")}</span></div>
      <h4><img src="menu/users.png" alt=""><span>${life.first} ${life.last}</span></h4>
      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${life.age}${life.dead ? " (deceased)" : ""}</td></tr>
        <tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("WAR_AND_GENDER")}</b> ${life.g === "f" ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE")}</td></tr>
        <tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("FAMILY_TREE_BORN")}</b> ${life.born} in ${country}</td></tr>
        <tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(life.money || 0)}</td></tr>
        <tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("FAMILY_TREE_LAST_PLAYED_2")}</b> ${new Date(life.savedAt).toLocaleDateString()}</td></tr></tbody></table>
      ${life.dead || isCurrent ? "" : `<button class="jm-apply ev-btn" id="plGo">${FL_I18N.L("FAMILY_TREE_SWITCH_TO_THIS_LIFE")}</button>`}
      ${isCurrent ? "" : `<button class="jm-apply ev-btn" id="plDel" style="background:#c62828;border-bottom-color:#8e1b1b;margin-top:10px">${FL_I18N.L("FAMILY_TREE_DELETE_THIS_LIFE")}</button>`}`;
  ev.querySelector(".pl-av").replaceWith(
    npcFace(
      {
        ...life.look,
        accRoll: 1,
        hatRoll: 1,
      },
      life.g,
      Math.max(0, life.age),
      "happy",
      "ev-av",
    ),
  );
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("plX").onclick = close;
  const goBtn = document.getElementById("plGo");
  if (goBtn) {
    goBtn.onclick = () =>
      iosConfirm(
        L("RELATIONSHIPS_AND_SWITCH_LIVES"),
        L("FAMILY_TREE_LEAVE_THIS_LIFE_AND_CONTINUE", { FIRST: life.first, LAST: life.last }),
        () => {
          close();
          switchLife(life.id);
        },
      );
  }
  const delBtn = document.getElementById("plDel");
  if (delBtn) {
    delBtn.onclick = () =>
      iosConfirm(
        L("FAMILY_TREE_DELETE_LIFE"),
        L("FAMILY_TREE_ARE_YOU_SURE_YOU_WANT", { FIRST: life.first, LAST: life.last }),
        () => {
          close();
          dbDo("readwrite", (tx) => tx.delete(life.id)).catch(() => {});
          setLivesIndex(livesIndex().filter((entry) => entry.id !== life.id));
          openPastLives(true);
        },
      );
  }
  evWrap.classList.add("open");
}

// =================================================================================================
// 5. LIFE PICKER
// =================================================================================================
function showPicker() {
  const picker = document.createElement("div");
  picker.id = "picker";
  document.querySelector(".phone").append(picker);
  document.querySelector(".phone").classList.add("picking");
  const show = (html) => {
    picker.classList.remove("in");
    picker.innerHTML = `<div class="pk-box">${html}</div>`;
    requestAnimationFrame(() => picker.classList.add("in"));
  };
  const pickGender = (gender) => {
    const people = ((sex) => {
      const seen = new Set();
      return [0, 1, 2].map(() => {
        let name;
        do {
          name = uname(sex);
        } while (seen.has(name));
        seen.add(name);
        const look = randomLook(sex, 25);
        look.beard = 0;
        look.accRoll = look.hatRoll = 1;
        return {
          g: sex,
          first: name,
          last: ulast(),
          look: look,
        };
      });
    })(gender);
    show(
      `<p class="pk-q">${FL_I18N.L("FAMILY_TREE_NOW_PICK_SOMEONE_TO_BECOME")}</p>` +
        people
          .map(
            (person, index) =>
              `<button class="pk-btn pk-c${index}" data-i="${index}"><i class="pk-face"></i>${person.first} ${person.last}</button>`,
          )
          .join(""),
    );
    picker.querySelectorAll("[data-i]").forEach((button) => {
      const choice = people[+button.dataset.i];
      button.querySelector(".pk-face").replaceWith(npcFace(choice.look, gender, 25, "happy", "pk-face"));
      button.onclick = () =>
        ((chosen) => {
          play("choice");
          try {
            localStorage.setItem(
              "bitlifepp-pick",
              JSON.stringify({
                g: chosen.g,
                first: chosen.first,
                last: chosen.last,
                look: {
                  skin: chosen.look.skin,
                  eyes: chosen.look.eyes,
                  hair: chosen.look.hair,
                  seed: chosen.look.seed,
                },
              }),
            );
            lifeLoading(() => blReload());
          } catch {
            picker.remove();
          }
        })(choice);
    });
  };
  show(
    `<p class="pk-q"><img src="emoji/1f30e.png" alt="">${FL_I18N.L("FAMILY_TREE_BECOME_SOMEONE_ELSE_IN_BITLIFE")}</p><p class="pk-q">${FL_I18N.L("FAMILY_TREE_START_BY_PICKING_A_GENDER")}</p>
      <button class="pk-btn pk-m" data-g="m"><span class="pk-sym">&#9794;</span>${FL_I18N.L("WAR_AND_MALE")}</button>
      <button class="pk-btn pk-f" data-g="f"><span class="pk-sym">&#9792;</span>${FL_I18N.L("WAR_AND_FEMALE")}</button>`,
  );
  picker.querySelectorAll("[data-g]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        pickGender(button.dataset.g);
      }),
  );
}

// =================================================================================================
// 6. START SCREEN AND TUTORIAL
// =================================================================================================
const firstTimer = () => {
  try {
    return !localStorage.getItem("bitlifepp-tut-age") && !livesIndex().length;
  } catch {
    return true;
  }
};
function showStartScreen() {
  if (firstTimer()) {
    return showPicker();
  }
  document.querySelector(".phone").classList.add("picking");
  openNewLifeMenu({
    closable: false,
  });
}
if (PICKING && !RESUME_ID) {
  showStartScreen();
}
const tutDone = (() => {
  try {
    return !!localStorage.getItem("bitlifepp-tut-age");
  } catch {
    return true;
  }
})();
if (PICK && !tutDone) {
  setTimeout(() => {
    try {
      localStorage.setItem("bitlifepp-tut-age", "1");
    } catch {}
    const phone = document.querySelector(".phone");
    const tut = document.createElement("div");
    tut.id = "tut";
    tut.innerHTML = '<div class="tut-hole"></div><div class="tut-text"></div>';
    phone.append(tut);
    phone.classList.add("tut-on");
    const hole = tut.querySelector(".tut-hole");
    const text = tut.querySelector(".tut-text");
    const showTip = (rect, radius, html, above, extra, gap = rect.t) => {
      Object.assign(hole.style, {
        left: rect.l + "px",
        top: rect.t + "px",
        width: rect.w + "px",
        height: rect.h + "px",
        borderRadius: radius,
      });
      tut.querySelector(".tut-x")?.remove();
      if (extra) {
        tut.insertAdjacentHTML(
          "beforeend",
          `<div class="tut-x" style="left:${Math.min(rect.l + rect.w - 22, phone.clientWidth - 36)}px;top:${Math.min(rect.t + rect.h - 22, phone.clientHeight - 36)}px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></div>`,
        );
      }
      text.classList.remove("in");
      text.innerHTML = html;
      Object.assign(
        text.style,
        above
          ? {
              top: rect.t + rect.h + 28 + "px",
              bottom: "",
            }
          : {
              top: "",
              bottom: phone.clientHeight - gap + 26 + "px",
            },
      );
      requestAnimationFrame(() => text.classList.add("in"));
    };
    const union = (...els) => {
      const phoneRect = phone.getBoundingClientRect();
      const rects = els.filter(Boolean).map((el) => el.getBoundingClientRect());
      const left = Math.min(...rects.map((el) => el.left));
      const top = Math.min(...rects.map((el) => el.top));
      const right = Math.max(...rects.map((el) => el.right));
      const bottom = Math.max(...rects.map((el) => el.bottom));
      return {
        l: left - phoneRect.left + 4,
        t: top - phoneRect.top + 2,
        w: right - left - 8,
        h: bottom - top + 6,
      };
    };
    const stats = state.stats;
    const joinList = (items) =>
      items.length < 3
        ? items.join(" and ")
        : items.slice(0, -1).join(", ") + ", and " + items[items.length - 1];
    const good = [
      stats.Health >= 70 && "healthy",
      stats.Smarts >= 70 && "intelligent",
      stats.Looks >= 70 && "attractive",
    ].filter(Boolean);
    const bad = [
      stats.Health < 35 && "unhealthy",
      stats.Smarts < 35 && "unintelligent",
      stats.Looks < 35 && "unattractive",
    ].filter(Boolean);
    const summary = FL_I18N.L("FAMILY_TREE_YOU_RE", { L: stats.Happiness >= 70 ? L("FAMILY_TREE_QUITE_HAPPY") : stats.Happiness >= 40 ? L("FAMILY_TREE_FAIRLY_CONTENT") : L("FAMILY_TREE_QUITE_MISERABLE"), L_2: good.length ? FL_I18N.L("FAMILY_TREE_AND_YOU_RE", { JOIN_LIST: joinList(good) }) : "", L_3: bad.length ? L("FAMILY_TREE_YOU_RE_RATHER", { VALUE: good.length ? ", but" : FL_I18N.L("FAMILY_TREE_AS_SADLY"), JOIN_LIST: joinList(bad) }) : "" });
    const steps = [
      () => {
        return showTip(
          ((args = union(
            document.querySelector(".phone > .profile"),
            document.querySelector("#log .year h3"),
          )),
          {
            ...args,
            h: args.h + 16,
          }),
          "12px",
          `<img src="emoji/2705.png" alt="">${FL_I18N.L("FAMILY_TREE_YOUR_NEW_LIFE_HAS_BEGUN")}`,
          true,
        );
        var args;
      },
      () =>
        showTip(
          union(document.getElementById("stats")),
          "12px",
          `<img src="splash/seedling.png" alt="">${summary}`,
          false,
          true,
          union(document.querySelector(".dock")).t,
        ),
      () => {
        const ageBtn = document.getElementById("ageBtn").getBoundingClientRect();
        const box = phone.getBoundingClientRect();
        const radius = Math.max(ageBtn.width, ageBtn.height) + 14;
        showTip(
          {
            l: ageBtn.left - box.left + ageBtn.width / 2 - radius / 2,
            t: ageBtn.top - box.top + ageBtn.height / 2 - radius / 2,
            w: radius,
            h: radius,
          },
          "50%",
          `<p><img src="splash/point-up.png" alt="">${FL_I18N.L("WEB_AND_PRESS")} <b>${FL_I18N.L("GAME_HTML_AGE")}</b> ${FL_I18N.L("FAMILY_TREE_TO_GROW_OLDER_ONE_YEAR")}</p><p class="more">${FL_I18N.L("FAMILY_TREE_MAKE_CHOICES_AS_YOU_GO")}</p><p class="more">${FL_I18N.L("FAMILY_TREE_LIVE_YOUR_BEST_OR_WORST")}</p>`,
          false,
          false,
          union(document.querySelector(".dock")).t - 40,
        );
        text
          .querySelectorAll(".more")
          .forEach((el, delay) => setTimeout(() => el.classList.add("in"), 900 + delay * 900));
        try {
          localStorage.setItem("bitlifepp-tut-age", "1");
        } catch {}
      },
    ];
    let step = 0;
    steps[0]();
    tut.onclick = () => {
      play("choice");
      if (++step < steps.length) {
        steps[step]();
      } else {
        tut.style.transition = "opacity .3s";
        tut.style.opacity = 0;
        phone.classList.remove("tut-on");
        setTimeout(() => tut.remove(), 300);
      }
    };
  }, 350);
}

// =================================================================================================
// 7. FAMILY TREE DATA: ARCHIVE, SCENES AND LOCAL FAME
// =================================================================================================
const FT_ARCHIVE = {
  ancestor_discovered: ["act/profile.png", L("FAMILY_TREE_ARCHIVE_DISCOVERY")],
  fame_revealed: ["1f3c5", L("FAMILY_TREE_FAME_RECORD")],
  death_revealed: ["ui/skull-and-bones.png", L("FAMILY_TREE_DEATH_RECORD")],
  ancestor_quote: ["1f4dc", L("FAMILY_TREE_IN_THEIR_OWN_WORDS")],
};
const FT_SCENE = {
  missing_birth_record: ["1f4dc", L("FAMILY_TREE_MISSING_BIRTH_RECORD")],
  famous_ancestor: ["2b50", L("FAMILY_TREE_FAMOUS_ANCESTOR")],
  old_portrait: ["1f3a8", L("FAMILY_TREE_AN_OLD_PORTRAIT")],
  forgotten_occupation: ["1f528", L("FAMILY_TREE_A_FORGOTTEN_TRADE")],
  death_record: ["1f56f-fe0f", L("FAMILY_TREE_DEATH_RECORD")],
  lost_letter: ["1f4dc", L("FAMILY_TREE_A_LOST_LETTER")],
  family_reunion: ["1f46a", L("MILEV_RAIDERS_FAMILY_REUNION")],
  treasured_artifact: ["1f3fa", L("FAMILY_TREE_A_TREASURED_HEIRLOOM")],
  surname_mystery: ["1f4d6", L("FAMILY_TREE_SURNAME_MYSTERY")],
  old_newspaper: ["1f4f0", L("FAMILY_TREE_AN_OLD_NEWSPAPER")],
  repaired_headstone: ["1f56f-fe0f", L("FAMILY_TREE_A_REPAIRED_HEADSTONE")],
  inheritance_note: ["1f4b0", L("FAMILY_TREE_AN_INHERITANCE_NOTE")],
  old_schoolbook: ["1f393", L("FAMILY_TREE_AN_OLD_SCHOOLBOOK")],
  village_story: ["1f3e0", L("FAMILY_TREE_A_VILLAGE_STORY")],
  unknown_sibling: ["1f46a", L("FAMILY_TREE_AN_UNKNOWN_SIBLING")],
  fame_rivalry: ["1f3c5", L("FAMILY_TREE_A_FAMOUS_RIVALRY")],
  charity_ledger: ["1f4b0", L("FAMILY_TREE_A_CHARITY_LEDGER")],
  flooded_archive: ["1f4dc", L("FAMILY_TREE_A_FLOODED_ARCHIVE")],
  family_song: ["1f3bb", L("FAMILY_TREE_THE_FAMILY_SONG")],
  farewell_note: ["1f4dc", L("FAMILY_TREE_A_FAREWELL_NOTE")],
  trade_union: ["1f454", L("FAMILY_TREE_THE_TRADE_UNION")],
  travel_diary: ["1f5fa-fe0f", L("FAMILY_TREE_A_TRAVEL_DIARY")],
  medicine_chest: ["1f489", L("FAMILY_TREE_A_MEDICINE_CHEST")],
  lost_engraving: ["1f3a8", L("FAMILY_TREE_A_LOST_ENGRAVING")],
  first_apprentice: ["1f528", L("FAMILY_TREE_THE_FIRST_APPRENTICE")],
  anniversary: ["1f48d", L("FAMILY_TREE_AN_ANNIVERSARY")],
  missing_census: ["1f4dc", L("FAMILY_TREE_MISSING_CENSUS_PAGE")],
  public_speech: ["1f3db-fe0f", L("FAMILY_TREE_A_PUBLIC_SPEECH")],
  portrait_restoration: ["1f3a8", L("FAMILY_TREE_PORTRAIT_RESTORATION")],
  legend_vs_fact: ["1f4d6", L("FAMILY_TREE_LEGEND_VS_FACT")],
};
const ftIcoAttr = (icon) =>
  icon.includes("/")
    ? {
        iconSrc: icon,
      }
    : {
        icon: icon,
      };
function ftArchive(person, key, after) {
  const source = person.src;
  const entry = source.pack[20][key];
  const [icon, label] = FT_ARCHIVE[entry[0]] || ["1f4dc", FL_I18N.L("FAMILY_TREE_RECORD")];
  const packText = (slot) => ftPackText(source, slot);
  const markSeen = (slot) => {
    (source.dlgSeen ||= {})[key] = 1;
    return packText(slot);
  };
  openEvent({
    kind: L("LIFE_AND_FAMILY_TREE"),
    jail: true,
    make: () => ({
      who: `${person.first} ${person.last}`,
      av: "1f4dc",
      ...ftIcoAttr(icon),
      title: label,
      feedback: true,
      then: after,
      desc: `<b>${entry[1]}:</b> ${packText(entry[2])}`,
      person: {
        look: source.look,
        g: person.g,
        age: person.age,
      },
      choices: [
        [entry[3], () => markSeen(entry[5])],
        [entry[4], () => markSeen(entry[6])],
      ],
    }),
  });
}
function ftLocalCard(ev) {
  const fame = ev.src.localFame;
  const pack = ev.src.pack;
  const packText = (slot) => ftPackText(ev.src, slot);
  ftEvCard(
    ev,
    `<img src="emoji/${FT_FAME_ICO[fame.cat] || "1f3c5"}.png">`,
    L("FAMILY_TREE_LOCAL_LEGEND"),
    `<table class="prof"><tbody><tr><td><b>${FL_I18N.L("FAMILY_TREE_FAME")}</b> ${FT_FAME_LVL[fame.level]}</td></tr><tr><td><b>${FL_I18N.L("FAMILY_TREE_KNOWN_FOR")}</b> ${ftCap(fame.reason)}</td></tr><tr><td><b>${FL_I18N.L("FAMILY_TREE_YEAR")}</b> ${fame.year}</td></tr><tr><td><b>${FL_I18N.L("FAMILY_TREE_FIELD")}</b> ${ftCap(fame.cat)}</td></tr><tr><td><b>${FL_I18N.L("FAMILY_TREE_KEEPSAKE")}</b> ${ftCap(pack[12])}</td></tr></tbody></table><div class="lead">${packText(pack[18])} ${packText(pack[19])}</div>`,
  );
}
function ftRelOf(person) {
  const family = state.ft;
  if (family.gp.includes(person)) {
    if (person.g === "m") {
      return FL_I18N.L("FAMILY_TREE_GRANDFATHER");
    } else {
      return FL_I18N.L("FAMILY_TREE_GRANDMOTHER");
    }
  }
  for (const groups of [family.p, family.m]) {
    const idx = groups.findIndex((group) => group.includes(person));
    if (idx >= 0) {
      return `${idx ? ftOrd(idx + 1) + " " : ""}Great-Grand${person.g === "m" ? "father" : "mother"}`;
    }
  }
  return FL_I18N.L("FAMILY_TREE_ANCESTOR");
}
const ftSceneEvent = {
  min: 8,
  max: 120,
  kind: L("LIFE_AND_FAMILY_TREE"),
  ok: () =>
    mods.familyTree &&
    !!state.ft &&
    ftPackSlots(state.ft).some(
      ([slot]) => slot.pack && slot.pack[21].some((scene, sceneKey) => !(slot.scnSeen || {})[sceneKey]),
    ),
  make() {
    const pack = ftPackSlots(state.ft).flatMap(([packItem]) =>
      packItem.pack
        ? packItem.pack[21]
            .map((scene, slot) => [packItem, scene, slot])
            .filter(([, , sceneKey]) => !(packItem.scnSeen || {})[sceneKey])
        : [],
    );
    const [pick, entry, seenKey] = any(pack);
    const [icon, label] = FT_SCENE[entry[0]] || ["1f4dc", L("FAMILY_TREE_FAMILY_HISTORY")];
    const slotText = (slot) => ftPackText(pick, slot);
    const mark = () => {
      (pick.scnSeen ||= {})[seenKey] = 1;
      return `${slotText(entry[5])}`;
    };
    return {
      who: `${pick.first} ${pick.last} (${ftRelOf(pick)})`,
      av: "1f4dc",
      ...ftIcoAttr(icon),
      title: label,
      feedback: true,
      desc: `<b>${entry[1]}:</b> ${slotText(entry[2])}`,
      person: {
        look: pick.look,
        g: pick.g,
        age: pick.life,
      },
      choices: [
        [entry[3], mark],
        [entry[4], mark],
      ],
    };
  },
};
EVENTS.push(ftSceneEvent);

// =================================================================================================
// 8. CELEBRITY RELATIVES
// =================================================================================================
const FT_CELEB = [
  [L("RELATIONSHIPS_AND_POP_STAR"), "1f3a4", [30000, 50000], L("FAMILY_TREE_CHART_TOPPING_SONGS_AND_SOLD")],
  [L("RELATIONSHIPS_AND_MOVIE_STAR"), "1f3ac", [25000, 45000], L("FAMILY_TREE_BLOCKBUSTER_MOVIES_AND_RED_CARPET")],
  [FL_I18N.L("RELATIONSHIPS_AND_RAPPER"), "1f3a7", [25000, 45000], L("FAMILY_TREE_PLATINUM_ALBUMS_AND_VIRAL_MUSIC")],
  [L("FAMILY_TREE_SOCIAL_MEDIA_INFLUENCER"), "1f4f1", [30000, 50000], L("FAMILY_TREE_VIRAL_POSTS_AND_MILLIONS_OF")],
  [L("FAMILY_TREE_ROCK_MUSICIAN"), "1f3b8", [15000, 35000], L("FAMILY_TREE_STADIUM_TOURS_AND_LEGENDARY_ALBUMS")],
  [L("JOBS_AND_PRO_ATHLETE"), "26bd", [15000, 30000], L("FAMILY_TREE_CHAMPIONSHIP_WINS_AND_RECORD_BREAKING")],
  [L("RELATIONSHIPS_AND_REALITY_TV_STAR"), "1f4fa", [15000, 30000], L("FAMILY_TREE_A_HIT_REALITY_SHOW_AND")],
  [FL_I18N.L("RELATIONSHIPS_AND_SUPERMODEL"), "1f457", [10000, 25000], L("FAMILY_TREE_MAGAZINE_COVERS_AND_RUNWAY_SHOWS")],
  [L("FAMILY_TREE_TECH_BILLIONAIRE"), "1f4b0", [8000, 15000], L("FAMILY_TREE_FOUNDING_A_FAMOUS_TECH_COMPANY")],
  [L("FAMILY_TREE_CELEBRITY_CHEF"), "1f373", [5000, 12000], L("FAMILY_TREE_TV_COOKING_SHOWS_AND_BEST")],
  [L("FAMILY_TREE_NEWS_ANCHOR"), "1f4f0", [5000, 10000], L("FAMILY_TREE_ANCHORING_THE_EVENING_NEWS")],
  [FL_I18N.L("JOBS_POLITICIAN"), "1f3db-fe0f", [5000, 10000], L("FAMILY_TREE_HIGH_OFFICE_AND_TELEVISED_SPEECHES")],
  [L("FAMILY_TREE_BESTSELLING_AUTHOR"), "1f4d6", [3000, 8000], L("FAMILY_TREE_BEST_SELLING_NOVELS_TURNED_INTO")],
];
function ftOn() {
  return !isOldEra() && (!!mods.famousLife || !!state.famousStart);
}
const FT_MEGA_JOBS = [L("RELATIONSHIPS_AND_POP_STAR"), L("RELATIONSHIPS_AND_MOVIE_STAR"), FL_I18N.L("RELATIONSHIPS_AND_RAPPER"), L("FAMILY_TREE_SOCIAL_MEDIA_INFLUENCER")];
const ftStar = (celeb) =>
  celeb.celeb && ftOn()
    ? ` <img src="stat-emoji/star.png" alt="" title="${celeb.celeb.career}" style="width:16px;height:16px;vertical-align:-2px">`
    : "";
const ftFmt = (amount) =>
  amount >= 1000000000
    ? (amount / 1000000000).toFixed(1).replace(/\.0$/, "") + "B"
    : amount >= 1000000
      ? (amount / 1000000).toFixed(1).replace(/\.0$/, "") + "M"
      : amount >= 1000
        ? Math.round(amount / 1000) + "K"
        : "" + amount;
function ftMakeCeleb(person, sex, mega) {
  const job = mega ? FT_CELEB.find((entry) => entry[0] === any(FT_MEGA_JOBS)) : any(FT_CELEB);
  const [career, icon, range, reason] = job;
  const fame = mega
    ? chance(0.35)
      ? rint(700, 1000)
      : rint(150, 699)
    : chance(0.15)
      ? rint(85, 100)
      : chance(0.45)
        ? rint(60, 84)
        : rint(30, 59);
  const born = ftBornOf(person);
  const famousYear = Math.min(ftNow(), born + rint(18, 30));
  const fans = Math.round(
    (mega ? 10 ** (8 + fame / 1000) : 10 ** (3 + fame / 20)) * (0.7 + Math.random() * 0.6),
  );
  const pronouns =
    sex === "f"
      ? {
          he: "she",
          He: FL_I18N.L("LIFE_EVENTS_SHE"),
          his: "her",
        }
      : {
          he: "he",
          He: "He",
          his: "his",
        };
  const tier =
    fame >= 700
      ? L("FAMILY_TREE_GLOBAL_MEGASTAR")
      : fame > 100
        ? FL_I18N.L("MENUS_AND_SUPERSTAR")
        : fame >= 85
          ? "A-list"
          : fame >= 60
            ? FL_I18N.L("FAMILY_TREE_FAMOUS")
            : "Well-known";
  person.celeb = {
    career: career,
    ico: icon,
    range: range,
    level: fame,
    fans: fans,
    mega: fame > 100,
  };
  const profile = profileOf(
    person,
    person.ageAtBirth != null ? person.ageAtBirth + state.age : relAge(person),
  );
  const money =
    fame > 100
      ? rint(50, 900) * 1000000
      : fame >= 85
        ? rint(10, 80) * 1000000
        : fame >= 60
          ? rint(2, 15) * 1000000
          : rint(500, 3000) * 1000;
  profile.money = Math.max(
    profile.money || 0,
    localPrice(career === "Tech Billionaire" ? Math.max(1000000000, money * 20) : money),
  );
  profile.job = career;
  person.famous = {
    t: career,
    ico: icon,
    year: famousYear,
    stars: Math.min(5, Math.max(1, Math.ceil(fame / 20))),
    modern: true,
    hl: FL_I18N.L("FAMILY_TREE_FAME_2", { TIER: tier, REPLACE: career.toLowerCase().replace(/\btv\b/, "TV"), FAME: fame }),
    story: [
      L("FAMILY_TREE_BECAME_FAMOUS_IN_FOR", { FIRST: person.first, FAMOUS_YEAR: famousYear, REASON: reason }),
      fame > 100
        ? `${pronouns.He} is one of the most famous people on Earth, with ${ftFmt(fans)} followers; ${pronouns.his} face is on billboards in every country.`
        : L("FAMILY_TREE_TODAY_HAS_FOLLOWERS_AND_PAPARAZZI", { HE: pronouns.he, FT_FMT: ftFmt(fans) }),
    ],
    feats: [
      FL_I18N.L("FAMILY_TREE_FOLLOWERS", { FT_FMT: ftFmt(fans) }),
      FL_I18N.L("FAMILY_TREE_FAME_3", { FAME: fame }),
      fame > 100
        ? L("FAMILY_TREE_KNOWN_IN_EVERY_COUNTRY_ON")
        : fame >= 85
          ? L("FAMILY_TREE_A_HOUSEHOLD_NAME_WORLDWIDE")
          : fame >= 60
            ? L("FAMILY_TREE_RECOGNIZED_EVERYWHERE_THEY_GO")
            : L("FAMILY_TREE_WELL_KNOWN_IN_THEIR_FIELD"),
    ],
    legacy:
      fame > 100
        ? L("FAMILY_TREE_BEING_PART_OF_THIS_FAMILY")
        : L("FAMILY_TREE_THE_FAMILY_NAME_OPENS_DOORS"),
  };
}
function ftRollCelebs() {
  if (state.celebRolled) {
    return;
  }
  state.celebRolled = true;
  if (PICK && PICK.heir) {
    return;
  }
  const forced = !!PICK && !!PICK.famous;
  if (forced) {
    state.famousStart = true;
  }
  if (forced || chance(0.2)) {
    if (chance(forced ? 0.25 : 0.05)) {
      const [parentA, parentB] = [...state.parents].sort(() => Math.random() - 0.5);
      ftMakeCeleb(parentA, parentA.gender, true);
      if (chance(0.25)) {
        ftMakeCeleb(parentB, parentB.gender, true);
      }
    }
    state.parents.forEach((rel) => {
      if (!rel.celeb && chance(0.14)) {
        ftMakeCeleb(rel, rel.gender);
      }
    });
    state.family.forEach((rel) => {
      const odds =
        {
          grandparent: 0.06,
          auntuncle: 0.06,
          sibling: rel.ageOffset > 0 ? 0.04 : 0,
        }[rel.kind] || 0;
      if (odds && relAge(rel) >= 18 && chance(odds)) {
        ftMakeCeleb(rel, rel.g);
      }
    });
    if (!state.parents.some((rel) => rel.celeb) && state.parents.length) {
      const parent = any(state.parents);
      ftMakeCeleb(parent, parent.gender);
    }
  }
}

// =================================================================================================
// 9. FAME, FAMILY FAME AND THE TRUST FUND
// =================================================================================================
const FT_FAME_W = {
  parent: 1,
  sibling: 0.5,
  grandparent: 0.4,
  auntuncle: 0.35,
};
function ftFamousRel() {
  return [
    ...state.parents.map((rel) => [rel, FT_FAME_W.parent]),
    ...state.family.map((rel) => [rel, FT_FAME_W[rel.kind] || 0]),
  ]
    .filter(([rel, weight]) => rel.celeb && weight)
    .map(([rel, weight]) => [rel, weight * (rel.dead ? 0.5 : 1)]);
}
function ftFamilyFame() {
  const pairs = ftFamousRel();
  const score = pairs.reduce((sum, [rel, weight]) => sum + rel.celeb.level * weight, 0);
  return {
    score: Math.min(1000, Math.round(score)),
    who: pairs.map(([pair]) => pair),
  };
}
const ftFameFloor = () => {
  const raw = ftFamilyFame().score;
  return Math.min(100, Math.round(raw * (raw > 100 ? 0.9 : 0.5)));
};
function ftApplyFloor() {
  const floor = ftFameFloor();
  const artState = state.art;
  if (!(floor < 3)) {
    artState.fameOn = true;
    state.fameFloor = floor;
    artState.fame = Math.max(artState.fame, Math.min(100, floor));
    renderStats();
  }
}
const ftNepoFollowers = () =>
  Math.round(
    ftFamousRel().reduce((total, [rel, mult]) => {
      const [lo, hi] = rel.celeb.range || [5000, 15000];
      return total + (lo + Math.random() * (hi - lo)) * (rel.celeb.level / 100) * mult;
    }, 0),
  );
function ftNepoSignup(key) {
  if (!ftOn()) {
    return;
  }
  const account = state.social[key];
  const reach = socReach(key, ftNepoFollowers() * 2);
  if (reach && account) {
    account.subs += reach;
    say(L("FAMILY_TREE_FANS_OF_MY_FAMOUS_FAMILY", { TO_LOCALE_STRING: reach.toLocaleString("en-US") }));
  }
}
function ftTrustFund(parent, rich) {
  if (state.era === "1800s") {
    return;
  }
  const year = socYear();
  const types = ACCT_TYPES.filter((type) => year >= type.y).sort(
    (left, right) => right.rate(year) - left.rate(year),
  )[0];
  const balance = localPrice(rich ? rint(5, 50) * 100000 : rint(2, 40) * 10000);
  const num = String(rint(1000, 9999));
  accts().push({
    type: types.id,
    num: num,
    bal: balance,
    opened: year,
    hist: [
      {
        y: year,
        bal: balance,
      },
    ],
    earned: 0,
    trust: true,
  });
  sideTx(
    num,
    balance,
    FL_I18N.L("MONEY_AND_DEPOSIT_2"),
    L("FAMILY_TREE_TRUST_DEPOSIT_FROM", { TO_UPPER_CASE: parent.first.toUpperCase(), TO_UPPER_CASE_2: SURNAME.toUpperCase() }),
  );
  say(
    L("FAMILY_TREE_MY_OPENED_A_ACCOUNT_IN", { TO_LOWER_CASE: parent.role.toLowerCase(), TO_LOWER_CASE_2: types.name.toLowerCase(), USD: usd(balance) }),
  );
  queuePopup(() =>
    notice(
      L("FAMILY_TREE_TRUST_FUND"),
      `${FL_I18N.L("FAMILY_TREE_YOUR_OPENED_A_ACCOUNT_IN", { TO_LOWER_CASE: parent.role.toLowerCase(), FIRST: parent.first, NAME: types.name, BANK_FOR: bankFor(), USD: usd(balance) })}<br><br>${FL_I18N.L("FAMILY_TREE_IT_EARNS_APY_AND_YOU", { TO_FIXED: (types.rate(year) * 100).toFixed(2) })}`,
      null,
      true,
    ),
  );
}
setTimeout(() => {
  if (!mods.famousLife && (!PICK || !PICK.famous)) {
    return;
  }
  if (document.querySelector(".phone").classList.contains("picking")) {
    return;
  }
  ftRollCelebs();
  const { score: fame, who: famous } = ftFamilyFame();
  if (!fame) {
    return;
  }
  const parentRels = famous.filter((parent) => state.parents.includes(parent));
  const article = (rel) => ftAn(rel.celeb.career.toLowerCase().replace(/\btv\b/, "TV"));
  const megaFamous = famous.some((rel) => rel.celeb.mega);
  if (!(state.age > 0) && !state.famousBornSaid) {
    state.famousBornSaid = true;
    say(
      parentRels.length
        ? L("FAMILY_TREE_I_WAS_BORN_INTO_MY", { VALUE: megaFamous ? L("FAMILY_TREE_ONE_OF_THE_MOST_FAMOUS") : L("FAMILY_TREE_A_FAMOUS_FAMILY"), JOIN: parentRels.map((rel) => `${rel.role.toLowerCase()}, ${rel.first}, is ${rel.celeb.mega ? FL_I18N.L("FAMILY_TREE_A_GLOBAL_MEGASTAR") + rel.celeb.career.toLowerCase() : article(rel)}`).join(FL_I18N.L("FAMILY_TREE_AND_MY")), VALUE_2: megaFamous ? L("FAMILY_TREE_NEWS_HELICOPTERS_CIRCLED_THE_HOSPITAL") : L("FAMILY_TREE_PAPARAZZI_WAITED_OUTSIDE_THE_HOSPITAL") })
        : L("FAMILY_TREE_I_WAS_BORN_INTO_A", { TO_LOWER_CASE: relTitle(famous[0]).toLowerCase(), FIRST: famous[0].first, ARTICLE: article(famous[0]) }),
    );
  }
  ftApplyFloor();
  if (!state.trustRolled && state.age === 0) {
    state.trustRolled = true;
    if (parentRels.length && chance(megaFamous ? 0.85 : 0.55)) {
      ftTrustFund(parentRels[0], megaFamous);
    }
  }
}, 700);
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !ftOn()) {
    return;
  }
  const { score: fame } = ftFamilyFame();
  if (!fame) {
    return;
  }
  ftApplyFloor();
  if (chance(0.25)) {
    state.art.fame = clamp(state.art.fame + 1);
  }
  let helped = 0;
  for (const key in state.social) {
    const account = state.social[key];
    if (account.banned || notSocial(key)) {
      continue;
    }
    const gain = ftNepoFollowers();
    account.subs += gain;
    helped += gain;
  }
  if (helped) {
    say(L("FAMILY_TREE_MY_FAMOUS_FAMILY_HELPED_ME", { TO_LOCALE_STRING: helped.toLocaleString("en-US") }));
  }
  renderStats();
});
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead && !(state.age < 8) && !!chance(0.12) && !!ftSceneEvent.ok()) {
    setTimeout(() => {
      if (!overlayOpen()) {
        openEvent(ftSceneEvent);
      }
    }, 950);
  }
});

// =================================================================================================
// 10. HISTORICAL EVENTS FOR FAME STORIES
// =================================================================================================
const FT_WARS = [
  [L("FAMILY_TREE_THE_AMERICAN_REVOLUTIONARY_WAR"), 1775, 1783],
  [L("FAMILY_TREE_THE_FRENCH_REVOLUTION"), 1789, 1799],
  [L("FAMILY_TREE_THE_NAPOLEONIC_WARS"), 1803, 1815],
  [L("FAMILY_TREE_THE_WAR_OF_1812"), 1812, 1815],
  [L("FAMILY_TREE_THE_CRIMEAN_WAR"), 1853, 1856],
  [L("FAMILY_TREE_THE_AMERICAN_CIVIL_WAR"), 1861, 1865],
  [L("FAMILY_TREE_THE_FRANCO_PRUSSIAN_WAR"), 1870, 1871],
  [L("FAMILY_TREE_THE_SECOND_BOER_WAR"), 1899, 1902],
  [L("FAMILY_TREE_WORLD_WAR_I"), 1914, 1918],
  [L("FAMILY_TREE_WORLD_WAR_II"), 1939, 1945],
  [L("FAMILY_TREE_THE_KOREAN_WAR"), 1950, 1953],
  [L("FAMILY_TREE_THE_VIETNAM_WAR"), 1965, 1973],
];
const FT_OLYMPICS = {
  1896: FL_I18N.L("FAMILY_TREE_ATHENS"),
  1900: FL_I18N.L("LIFE_AND_PARIS"),
  1904: L("MARKET_HORSES_ST_LOUIS"),
  1908: FL_I18N.L("MARKET_HORSES_LONDON"),
  1912: FL_I18N.L("FAMILY_TREE_STOCKHOLM"),
  1920: FL_I18N.L("FAMILY_TREE_ANTWERP"),
  1924: FL_I18N.L("LIFE_AND_PARIS"),
  1928: FL_I18N.L("LIFE_AND_AMSTERDAM"),
  1932: L("FAMILY_TREE_LOS_ANGELES"),
  1936: FL_I18N.L("FAMILY_TREE_BERLIN"),
  1948: FL_I18N.L("MARKET_HORSES_LONDON"),
  1952: FL_I18N.L("FAMILY_TREE_HELSINKI"),
  1956: FL_I18N.L("FAMILY_TREE_MELBOURNE"),
  1960: FL_I18N.L("LIFE_AND_ROME"),
  1964: FL_I18N.L("LIFE_AND_TOKYO"),
  1968: L("FAMILY_TREE_MEXICO_CITY"),
  1972: FL_I18N.L("FAMILY_TREE_MUNICH"),
};
const FT_RUSHES = [
  [L("FAMILY_TREE_THE_CALIFORNIA_GOLD_RUSH"), 1848, 1855, FL_I18N.L("FAMILY_TREE_SACRAMENTO")],
  [L("FAMILY_TREE_THE_VICTORIAN_GOLD_RUSH"), 1851, 1860, FL_I18N.L("FAMILY_TREE_BALLARAT")],
  [L("FAMILY_TREE_THE_KLONDIKE_GOLD_RUSH"), 1896, 1899, L("FAMILY_TREE_DAWSON_CITY")],
];
const ftBook = () =>
  FL_I18N.L("FAMILY_TREE_THE", { ANY: any([FL_I18N.L("FERTILITY_AND_SILENT"), FL_I18N.L("FAMILY_TREE_CRIMSON"), FL_I18N.L("FAMILY_TREE_LAST"), FL_I18N.L("LIFE_EVENTS_FORGOTTEN"), FL_I18N.L("JOBS_AND_GOLDEN"), FL_I18N.L("FERTILITY_AND_BROKEN"), FL_I18N.L("FAMILY_TREE_WANDERING"), FL_I18N.L("ERA_ACTIVITIES_HOLLOW"), FL_I18N.L("AVATAR_AND_MIDNIGHT"), FL_I18N.L("FAMILY_TREE_WINTER")]), ANY_2: any([FL_I18N.L("AVATAR_AND_HARBOR"), FL_I18N.L("FAMILY_TREE_ORCHARD"), FL_I18N.L("FAMILY_TREE_LANTERN"), FL_I18N.L("FAMILY_TREE_CROWN"), FL_I18N.L("JOBS_AND_RIVER"), FL_I18N.L("CRIME_AND_LETTER"), FL_I18N.L("FAMILY_TREE_LIGHTHOUSE"), FL_I18N.L("KID_EVENTS_GARDEN"), FL_I18N.L("HOUSING_CARS_DAUGHTER"), FL_I18N.L("FAMILY_TREE_ROAD")]) });
const FT_FAMES = [
  {
    t: L("FAMILY_TREE_WAR_HERO"),
    ico: "1f396-fe0f",
    when: FT_WARS,
    make: (person, pro, year, [detail, , limit]) =>
      person.g === "m"
        ? {
            hl: L("FAMILY_TREE_DECORATED_HERO_OF", { DETAIL: detail }),
            story: [
              L("FAMILY_TREE_ENLISTED_IN_AT_JUST_YEARS", { FIRST: person.first, YEAR: year, VALUE: year - person.born, MIN: Math.min(limit, year + 1), HE: pro.he, RINT: rint(3, 9), RINT_2: rint(6, 21) }),
              L("FAMILY_TREE_WAS_AWARDED_AND_CAME_HOME", { HE: pro.He, MEDAL: person.medal || ftMedal(year), CITY: person.city, HIM: pro.him, LAST: person.last }),
            ],
            feats: [
              L("FAMILY_TREE_SAVED_LIVES_ON_THE_BATTLEFIELD", { RINT: rint(6, 21) }),
              L("FAMILY_TREE_PROMOTED_TO_IN_THE_FIELD", { ANY: any([FL_I18N.L("JOBS_SERGEANT"), FL_I18N.L("JOBS_LIEUTENANT"), FL_I18N.L("JOBS_CAPTAIN"), FL_I18N.L("JOBS_MAJOR")]) }),
              L("FAMILY_TREE_A_STATUE_OF_STANDS_IN", { HIM: pro.him, CITY: person.city }),
            ],
            legacy: L("FAMILY_TREE_MEDAL_IS_STILL_PASSED_DOWN", { HIS: pro.His, SURNAME: SURNAME }),
          }
        : {
            hl: L("FAMILY_TREE_LEGENDARY_BATTLEFIELD_NURSE_OF", { DETAIL: detail }),
            story: [
              L("FAMILY_TREE_VOLUNTEERED_AS_A_NURSE_IN", { FIRST: person.first, YEAR: year }),
              L("FAMILY_TREE_WHEN_THE_HOSPITAL_WAS_SHELLED", { HE: pro.he, RINT: rint(30, 140), HIM: pro.him }),
            ],
            feats: [
              L("FAMILY_TREE_DECORATED_FOR_BRAVERY_UNDER_FIRE"),
              L("FAMILY_TREE_TRAINED_OVER_NEW_NURSES_AFTER", { VALUE: rint(2, 9) * 100 }),
              L("FAMILY_TREE_FOUNDED_A_HOSPITAL_THAT_STILL"),
            ],
            legacy: L("FAMILY_TREE_NURSING_SCHOOLS_STILL_TEACH_THE"),
          },
  },
  {
    t: L("FAMILY_TREE_COURT_COMPOSER"),
    ico: "1f3bb",
    when: [[null, 1720, 1890]],
    make: (person, pro, year) => {
      const piece = L("FAMILY_TREE_NO_IN", { ANY: any([FL_I18N.L("FAMILY_TREE_SYMPHONY"), FL_I18N.L("FAMILY_TREE_CONCERTO"), FL_I18N.L("CARS_SONATA"), FL_I18N.L("FAMILY_TREE_REQUIEM"), FL_I18N.L("FAMILY_TREE_SERENADE")]), RINT: rint(2, 41), ANY_2: any([L("FAMILY_TREE_D_MINOR"), L("FAMILY_TREE_E_FLAT_MAJOR"), L("FAMILY_TREE_G_MAJOR"), L("FAMILY_TREE_C_MINOR"), L("FAMILY_TREE_A_MAJOR")]) });
      return {
        hl: L("FAMILY_TREE_COMPOSER_TO_THE_ROYAL_COURT"),
        story: [
          L("FAMILY_TREE_WAS_PLAYING_THE_HARPSICHORD_BY", { FIRST: person.first, RINT: rint(4, 7), YEAR: year, HIM: pro.him, HIM_2: pro.him }),
          L("FAMILY_TREE_WAS_PERFORMED_IN_EVERY_GREAT", { HIS: pro.His, PIECE: piece }),
        ],
        feats: [
          L("FAMILY_TREE_COMPOSED_WORKS", { RINT: rint(40, 600) }),
          `"${piece}" (${year + rint(1, 8)})`,
          L("FAMILY_TREE_PLAYED_FOR", { ANY: any([L("FAMILY_TREE_AN_EMPEROR"), L("FAMILY_TREE_A_KING_AND_QUEEN"), L("FAMILY_TREE_THE_POPE"), "a tsar"]) }),
        ],
        legacy: L("FAMILY_TREE_ORIGINAL_HANDWRITTEN_SCORES_ARE_KEPT", { HIS: pro.His }),
      };
    },
  },
  {
    t: L("FAMILY_TREE_PIRATE_CAPTAIN"),
    ico: "2620-fe0f",
    when: [
      [null, 1700, 1730],
      [null, 1780, 1830],
    ],
    make: (person, pro, year) => {
      const shipName = `the ${any([FL_I18N.L("AVATAR_AND_BLACK"), FL_I18N.L("FAMILY_TREE_CRIMSON"), FL_I18N.L("FERTILITY_AND_SILENT"), FL_I18N.L("JOBS_AND_GOLDEN"), FL_I18N.L("FAMILY_TREE_WICKED")])} ${any([FL_I18N.L("FAMILY_TREE_GULL"), FL_I18N.L("FAMILY_TREE_SERPENT"), FL_I18N.L("FERTILITY_AND_WIDOW"), FL_I18N.L("FAMILY_TREE_REVENGE"), FL_I18N.L("FAMILY_TREE_FORTUNE")])}`;
      return {
        hl: L("FAMILY_TREE_INFAMOUS_CAPTAIN_OF", { SHIP_NAME: shipName }),
        story: [
          L("FAMILY_TREE_STOLE_A_MERCHANT_SHIP_IN", { FIRST: person.first, YEAR: year, SHIP_NAME: shipName, HE: pro.he, RINT: rint(40, 180) }),
          L("FAMILY_TREE_CAPTAIN_RAIDED_SHIPS_HAD_A", { LAST: person.last, RINT: rint(20, 90), USD: usd(rint(5, 50) * 100), HIS: pro.his }),
        ],
        feats: [
          L("FAMILY_TREE_CAPTURED_SHIPS", { RINT: rint(20, 90) }),
          L("FAMILY_TREE_A_BOUNTY_A_FORTUNE_BACK", { USD: usd(rint(5, 50) * 100) }),
          L("FAMILY_TREE_BURIED_TREASURE_THAT_HAS_NEVER"),
        ],
        legacy: L("FAMILY_TREE_THE_FAMILY_STILL_HAS_AN", { HIS: pro.his }),
      };
    },
  },
  {
    t: FL_I18N.L("FAMILY_TREE_INVENTOR"),
    ico: "1f4a1",
    when: [[null, 1840, 2000]],
    make: (person, pro, year) => {
      const invention = any([
        L("FAMILY_TREE_THE_SPRING_LOADED_MOUSETRAP"),
        L("FAMILY_TREE_A_HAND_CRANKED_WASHING_MACHINE"),
        L("FAMILY_TREE_THE_FOLDING_IRONING_BOARD"),
        L("FAMILY_TREE_A_WATERPROOF_MATCH"),
        L("FAMILY_TREE_THE_PAPER_DRINKING_STRAW"),
        L("FAMILY_TREE_A_BICYCLE_BRAKE_DESIGN_STILL"),
        L("FAMILY_TREE_A_CRANK_POWERED_RADIO"),
        L("FAMILY_TREE_THE_AUTOMATIC_POTATO_PEELER"),
        L("FAMILY_TREE_A_NEW_KIND_OF_BOTTLE"),
        L("FAMILY_TREE_THE_SELF_WRINGING_MOP"),
        L("FAMILY_TREE_A_POCKET_SIZED_CAMERA"),
        L("FAMILY_TREE_THE_FIRST_ELECTRIC_HAIR_CURLER"),
      ]);
      return {
        hl: FL_I18N.L("FAMILY_TREE_INVENTED", { INVENTION: invention }),
        story: [
          L("FAMILY_TREE_WORKING_OUT_OF_A_CRAMPED", { CITY: person.city, FIRST: person.first, RINT: rint(3, 12), INVENTION: invention, YEAR: year }),
          L("FAMILY_TREE_WITHIN_A_DECADE_IT_WAS", { FT_COUNTRY_NAME: ftCountryName(person.country), HE: pro.He, USD: usd(rint(2, 40) * 10000) }),
        ],
        feats: [
          L("FAMILY_TREE_PATENT_GRANTED_IN", { YEAR: year }),
          L("FAMILY_TREE_HELD_PATENTS_IN_TOTAL", { RINT: rint(4, 31) }),
          L("FAMILY_TREE_FEATURED_IN", { ANY: any([L("FAMILY_TREE_SCIENTIFIC_AMERICAN"), L("FAMILY_TREE_POPULAR_MECHANICS"), L("FAMILY_TREE_THE_WORLD_S_FAIR")]) }),
        ],
        legacy: L("FAMILY_TREE_SOMEBODY_IN_THE_FAMILY_STILL"),
      };
    },
  },
  {
    t: L("RELATIONSHIPS_AND_MOVIE_STAR"),
    ico: "1f3ac",
    when: [
      ["silent", 1908, 1929],
      ["golden", 1930, 1962],
    ],
    make: (person, pro, year, [mode]) => {
      const book = ftBook();
      return {
        hl: (mode === "silent" ? L("FAMILY_TREE_SILENT_FILM") : L("FAMILY_TREE_GOLDEN_AGE_HOLLYWOOD")) + " star",
        story: [
          L("FAMILY_TREE_WAS_DISCOVERED_AND_STARRED_IN", { FIRST: person.first, ANY: any([L("FAMILY_TREE_SELLING_FLOWERS_ON_A_STREET"), L("FAMILY_TREE_WAITING_TABLES_AT_A_DINER"), L("FAMILY_TREE_SINGING_AT_A_CHURCH_FAIR"), L("FAMILY_TREE_WORKING_IN_A_DRY_GOODS")]), HIS: pro.his, YEAR: year }),
          L("FAMILY_TREE_ROLE_IN_MADE_ONE_OF", { HIS: pro.His, BOOK: book, HIM: pro.him, VALUE: mode === "silent" ? L("FAMILY_TREE_OF_THE_SILENT_SCREEN") : L("FAMILY_TREE_IN_HOLLYWOOD"), HIM_2: pro.him }),
        ],
        feats: [
          L("FAMILY_TREE_APPEARED_IN_FILMS", { RINT: rint(12, 64) }),
          `"${book}" (${year + rint(1, 5)})`,
          mode === "silent" ? L("FAMILY_TREE_MADE_THE_LEAP_TO_TALKIES") : L("FAMILY_TREE_HAS_A_STAR_ON_A"),
        ],
        legacy: L("FAMILY_TREE_OLD_REELS_OF_FILMS_STILL", { HIS: pro.his }),
      };
    },
  },
  {
    t: L("FAMILY_TREE_JAZZ_LEGEND"),
    ico: "1f3a4",
    when: [[null, 1917, 1958]],
    make: (person, pro, year) => {
      const instrument = any(["trumpet", "saxophone", "piano", "clarinet", L("FAMILY_TREE_DOUBLE_BASS"), "voice"]);
      return {
        hl: L("FAMILY_TREE_JAZZ_OF_THE_S", { VALUE: instrument === "voice" ? "singer" : instrument + " player", VALUE_2: Math.floor(year / 10) * 10 }),
        story: [
          L("FAMILY_TREE_PLAYED_IN_THE_CLUBS_OF", { FIRST: person.first, VALUE: instrument === "voice" ? L("FAMILY_TREE_SMOKY_LATE_NIGHT_SETS") : "the " + instrument, CITY: person.city, HIM: pro.him, YEAR: year }),
          L("FAMILY_TREE_RECORD_BLUES_SOLD_OVER_COPIES", { HIS: pro.His, REPLACE: ftBook().replace("The ", ""), VALUE: rint(2, 9) * 100000, HE: pro.he, HIS_2: pro.his }),
        ],
        feats: [
          L("FAMILY_TREE_RECORDED_ALBUMS", { RINT: rint(9, 40) }),
          L("FAMILY_TREE_PLAYED_TO_A_CROWD_OF", { RINT: rint(10, 60) }),
          L("FAMILY_TREE_INDUCTED_INTO_A_JAZZ_HALL"),
        ],
        legacy: L("FAMILY_TREE_OLD_HANGS_ON_A_WALL", { HIS: pro.His, VALUE: instrument === "voice" ? "microphone" : instrument }),
      };
    },
  },
  {
    t: L("FAMILY_TREE_OLYMPIC_CHAMPION"),
    ico: "1f3c5",
    when: Object.keys(FT_OLYMPICS).map((index) => [FT_OLYMPICS[index], +index, +index]),
    make: (person, pro, year, [place]) => {
      const event = any([
        L("FAMILY_TREE_THE_100_METERS"),
        L("FAMILY_TREE_THE_MARATHON"),
        "swimming",
        "fencing",
        "wrestling",
        "gymnastics",
        "rowing",
        L("FAMILY_TREE_THE_LONG_JUMP"),
        "cycling",
        "archery",
      ]);
      return {
        hl: L("FAMILY_TREE_GOLD_MEDALIST_AT_THE_OLYMPICS", { YEAR: year, PLACE: place }),
        story: [
          L("FAMILY_TREE_TRAINED_EVERY_MORNING_BEFORE_SUNRISE", { FIRST: person.first, FT_COUNTRY_NAME: ftCountryName(person.country), VALUE: year - person.born }),
          L("FAMILY_TREE_AT_THE_GAMES_IN_WON", { YEAR: year, PLACE: place, HE: pro.he, EVENT: event, VALUE: chance(0.5) ? FL_I18N.L("FAMILY_TREE_SETTING_A_WORLD_RECORD_THAT") + rint(4, 20) + " years" : FL_I18N.L("FAMILY_TREE_IN_A_STUNNING_UPSET") }),
        ],
        feats: [
          L("FAMILY_TREE_OLYMPIC_GOLD_MEDAL"),
          L("FAMILY_TREE_NATIONAL_TITLES", { RINT: rint(2, 9) }),
          L("FAMILY_TREE_CARRIED_THE_FLAG_AT_THE"),
        ],
        legacy: L("FAMILY_TREE_THE_GOLD_MEDAL_IS_THE"),
      };
    },
  },
  {
    t: FL_I18N.L("CARS_EXPLORER"),
    ico: "1f5fa-fe0f",
    when: [[null, 1870, 1935]],
    make: (person, pro, year) => {
      const place = any([
        L("FAMILY_TREE_THE_SOUTH_POLE"),
        L("FAMILY_TREE_THE_ARCTIC_CIRCLE"),
        L("FAMILY_TREE_THE_SOURCE_OF_THE_NILE"),
        L("FAMILY_TREE_THE_HEART_OF_THE_AMAZON"),
        L("FAMILY_TREE_THE_HIMALAYAS"),
        L("FAMILY_TREE_THE_GOBI_DESERT"),
      ]);
      return {
        hl: L("FAMILY_TREE_LED_A_FAMOUS_EXPEDITION_TO", { PLACE: place }),
        story: [
          L("FAMILY_TREE_IN_SET_OFF_WITH_COMPANIONS", { YEAR: year, FIRST: person.first, RINT: rint(6, 30), PLACE: place }),
          L("FAMILY_TREE_AFTER_MONTHS_FROSTBITE_STARVATION_AND", { RINT: rint(8, 26), ANY: any(["a mutiny", "a shipwreck", "a sandstorm", L("FAMILY_TREE_AN_AVALANCHE")]), HE: pro.he }),
        ],
        feats: [
          L("FAMILY_TREE_A_IS_NAMED_AFTER", { ANY: any(["glacier", L("FAMILY_TREE_MOUNTAIN_PASS"), L("FAMILY_TREE_RIVER_BEND"), "bay"]), HIM: pro.him }),
          L("FAMILY_TREE_WROTE_A_BESTSELLING_TRAVEL_DIARY"),
          L("FAMILY_TREE_LECTURED_TO_ROYALTY"),
        ],
        legacy: L("FAMILY_TREE_COMPASS_AND_JOURNALS_WERE_DONATED", { HIS: pro.His }),
      };
    },
  },
  {
    t: L("FAMILY_TREE_NOTORIOUS_BOOTLEGGER"),
    ico: "1f943",
    when: [[null, 1920, 1933]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_INFAMOUS_PROHIBITION_ERA_BOOTLEGGER"),
      story: [
        L("FAMILY_TREE_WHEN_ALCOHOL_WAS_BANNED_TURNED", { FIRST: person.first, ANY: any(["bakery", L("FAMILY_TREE_FUNERAL_PARLOR"), L("FAMILY_TREE_BARBER_SHOP"), L("FAMILY_TREE_CHURCH_BASEMENT")]), YEAR: year }),
        L("FAMILY_TREE_SMUGGLED_WHISKEY_IN_WAS_ARRESTED", { HE: pro.He, ANY: any(["coffins", L("FAMILY_TREE_MILK_BOTTLES"), L("FAMILY_TREE_HOLLOWED_OUT_BIBLES"), L("FAMILY_TREE_A_FAKE_FIRE_TRUCK")]), RINT: rint(3, 11) }),
      ],
      feats: [
        L("FAMILY_TREE_RAN_HIDDEN_SPEAKEASIES", { RINT: rint(4, 22) }),
        L("FAMILY_TREE_EARNED_AN_ESTIMATED", { USD: usd(rint(2, 30) * 100000) }),
        L("FAMILY_TREE_HAD_A_SECRET_TUNNEL_UNDER"),
      ],
      legacy: L("FAMILY_TREE_THE_FAMILY_STILL_ARGUES_ABOUT"),
    }),
  },
  {
    t: L("FAMILY_TREE_GOLD_RUSH_MILLIONAIRE"),
    ico: "1f4b0",
    when: FT_RUSHES,
    make: (person, pro, year, [city, , , value]) => ({
      hl: L("FAMILY_TREE_STRUCK_IT_RICH_IN", { CITY: city }),
      story: [
        L("FAMILY_TREE_SOLD_EVERYTHING_OWNED_AND_HEADED", { FIRST: person.first, HE: pro.he, VALUE: value, YEAR: year, ANY: any([FL_I18N.L("CRIME_AND_BISCUIT"), FL_I18N.L("SETUP_AND_DUCHESS"), FL_I18N.L("BUSINESSES_AND_MOSES"), L("FAMILY_TREE_OLD_PETE"), FL_I18N.L("FAMILY_TREE_CLOVER")]) }),
        L("FAMILY_TREE_HIT_A_VEIN_OF_GOLD", { HE: pro.He, USD: usd(rint(1, 9) * 1000000) }),
      ],
      feats: [
        L("FAMILY_TREE_FOUND_A_POUND_GOLD_NUGGET", { RINT: rint(3, 18) }),
        L("FAMILY_TREE_BUILT_THE_FIRST_HOTEL_IN"),
        L("FAMILY_TREE_FUNDED_A_SCHOOL_AND_A"),
      ],
      legacy: L("FAMILY_TREE_ONE_SMALL_GOLD_NUGGET_HAS"),
    }),
  },
  {
    t: L("FAMILY_TREE_BESTSELLING_AUTHOR"),
    ico: "1f4d6",
    when: [[null, 1820, 2005]],
    make: (person, pro, year) => {
      const book = ftBook();
      return {
        hl: L("FAMILY_TREE_WROTE_THE_BESTSELLING_NOVEL", { BOOK: book }),
        story: [
          L("FAMILY_TREE_WROTE_FIRST_NOVEL_BY_CANDLELIGHT", { FIRST: person.first, HIS: pro.his, FT_AN: ftAn(person.job.toLowerCase()) }),
          L("FAMILY_TREE_WAS_PUBLISHED_IN_AND_SOLD", { BOOK: book, YEAR: year, RINT: rint(8, 40), VALUE: chance(0.6) ? L("FAMILY_TREE_MADE_INTO_A_MOVIE") : L("FAMILY_TREE_BANNED_IN_THREE_COUNTRIES") }),
        ],
        feats: [
          L("FAMILY_TREE_PUBLISHED_BOOKS", { RINT: rint(4, 22) }),
          `"${book}" (${year})`,
          FL_I18N.L("FAMILY_TREE_WON", { ANY: any([L("FAMILY_TREE_A_NATIONAL_LITERARY_PRIZE"), L("FAMILY_TREE_THE_GOLDEN_QUILL_AWARD"), L("FAMILY_TREE_A_PRIZE_FOR_FICTION")]) }),
        ],
        legacy: L("FAMILY_TREE_A_SIGNED_FIRST_EDITION_SITS"),
      };
    },
  },
  {
    t: L("FAMILY_TREE_BELOVED_MAYOR"),
    ico: "1f3db-fe0f",
    when: [[null, 1850, 2005]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_MAYOR_OF_FOR_YEARS", { CITY: person.city, RINT: rint(8, 24) }),
      story: [
        L("FAMILY_TREE_WAS_ELECTED_MAYOR_OF_IN", { FIRST: person.first, CITY: person.city, YEAR: year, RINT: rint(3, 90) }),
        L("FAMILY_TREE_BUILT_AND_WAS_RE_ELECTED", { HE: pro.He, ANY: any([L("FAMILY_TREE_THE_TOWN_S_FIRST_HOSPITAL"), L("FAMILY_TREE_A_NEW_BRIDGE"), L("FAMILY_TREE_THE_PUBLIC_LIBRARY"), L("FAMILY_TREE_THE_FIRST_ELECTRIC_STREETLIGHTS")]) }),
      ],
      feats: [
        L("FAMILY_TREE_ELECTED_TIMES", { RINT: rint(3, 6) }),
        L("FAMILY_TREE_A_STREET_IS_NAMED_AVENUE", { LAST: person.last }),
        L("FAMILY_TREE_GAVE_A_FAMOUS_SPEECH_STILL"),
      ],
      legacy: L("FAMILY_TREE_PORTRAIT_STILL_HANGS_IN_THE", { HIS: pro.His }),
    }),
  },
  {
    t: L("FAMILY_TREE_PIONEER_AVIATOR"),
    ico: "2708-fe0f",
    when: [[null, 1910, 1950]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_RECORD_BREAKING_PILOT"),
      story: [
        L("FAMILY_TREE_SAW_FIRST_AIRPLANE_AT_A", { FIRST: person.first, HIS: pro.his, YEAR: year }),
        L("FAMILY_TREE_BECAME_THE_FIRST_PERSON_TO", { HE: pro.He, ANY: any([L("FAMILY_TREE_ACROSS_THE_MOUNTAINS"), L("FAMILY_TREE_OVER_THE_OCEAN_AT_NIGHT"), L("FAMILY_TREE_FROM_COAST_TO_COAST"), L("FAMILY_TREE_ACROSS_THE_DESERT")]) }),
      ],
      feats: [
        L("FAMILY_TREE_SET_FLYING_RECORDS", { RINT: rint(2, 7) }),
        L("FAMILY_TREE_LOGGED_000_HOURS_IN_THE", { RINT: rint(4, 18) }),
        L("FAMILY_TREE_TAUGHT_HUNDREDS_OF_PILOTS_TO"),
      ],
      legacy: L("FAMILY_TREE_LEATHER_FLYING_CAP_IS_STILL", { HIS: pro.His }),
    }),
  },
  {
    t: L("FAMILY_TREE_CIRCUS_LEGEND"),
    ico: "1f3ad",
    when: [[null, 1850, 1945]],
    make: (person, pro, year) => {
      const act = any([
        L("FAMILY_TREE_TRAPEZE_ARTIST"),
        L("FAMILY_TREE_LION_TAMER"),
        L("FAMILY_TREE_TIGHTROPE_WALKER"),
        L("FAMILY_TREE_HUMAN_CANNONBALL"),
        L("FAMILY_TREE_KNIFE_THROWER"),
      ]);
      return {
        hl: L("FAMILY_TREE_WORLD_FAMOUS", { ACT: act }),
        story: [
          L("FAMILY_TREE_RAN_AWAY_FROM_HOME_TO", { FIRST: person.first, VALUE: year - person.born }),
          L("FAMILY_TREE_AS_THE_GREAT_BECAME_THE", { LAST: person.last, HE: pro.he, ACT: act, ANY: any(["a king", "a queen", L("FAMILY_TREE_TWO_PRESIDENTS"), L("FAMILY_TREE_AN_EMPEROR")]) }),
        ],
        feats: [
          L("FAMILY_TREE_PERFORMED_IN_COUNTRIES", { RINT: rint(20, 60) }),
          L("FAMILY_TREE_NEVER_ONCE_USED_A_SAFETY"),
          L("FAMILY_TREE_HAD_OWN_POSTER_IN_EVERY", { HIS: pro.his }),
        ],
        legacy: L("FAMILY_TREE_THE_OLD_CIRCUS_POSTERS_HANG"),
      };
    },
  },
  {
    t: L("FAMILY_TREE_HEROIC_DOCTOR"),
    ico: "1f489",
    when: [[null, 1850, 2005]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_STOPPED_A_DEADLY_OUTBREAK_IN", { CITY: person.city }),
      story: [
        L("FAMILY_TREE_WHEN_SWEPT_THROUGH_IN_WORKED", { ANY: any(["cholera", "typhoid", L("FAMILY_TREE_SCARLET_FEVER"), L("FAMILY_TREE_YELLOW_FEVER"), L("FAMILY_TREE_A_MYSTERY_FEVER")]), CITY: person.city, YEAR: year, FIRST: person.first, RINT: rint(18, 22) }),
        L("FAMILY_TREE_TRACED_THE_OUTBREAK_TO_AND", { HE: pro.He, ANY: any([L("FAMILY_TREE_A_POISONED_WELL"), L("FAMILY_TREE_A_CONTAMINATED_RIVER"), L("FAMILY_TREE_A_TAINTED_BATCH_OF_MILK")]) }),
      ],
      feats: [
        L("FAMILY_TREE_SAVED_THOUSANDS_OF_LIVES"),
        L("FAMILY_TREE_PUBLISHED_MEDICAL_PAPERS", { RINT: rint(10, 70) }),
        L("FAMILY_TREE_A_HOSPITAL_WING_BEARS_THE"),
      ],
      legacy: L("FAMILY_TREE_MEDICAL_STUDENTS_STILL_LEARN_ABOUT", { HIS: pro.his }),
    }),
  },
  {
    t: L("FAMILY_TREE_RAILROAD_TYCOON"),
    ico: "1f3a9",
    when: [[null, 1850, 1915]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_BUILT_A_RAILROAD_EMPIRE"),
      story: [
        L("FAMILY_TREE_STARTED_AS_A_TICKET_CLERK", { FIRST: person.first, YEAR: year, HIS: pro.his }),
        L("FAMILY_TREE_LAID_MILES_OF_TRACK_BECAME", { HE: pro.He, RINT: rint(300, 2400), FT_COUNTRY_NAME: ftCountryName(person.country) }),
      ],
      feats: [
        L("FAMILY_TREE_MILES_OF_TRACK", { RINT: rint(300, 2400) }),
        L("FAMILY_TREE_ONCE_WORTH", { USD: usd(rint(5, 90) * 1000000) }),
        L("FAMILY_TREE_A_TRAIN_STATION_IS_NAMED"),
      ],
      legacy: L("FAMILY_TREE_IF_YOU_EVER_HEAR_THE"),
    }),
  },
  {
    t: L("FERTILITY_AND_FAMOUS_PAINTER"),
    ico: "1f3a8",
    when: [[null, 1850, 1990]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_CELEBRATED_PAINTER"),
      story: [
        L("FAMILY_TREE_PAINTED_ON_SCRAPS_OF_WOOD", { FIRST: person.first, HE: pro.he, HIS: pro.His, YEAR: year }),
        L("FAMILY_TREE_ONE_OF_PAINTINGS_SOLD_AT", { HIS: pro.his, FT_BOOK: ftBook(), USD: usd(rint(2, 45) * 100000) }),
      ],
      feats: [
        FL_I18N.L("FAMILY_TREE_PAINTINGS", { RINT: rint(200, 900) }),
        L("FAMILY_TREE_SHOWN_IN_NATIONAL_GALLERIES"),
        L("FAMILY_TREE_PAINTED_A_PORTRAIT_OF", { ANY: any(["a president", "a queen", L("FAMILY_TREE_A_FAMOUS_POET")]) }),
      ],
      legacy: L("FAMILY_TREE_THERE_S_A_SMALL_PAINTING", { HIS: pro.his }),
    }),
  },
  {
    t: L("FAMILY_TREE_SEA_CAPTAIN"),
    ico: "2693",
    when: [[null, 1700, 1900]],
    make: (person, pro, year) => {
      const detail = `the ${any([FL_I18N.L("FAMILY_TREE_NORTHERN"), FL_I18N.L("AVATAR_AND_SILVER"), FL_I18N.L("MONEY_AND_MORNING"), FL_I18N.L("FAMILY_TREE_BRAVE"), FL_I18N.L("FAMILY_TREE_ENDLESS")])} ${any([FL_I18N.L("LIFE_AND_STAR"), FL_I18N.L("FAMILY_TREE_GULL"), FL_I18N.L("FAMILY_TREE_HORIZON"), FL_I18N.L("FAMILY_TREE_PROMISE"), FL_I18N.L("FAMILY_TREE_TIDE")])}`;
      return {
        hl: L("FAMILY_TREE_LEGENDARY_CAPTAIN_OF", { DETAIL: detail }),
        story: [
          L("FAMILY_TREE_WENT_TO_SEA_AS_A", { FIRST: person.first, VALUE: person.g === "f" ? L("FAMILY_TREE_GIRL_DISGUISED_AS_A_BOY") : "boy", DETAIL: detail, YEAR: year }),
          L("FAMILY_TREE_SAILED_ROUTE_AROUND_AND_BROUGHT", { HE: pro.He, FT_AN: ftAn(any(["record-breaking", "storm-wrecked", "famous", "treacherous"])), ANY: any([L("FAMILY_TREE_CAPE_HORN"), L("FAMILY_TREE_THE_CAPE_OF_GOOD_HOPE"), L("FAMILY_TREE_THE_ARCTIC_ICE"), L("FAMILY_TREE_THE_SPICE_ISLANDS")]) }),
        ],
        feats: [
          L("FAMILY_TREE_CROSSED_THE_OCEAN_TIMES", { RINT: rint(20, 90) }),
          L("FAMILY_TREE_NEVER_LOST_A_SINGLE_SAILOR"),
          L("FAMILY_TREE_A_HARBOR_LIGHT_IS_NAMED", { HIM: pro.him }),
        ],
        legacy: L("FAMILY_TREE_BRASS_SPYGLASS_STILL_SITS_ON", { HIS: pro.His }),
      };
    },
  },
  {
    t: L("FAMILY_TREE_FAMOUS_PHOTOGRAPHER"),
    ico: "1f4f7",
    when: [[null, 1850, 2005]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_TOOK_ONE_OF_THE_MOST"),
      story: [
        L("FAMILY_TREE_SAVED_FOR_YEARS_TO_BUY", { FIRST: person.first, HIS: pro.his, CITY: person.city }),
        L("FAMILY_TREE_IN_ONE_OF_PHOTOGRAPHS_RAN", { YEAR: year, HIS: pro.his }),
      ],
      feats: [
        L("FAMILY_TREE_A_PHOTOGRAPH_IN_A_NATIONAL"),
        L("FAMILY_TREE_000_NEGATIVES_IN_ARCHIVE", { RINT: rint(2, 9), HIS: pro.his }),
        L("FAMILY_TREE_EXHIBITIONS_ON_THREE_CONTINENTS"),
      ],
      legacy: L("FAMILY_TREE_A_BOX_OF_ORIGINAL_PRINTS"),
    }),
  },
  {
    t: L("FAMILY_TREE_BOXING_CHAMPION"),
    ico: "1f94a",
    when: [[null, 1880, 1995]],
    make: (person, pro, year) => ({
      hl: (person.g === "f" ? L("FAMILY_TREE_PIONEERING_WOMEN_S") : FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT")) + FL_I18N.L("FAMILY_TREE_BOXING_CHAMPION_2"),
      story: [
        L("FAMILY_TREE_LEARNED_TO_FIGHT_IN_THE", { FIRST: person.first, CITY: person.city, VALUE: year - person.born }),
        L("FAMILY_TREE_WON_THE_TITLE_IN_WITH", { HE: pro.He, YEAR: year, RINT: rint(3, 12) }),
      ],
      feats: [
        L("FAMILY_TREE_WINS_LOSSES", { RINT: rint(30, 70), RINT_2: rint(0, 6) }),
        FL_I18N.L("FAMILY_TREE_KNOCKOUTS", { RINT: rint(15, 50) }),
        L("FAMILY_TREE_INDUCTED_INTO_A_BOXING_HALL"),
      ],
      legacy: L("FAMILY_TREE_CHAMPIONSHIP_BELT_HANGS_IN_A", { HIS: pro.His }),
    }),
  },
  {
    t: L("RELATIONSHIPS_AND_ROCK_STAR"),
    ico: "1f3b8",
    when: [[null, 1955, 2005]],
    make: (person, pro, year) => {
      const band = FL_I18N.L("FAMILY_TREE_THE", { ANY: any([FL_I18N.L("HOUSING_CARS_ELECTRIC"), FL_I18N.L("AVATAR_AND_MIDNIGHT"), FL_I18N.L("FAMILY_TREE_VELVET"), FL_I18N.L("FERTILITY_AND_WILD"), FL_I18N.L("FERTILITY_AND_NEON")]), ANY_2: any([FL_I18N.L("MINING_AND_FOXES"), FL_I18N.L("FAMILY_TREE_RIDERS"), FL_I18N.L("FERTILITY_AND_ECHOES"), FL_I18N.L("FAMILY_TREE_SAINTS"), FL_I18N.L("FAMILY_TREE_COMETS")]) });
      return {
        hl: L("FAMILY_TREE_FRONTMAN_OF", { BAND: band }),
        story: [
          L("FAMILY_TREE_FORMED_IN_A_GARAGE_IN", { FIRST: person.first, BAND: band, YEAR: year, RINT: rint(2, 4) }),
          L("FAMILY_TREE_THEIR_SECOND_ALBUM_WENT_MULTI", { HE: pro.he }),
        ],
        feats: [
          L("FAMILY_TREE_MILLION_RECORDS_SOLD", { RINT: rint(5, 40) }),
          L("FAMILY_TREE_A_NUMBER_ONE_SINGLE"),
          L("FAMILY_TREE_PLAYED_TO_000_PEOPLE_IN", { RINT: rint(50, 250) }),
        ],
        legacy: L("FAMILY_TREE_SIGNED_GUITAR_IS_THE_FAMILY", { HIS: pro.His }),
      };
    },
  },
  {
    t: FL_I18N.L("JOBS_ASTRONAUT"),
    ico: "1f680",
    when: [[null, 1961, 2020]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_FLEW_TO_SPACE_IN", { YEAR: year }),
      story: [
        L("FAMILY_TREE_WAS_A_TEST_PILOT_AND", { FIRST: person.first }),
        L("FAMILY_TREE_IN_LAUNCHED_INTO_ORBIT_AND", { YEAR: year, HE: pro.he, RINT: rint(5, 180), FT_COUNTRY_NAME: ftCountryName(person.country), RINT_2: rint(250, 420) }),
      ],
      feats: [
        L("FAMILY_TREE_SPACE_MISSIONS", { RINT: rint(1, 4) }),
        FL_I18N.L("FAMILY_TREE_SPACEWALKS", { RINT: rint(1, 6) }),
        L("FAMILY_TREE_A_SCHOOL_IS_NAMED_AFTER", { HIM: pro.him }),
      ],
      legacy: L("FAMILY_TREE_THE_FAMILY_HAS_A_PATCH"),
    }),
  },
  {
    t: L("FAMILY_TREE_TECH_FOUNDER"),
    ico: "1f4bb",
    when: [[null, 1975, 2020]],
    make: (person, pro, year) => {
      const company = `${any([FL_I18N.L("ACCOUNT_MARKET_NOVA"), FL_I18N.L("FAMILY_TREE_BRIGHT"), FL_I18N.L("ACCOUNT_MARKET_PIXEL"), FL_I18N.L("FAMILY_TREE_QUANTUM"), FL_I18N.L("MONEY_AND_LOOP")])}${any(["ly", "soft", "labs", "works", "base"])}`;
      return {
        hl: L("FAMILY_TREE_FOUNDED_THE_TECH_COMPANY", { COMPANY: company }),
        story: [
          L("FAMILY_TREE_STARTED_IN_FROM_A_SPARE", { FIRST: person.first, COMPANY: company, YEAR: year }),
          L("FAMILY_TREE_WITHIN_TEN_YEARS_IT_HAD", { HE: pro.he }),
        ],
        feats: [
          L("FAMILY_TREE_VALUED_AT", { COMPANY: company, USD: usd(rint(2, 90) * 100000000) }),
          FL_I18N.L("FAMILY_TREE_000_EMPLOYEES", { RINT: rint(5, 60) }),
          L("FAMILY_TREE_GAVE_A_FAMOUS_KEYNOTE_SPEECH"),
        ],
        legacy: L("FAMILY_TREE_FIRST_PROTOTYPE_SITS_IN_A", { HIS: pro.His }),
      };
    },
  },
  {
    t: L("FAMILY_TREE_CIVIL_RIGHTS_LEADER"),
    ico: "270a",
    when: [[null, 1890, 1995]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_LED_A_MOVEMENT_FOR_EQUAL"),
      story: [
        L("FAMILY_TREE_ORGANIZED_FIRST_PROTEST_IN_IN", { FIRST: person.first, HIS: pro.his, CITY: person.city, YEAR: year }),
        L("FAMILY_TREE_WAS_ARRESTED_TIMES_GAVE_SPEECHES", { HE: pro.He, RINT: rint(2, 14) }),
      ],
      feats: [
        L("FAMILY_TREE_HELPED_PASS_A_LANDMARK_LAW"),
        L("FAMILY_TREE_LED_A_MARCH_OF_000", { RINT: rint(10, 250) }),
        L("FAMILY_TREE_RECEIVED_A_NATIONAL_HONOR"),
      ],
      legacy: L("FAMILY_TREE_A_MURAL_OF_COVERS_A", { HIM: pro.him, CITY: person.city }),
    }),
  },
  {
    t: L("FAMILY_TREE_WARTIME_CODEBREAKER"),
    ico: "1f575-fe0f",
    when: [[null, 1939, 1945]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_SECRET_CODEBREAKER_IN_WORLD_WAR"),
      story: [
        L("FAMILY_TREE_IN_WAS_QUIETLY_RECRUITED_TO", { YEAR: year, FIRST: person.first, HIS: pro.his }),
        L("FAMILY_TREE_HELPED_CRACK_ENEMY_MESSAGES_THAT", { HE: pro.He }),
      ],
      feats: [
        L("FAMILY_TREE_BROKE_AN_UNBREAKABLE_ENEMY_CODE"),
        L("FAMILY_TREE_SWORN_TO_SECRECY_FOR_DECADES"),
        L("FAMILY_TREE_HONOURED_ONCE_THE_FILES_WERE"),
      ],
      legacy: L("FAMILY_TREE_THE_FAMILY_ONLY_FOUND_OUT", { HIS: pro.his }),
    }),
  },
  {
    t: L("FAMILY_TREE_CHESS_GRANDMASTER"),
    ico: "265f-fe0f",
    when: [[null, 1850, 2015]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_CHESS_CHAMPION_OF_THE_COUNTRY"),
      story: [
        L("FAMILY_TREE_LEARNED_CHESS_FROM_A_NEIGHBOR", { FIRST: person.first, RINT: rint(5, 9), RINT_2: rint(10, 13) }),
        L("FAMILY_TREE_IN_WON_THE_NATIONAL_CHAMPIONSHIP", { YEAR: year, HE: pro.he, ANY: any([L("FAMILY_TREE_THE_WORLD_CHAMPION"), L("FAMILY_TREE_A_FAMOUS_EXHIBITION_MATCH"), L("FAMILY_TREE_TWENTY_OPPONENTS_BLINDFOLDED_AT_ONCE")]) }),
      ],
      feats: [L("FAMILY_TREE_NATIONAL_CHAMPION"), L("FAMILY_TREE_A_CHESS_OPENING_NAMED_AFTER", { HIM: pro.him }), L("FAMILY_TREE_WROTE_A_CLASSIC_CHESS_BOOK")],
      legacy: L("FAMILY_TREE_OLD_CHESS_SET_IS_STILL", { HIS: pro.His }),
    }),
  },
  {
    t: L("FAMILY_TREE_CELEBRITY_CHEF"),
    ico: "1f373",
    when: [[null, 1890, 2020]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_FAMOUS_CHEF_AND_RESTAURANT_OWNER"),
      story: [
        L("FAMILY_TREE_COOKED_FOR_THE_FAMILY_FROM", { FIRST: person.first, RINT: rint(8, 12), HIS: pro.his, CITY: person.city, YEAR: year }),
        L("FAMILY_TREE_SIGNATURE_DISH_BECAME_A_NATIONAL", { HIS: pro.His, HIS_2: pro.his }),
      ],
      feats: [
        FL_I18N.L("FAMILY_TREE_RESTAURANTS", { RINT: rint(2, 12) }),
        L("FAMILY_TREE_A_BEST_SELLING_COOKBOOK"),
        L("FAMILY_TREE_A_DISH_STILL_KNOWN_BY", { HIS: pro.his }),
      ],
      legacy: L("FAMILY_TREE_THE_SECRET_FAMILY_RECIPE_IS"),
    }),
  },
  {
    t: L("JOBS_FASHION_DESIGNER"),
    ico: "1f457",
    when: [[null, 1900, 2020]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_DESIGNER_WHOSE_STYLE_SWEPT_THE"),
      story: [
        L("FAMILY_TREE_STARTED_SEWING_CLOTHES_FOR_NEIGHBORS", { FIRST: person.first, YEAR: year }),
        L("FAMILY_TREE_DESIGNS_WERE_SOON_WORN_BY", { HIS: pro.His, HIS_2: pro.his }),
      ],
      feats: [
        L("FAMILY_TREE_DRESSED_FILM_STARS_AND_ROYALTY"),
        L("FAMILY_TREE_A_SIGNATURE_LOOK_NAMED_AFTER"),
        L("FAMILY_TREE_SHOWS_IN_FASHION_CAPITALS", { RINT: rint(3, 9) }),
      ],
      legacy: L("FAMILY_TREE_ONE_ORIGINAL_DRESS_FROM_FIRST", { HIS: pro.his }),
    }),
  },
  {
    t: L("FAMILY_TREE_VOTING_RIGHTS_CAMPAIGNER"),
    ico: "1f4e2",
    when: [[null, 1880, 1930]],
    make: (person, pro, year) => ({
      hl: L("FAMILY_TREE_CAMPAIGNED_FOR_WOMEN_S_RIGHT"),
      story: [
        L("FAMILY_TREE_IN_DEMANDING_VOTES_FOR_WOMEN", { FIRST: person.first, VALUE: person.g === "f" ? L("FAMILY_TREE_CHAINED_HERSELF_TO_RAILINGS") : L("FAMILY_TREE_MARCHED_ALONGSIDE_HIS_SISTERS"), YEAR: year }),
        L("FAMILY_TREE_GAVE_SPEECHES_IN_TOWN_SQUARES", { HE: pro.He, FT_COUNTRY_NAME: ftCountryName(person.country) }),
      ],
      feats: [
        L("FAMILY_TREE_ARRESTED_TIMES_FOR_PROTESTING", { RINT: rint(1, 9) }),
        L("FAMILY_TREE_SPOKE_TO_CROWDS_ACROSS_THE"),
        L("FAMILY_TREE_SAW_THE_VOTE_WON_IN"),
      ],
      legacy: L("FAMILY_TREE_PROTEST_SASH_IS_FRAMED_IN", { HIS: pro.His }),
    }),
  },
];
function ftFame(person) {
  const pron = ftPron(person);
  person.city ??= COUNTRIES[person.country] ? COUNTRIES[person.country][1] : L("FAMILY_TREE_THEIR_HOMETOWN");
  person.job ??= ftJob(person.born, 40);
  const endYear = person.born + Math.min(person.life || 99, 60);
  const options = [];
  for (const fame of FT_FAMES) {
    for (const span of fame.when) {
      const start = Math.max(span[1], person.born + 18);
      const end = Math.min(span[2], endYear - 1);
      if (start <= end) {
        options.push([fame, span, rint(start, end)]);
      }
    }
  }
  if (!options.length) {
    return null;
  }
  const [pickedFame, pickedSpan, pickedYear] = any(options);
  return {
    t: pickedFame.t,
    ico: pickedFame.ico,
    year: pickedYear,
    stars: rint(3, 5),
    ...pickedFame.make(person, pron, pickedYear, pickedSpan),
  };
}

// =================================================================================================
// 11. MILITARY SERVICE
// =================================================================================================
const FT_MEDALS = [
  [L("FAMILY_TREE_THE_VICTORIA_CROSS"), 1856],
  [L("FAMILY_TREE_THE_MEDAL_OF_HONOR"), 1862],
  [L("FAMILY_TREE_THE_MILITARY_CROSS"), 1914],
  [L("FAMILY_TREE_THE_CROIX_DE_GUERRE"), 1915],
  [L("FAMILY_TREE_THE_DISTINGUISHED_SERVICE_CROSS"), 1918],
  [L("FAMILY_TREE_THE_SILVER_STAR"), 1932],
  [L("FAMILY_TREE_THE_BRONZE_STAR"), 1944],
];
const ftMedal = (year) =>
  year < 1856
    ? any([L("FAMILY_TREE_A_CEREMONIAL_SWORD_FROM_THE"), L("FAMILY_TREE_A_GOLD_MEDAL_FOR_GALLANTRY")])
    : any(FT_MEDALS.filter((medal) => medal[1] <= year))[0];
function ftServe(person) {
  if (!person || person === state || person.cave || person.milRolled) {
    return person && person.mil;
  }
  person.milRolled = true;
  const male = (person.g || person.gender) === "m";
  const [startYear, endYear] = ftYears(person);
  if (endYear - startYear < 18) {
    return null;
  }
  const wars = FT_WARS.filter(
    ([, warStart, warEnd]) => startYear + 17 <= warEnd && startYear + 40 >= warStart && endYear > warStart,
  );
  const war = wars.length ? any(wars) : null;
  if (
    !chance(male ? (war ? (/World War/.test(war[0]) ? 0.65 : 0.4) : 0.12) : war && war[1] >= 1939 ? 0.06 : 0)
  ) {
    return null;
  }
  const enlistYear = war
    ? rint(
        Math.max(war[1], startYear + 17),
        Math.max(Math.max(war[1], startYear + 17), Math.min(war[2], startYear + 40, endYear - 1)),
      )
    : rint(startYear + 18, Math.max(startYear + 18, Math.min(startYear + 30, endYear - 1)));
  const mil = (person.mil = {
    war: war ? war[0] : null,
    y: enlistYear,
    years: war ? Math.max(1, Math.min(war[2], endYear) - enlistYear + 1) : rint(2, 6),
    scar: null,
    hero: null,
    branch: any(
      male
        ? enlistYear < 1900
          ? [FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_NAVY"), FL_I18N.L("JOBS_AND_CAVALRY")]
          : enlistYear < 1918
            ? [FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_NAVY"), FL_I18N.L("JOBS_MARINES")]
            : [FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_NAVY"), FL_I18N.L("JOBS_MARINES"), L("JOBS_AIR_FORCE")]
        : [L("FAMILY_TREE_ARMY_NURSE_CORPS"), FL_I18N.L("JOBS_NAVY")],
    ),
    rank: any(
      male
        ? [FL_I18N.L("JOBS_PRIVATE"), FL_I18N.L("JOBS_PRIVATE"), FL_I18N.L("JOBS_CORPORAL"), FL_I18N.L("JOBS_SERGEANT"), FL_I18N.L("JOBS_SERGEANT"), FL_I18N.L("JOBS_LIEUTENANT"), FL_I18N.L("JOBS_CAPTAIN")]
        : [FL_I18N.L("JOBS_NURSE"), FL_I18N.L("JOBS_NURSE"), FL_I18N.L("JOBS_LIEUTENANT")],
    ),
  });
  if (male && chance(war ? 0.35 : 0.08)) {
    mil.scar = ACCESSORIES.scar[rint(0, ACCESSORIES.scar.length - 1)].id;
  }
  if (war && chance(0.1) && ((mil.hero = ftMedal(enlistYear)), !person.famous && chance(0.3))) {
    const fame = FT_FAMES.find((item) => item.t === "War Hero");
    const city = person.city || (COUNTRIES[person.country || state.country] || [])[1] || L("FAMILY_TREE_THEIR_HOMETOWN");
    const hero = {
      first: person.first,
      last: person.last || SURNAME,
      born: startYear,
      g: male ? "m" : "f",
      city: city,
      medal: mil.hero,
    };
    person.famous = {
      t: fame.t,
      ico: fame.ico,
      year: enlistYear,
      stars: rint(3, 5),
      milHero: true,
      ...fame.make(hero, ftPron(hero), enlistYear, war),
    };
  }
  if (person.look && mil.scar) {
    person.look.milScar = mil.scar;
  }
  return mil;
}
function ftServeNow(person) {
  if (state.ftMilNow != null) {
    return;
  }
  const now = ftNow();
  const relatives = [...person.cousins, ...person.aus, ...person.sibs, person.dad, person.mom].filter(
    (rel) => {
      if (!rel || rel.dead || rel.mil) {
        return false;
      }
      const age = now - ftYears(rel)[0];
      return age >= 18 && age <= 55;
    },
  );
  if (!relatives.length) {
    return;
  }
  state.ftMilNow = false;
  if (!chance(0.3)) {
    return;
  }
  const weight = (rel) => ((rel.g || rel.gender) === "m" ? 5 : 1);
  let roll = Math.random() * relatives.reduce((sum, rel) => sum + weight(rel), 0);
  let server = relatives[0];
  for (const picked of relatives) {
    if ((roll -= weight(picked)) < 0) {
      server = picked;
      break;
    }
  }
  const bornYear = ftYears(server)[0];
  const servedYear = rint(bornYear + 18, Math.max(bornYear + 18, Math.min(now, bornYear + 26)));
  server.milRolled = true;
  state.ftMilNow = true;
  server.mil = {
    war: null,
    active: true,
    y: servedYear,
    years: now - servedYear + 1,
    scar: chance(0.05) ? ACCESSORIES.scar[rint(0, ACCESSORIES.scar.length - 1)].id : null,
    hero: null,
    branch: any([FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_ARMY"), FL_I18N.L("JOBS_NAVY"), FL_I18N.L("JOBS_MARINES"), L("JOBS_AIR_FORCE")]),
    rank:
      now - servedYear >= 8
        ? any([FL_I18N.L("JOBS_SERGEANT"), L("JOBS_STAFF_SERGEANT"), FL_I18N.L("JOBS_CAPTAIN")])
        : now - servedYear >= 3
          ? any([FL_I18N.L("JOBS_CORPORAL"), FL_I18N.L("JOBS_SERGEANT"), FL_I18N.L("JOBS_LIEUTENANT")])
          : FL_I18N.L("JOBS_PRIVATE"),
  };
  if (server.look) {
    server.look.milHat = true;
    if (server.mil.scar) {
      server.look.milScar = server.mil.scar;
    }
  }
}
function ftMilLine(person, pro) {
  const mil = person.src.mil;
  if (!mil) {
    return "";
  }
  const place = L("FAMILY_TREE_AS_IN_THE", { FT_AN: ftAn(mil.rank.toLowerCase()), BRANCH: mil.branch });
  if (mil.active) {
    return FL_I18N.L("FAMILY_TREE_IS_SERVING_RIGHT_NOW_ON", { HE: pro.He, PLACE: place, Y: mil.y, L: mil.scar ? L("FAMILY_TREE_AND_ALREADY_HAS_A_SCAR") : "" });
  } else {
    return `${" " + (mil.war ? L("FAMILY_TREE_SERVED_IN", { HE: pro.He, WAR: mil.war, PLACE: place }) : L("FAMILY_TREE_SERVED_YEARS_IN_PEACETIME", { HE: pro.He, YEARS: mil.years, PLACE: place }))}${mil.hero ? FL_I18N.L("FAMILY_TREE_AND_CAME_HOME_A_HERO", { HERO: mil.hero }) : ""}${mil.scar ? L("FAMILY_TREE_A_SCAR_CARRIED_FOR_THE", { VALUE: mil.hero ? ", with" : L("FAMILY_TREE_COMING_HOME_WITH"), HE: pro.he, HIS: pro.his }) : ""}.`;
  }
}

// =================================================================================================
// 12. PERSONAL DETAILS: PRONOUNS, JOBS AND CAUSES OF DEATH
// =================================================================================================
const ftPron = (person) =>
  person.g === "f"
    ? {
        he: "she",
        He: FL_I18N.L("LIFE_EVENTS_SHE"),
        his: "her",
        His: FL_I18N.L("WAR_AND_HER"),
        him: "her",
      }
    : {
        he: "he",
        He: "He",
        his: "his",
        His: FL_I18N.L("WAR_AND_HIS"),
        him: "him",
      };
const FT_JOBS = [
  [
    0,
    [
      FL_I18N.L("JOBS_BLACKSMITH"),
      FL_I18N.L("JOBS_FARMER"),
      FL_I18N.L("AVATAR_AND_COBBLER"),
      FL_I18N.L("AVATAR_AND_SEAMSTRESS"),
      L("AVATAR_AND_COAL_MINER"),
      FL_I18N.L("AVATAR_AND_SAILOR"),
      FL_I18N.L("AVATAR_AND_SCHOOLTEACHER"),
      FL_I18N.L("AVATAR_AND_SHOPKEEPER"),
      FL_I18N.L("JOBS_CARPENTER"),
      L("FAMILY_TREE_RAILROAD_WORKER"),
      FL_I18N.L("JOBS_MIDWIFE"),
      FL_I18N.L("JOBS_BAKER"),
      L("FAMILY_TREE_TELEGRAPH_OPERATOR"),
      FL_I18N.L("AVATAR_AND_LAMPLIGHTER"),
      L("AVATAR_AND_STABLE_HAND"),
    ],
  ],
  [
    1890,
    [
      L("JOBS_FACTORY_WORKER"),
      FL_I18N.L("AVATAR_AND_SEAMSTRESS"),
      FL_I18N.L("HOUSING_CARS_MECHANIC"),
      L("FAMILY_TREE_SWITCHBOARD_OPERATOR"),
      FL_I18N.L("JOBS_FARMER"),
      FL_I18N.L("AVATAR_AND_STEELWORKER"),
      FL_I18N.L("JOBS_NURSE"),
      FL_I18N.L("FAMILY_TREE_POSTMAN"),
      FL_I18N.L("AVATAR_AND_MILKMAN"),
      FL_I18N.L("AVATAR_AND_TYPIST"),
      L("AVATAR_AND_DOCK_WORKER"),
      FL_I18N.L("22B_NIGHTLIFE_BARBER"),
      L("FAMILY_TREE_BUS_CONDUCTOR"),
    ],
  ],
  [
    1935,
    [
      FL_I18N.L("JOBS_ACCOUNTANT"),
      FL_I18N.L("JOBS_NURSE"),
      FL_I18N.L("JOBS_ELECTRICIAN"),
      FL_I18N.L("JOBS_TEACHER"),
      L("AVATAR_AND_TRUCK_DRIVER"),
      FL_I18N.L("JOBS_SECRETARY"),
      FL_I18N.L("FAMILY_TREE_ENGINEER"),
      FL_I18N.L("FAMILY_TREE_SALESMAN"),
      L("HOUSING_CARS_POLICE_OFFICER"),
      FL_I18N.L("FAMILY_TREE_HOMEMAKER"),
      FL_I18N.L("HOUSING_CARS_MECHANIC"),
      FL_I18N.L("JOBS_PHARMACIST"),
      FL_I18N.L("JOBS_PLUMBER"),
    ],
  ],
  [
    1965,
    [
      L("CRIME_AND_SOFTWARE_ENGINEER"),
      L("JOBS_GRAPHIC_DESIGNER"),
      L("JOBS_REAL_ESTATE_AGENT"),
      FL_I18N.L("JOBS_TEACHER"),
      FL_I18N.L("JOBS_NURSE"),
      FL_I18N.L("JOBS_ACCOUNTANT"),
      FL_I18N.L("JOBS_CHEF"),
      L("HOUSING_CARS_MARKETING_MANAGER"),
      FL_I18N.L("FAMILY_TREE_PARAMEDIC"),
      FL_I18N.L("JOBS_LAWYER"),
      FL_I18N.L("JOBS_DENTIST"),
      FL_I18N.L("JOBS_ELECTRICIAN"),
      FL_I18N.L("JOBS_BARISTA"),
    ],
  ],
];
const ftJob = (born, age) =>
  age < 5
    ? FL_I18N.L("JOBS_NONE")
    : age < 18
      ? FL_I18N.L("RELATIONSHIPS_AND_STUDENT")
      : (age >= 67 ? FL_I18N.L("FAMILY_TREE_RETIRED") : "") + any(FT_JOBS.filter(([years]) => born + 20 >= years).pop()[1]);
const FT_OLD_CAUSES = [
  "tuberculosis",
  "cholera",
  L("FAMILY_TREE_THE_SPANISH_FLU"),
  "pneumonia",
  L("FAMILY_TREE_A_MINING_ACCIDENT"),
  L("FAMILY_TREE_SCARLET_FEVER"),
  L("22B_NIGHTLIFE_HEART_FAILURE"),
  "a stroke",
  L("FAMILY_TREE_A_FALL_FROM_A_HORSE"),
  "typhoid",
  "a fever",
  L("FAMILY_TREE_A_CARRIAGE_ACCIDENT"),
  "consumption",
];
const FT_TRAITS = [
  FL_I18N.L("LIFE_AND_STUBBORN"),
  "Kind-hearted",
  "Hot-tempered",
  FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"),
  FL_I18N.L("FAMILY_TREE_MISCHIEVOUS"),
  FL_I18N.L("FAMILY_TREE_DEVOUT"),
  FL_I18N.L("FAMILY_TREE_ADVENTUROUS"),
  FL_I18N.L("FAMILY_TREE_THRIFTY"),
  FL_I18N.L("FAMILY_TREE_CHARMING"),
  FL_I18N.L("CRIME_AND_QUIET"),
  "Hard-working",
  FL_I18N.L("FAMILY_TREE_WITTY"),
  FL_I18N.L("FAMILY_TREE_GRUMPY"),
  FL_I18N.L("CRIME_AND_LOYAL"),
  FL_I18N.L("FAMILY_TREE_SUPERSTITIOUS"),
  FL_I18N.L("FAMILY_TREE_ROMANTIC"),
  FL_I18N.L("FERTILITY_AND_PROUD"),
  FL_I18N.L("FAMILY_TREE_FUNNY"),
  FL_I18N.L("FAMILY_TREE_BRAVE"),
  FL_I18N.L("FAMILY_TREE_GOSSIPY"),
];
const FT_FACTS = [
  (person) => L("FAMILY_TREE_COULD_RECITE_THE_FAMILY_RECIPE"),
  (person) =>
    L("FAMILY_TREE_WON_FIRST_PRIZE_FOR_AT", { ANY: any([L("FAMILY_TREE_APPLE_PIE"), L("FAMILY_TREE_A_GIANT_PUMPKIN"), L("FAMILY_TREE_A_PRIZE_PIG"), "quilting"]) }),
  (person) => L("FAMILY_TREE_SPOKE_LANGUAGES", { RINT: rint(2, 5) }),
  (person) => L("FAMILY_TREE_KEPT_A_DIARY_EVERY_SINGLE", { RINT: rint(8, 50) }),
  (person) => L("FAMILY_TREE_NEVER_LEARNED_HOW_TO_SWIM"),
  (person) => L("FAMILY_TREE_HAD_A_DOG_NAMED", { ANY: any([FL_I18N.L("22B_NIGHTLIFE_REX"), FL_I18N.L("CRIME_AND_BISCUIT"), FL_I18N.L("SETUP_AND_DUKE"), FL_I18N.L("MARKET_HORSES_PEPPER"), FL_I18N.L("CRIME_AND_MAX"), FL_I18N.L("MARKET_HORSES_LADY")]) }),
  (person) => L("FAMILY_TREE_WAS_LEFT_HANDED"),
  (person) => L("FAMILY_TREE_SURVIVED_A_SHIPWRECK"),
  (person) => L("FAMILY_TREE_LOST_A_SMALL_FORTUNE_AT"),
  (person) => L("FAMILY_TREE_BUILT_THE_FAMILY_HOME_BY"),
  (person) => L("FAMILY_TREE_WAS_FAMOUS_FOR_A_BOOMING"),
  (person) => L("FAMILY_TREE_HID_MONEY_IN_THE_WALLS"),
  (person) => L("FAMILY_TREE_MET_THEIR_SPOUSE_AT_A"),
  (person) => L("FAMILY_TREE_WAS_A_CHAMPION_AT_CHECKERS"),
  (person) => L("FAMILY_TREE_ONCE_SHOOK_HANDS_WITH_A"),
  (person) => L("FAMILY_TREE_OWNED_CATS_OVER_THE_YEARS", { RINT: rint(9, 40) }),
  (person) => L("FAMILY_TREE_NEVER_ONCE_MISSED_CHURCH_ON"),
  (person) => L("FAMILY_TREE_SANG_IN_THE_TOWN_CHOIR"),
];
const MONTHS = [
  FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"),
  FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"),
  FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"),
  FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"),
  FL_I18N.L("SOCIAL_ACCOUNTS_MAY"),
  FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"),
  FL_I18N.L("SOCIAL_ACCOUNTS_JULY"),
  FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"),
  FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"),
  FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"),
  FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"),
  FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER"),
];
const FT_CAVE_FACTS = [
  L("FAMILY_TREE_LEFT_A_RED_OCHRE_HANDPRINT"),
  L("FAMILY_TREE_ONCE_SCARED_OFF_A_CAVE"),
  L("FAMILY_TREE_COULD_START_A_FIRE_WITH"),
  L("FAMILY_TREE_KNEW_WHICH_MUSHROOMS_WERE_SAFE"),
  L("FAMILY_TREE_CARVED_A_TINY_MAMMOTH_OUT"),
  L("FAMILY_TREE_SURVIVED_THE_COLDEST_WINTER_ANYONE"),
  L("FAMILY_TREE_WORE_A_NECKLACE_OF_CAVE"),
  L("FAMILY_TREE_COULD_TRACK_A_REINDEER_HERD"),
  L("FAMILY_TREE_PLAYED_A_FLUTE_MADE_FROM"),
  L("FAMILY_TREE_HELPED_PAINT_THE_HORSES_ON"),
];

// =================================================================================================
// 13. FAMILY INFO CARD AND FACTS
// =================================================================================================
function ftInfo(person) {
  const src = person.src;
  const bornEarly = person.born < 1945;
  if (src.ftInfo) {
    return src.ftInfo;
  }
  const traits = [];
  while (traits.length < 3) {
    const trait = any(FT_TRAITS);
    if (!traits.includes(trait)) {
      traits.push(trait);
    }
  }
  if (src.cave) {
    return (src.ftInfo = {
      city: L("FAMILY_TREE_A_LIMESTONE_CAVE_IN", { WHERE: src.where }),
      traits: traits,
      cause: src.cause,
      kids: src.kidsCount || 0,
      fact:
        person.age < 3
          ? any([
              L("FAMILY_TREE_WAS_CARRIED_EVERYWHERE_IN_A"),
              L("FAMILY_TREE_HAD_A_TINY_SHELL_BEAD"),
              L("FAMILY_TREE_WAS_NAMED_AFTER_THE_RIVER"),
              L("FAMILY_TREE_WAS_SUNG_TO_SLEEP_BY"),
            ])
          : person.age < 14
            ? any([
                L("FAMILY_TREE_COLLECTED_SHINY_RIVER_STONES"),
                L("FAMILY_TREE_LOVED_WATCHING_THE_ELDERS_PAINT"),
                L("FAMILY_TREE_HAD_A_PET_WOLF_PUP"),
                L("FAMILY_TREE_LEARNED_TO_THROW_A_SPEAR"),
                L("FAMILY_TREE_WAS_THE_FASTEST_RUNNER_OF"),
              ])
            : any(FT_CAVE_FACTS),
      height:
        person.age < 14
          ? `${rint(52 + person.age * 7, 60 + person.age * 7)} cm`
          : `${person.g === "f" ? rint(148, 166) : rint(158, 180)} cm`,
      job:
        person.age < 5
          ? FL_I18N.L("JOBS_NONE")
          : person.age < 14
            ? L("FAMILY_TREE_BERRY_GATHERER_CHILD")
            : person.age >= 40
              ? L("FAMILY_TREE_CLAN_ELDER_STORYTELLER")
              : any([
                  L("FAMILY_TREE_MAMMOTH_HUNTER"),
                  L("FAMILY_TREE_SPEAR_MAKER"),
                  L("FAMILY_TREE_FLINT_KNAPPER"),
                  FL_I18N.L("FAMILY_TREE_TRACKER"),
                  L("FAMILY_TREE_FIRE_KEEPER"),
                  FL_I18N.L("HEALTH_AND_FISHER"),
                  L("FAMILY_TREE_CAVE_PAINTER"),
                  FL_I18N.L("FAMILY_TREE_SHAMAN"),
                  FL_I18N.L("FAMILY_TREE_GATHERER"),
                  L("FAMILY_TREE_HERBAL_HEALER"),
                  L("FAMILY_TREE_HIDE_SCRAPER"),
                ]),
    });
  }
  const place = src.city || (COUNTRIES[person.country] || [, L("FAMILY_TREE_A_SMALL_TOWN")])[1];
  src.ftInfo = {
    month: any(MONTHS),
    day: rint(1, 28),
    city:
      src.city || chance(0.55)
        ? place
        : `a ${any([L("FAMILY_TREE_SMALL_VILLAGE"), L("FAMILY_TREE_FARM_TOWN"), L("FAMILY_TREE_FISHING_TOWN"), L("FAMILY_TREE_MINING_TOWN"), L("FAMILY_TREE_RIVER_TOWN")])} outside ${place}`,
    job: person.you
      ? state.job
        ? state.job.t
        : ftJob(person.born, person.age)
      : src.job || ftJob(person.born, person.age),
    traits: traits,
    height: `${person.g === "f" ? rint(150, 175) : rint(162, 192)} cm`,
    kids: person.kids ?? (person.age < 20 ? 0 : rint(person.anc ? 1 : 0, bornEarly ? 9 : 4)),
    cause:
      person.age >= 75 && chance(0.6)
        ? L("22B_NIGHTLIFE_OLD_AGE")
        : person.died < 1950
          ? any(FT_OLD_CAUSES)
          : any(DEATH_CAUSES),
    fact: any(FT_FACTS)(person),
  };
  if (src.pack) {
    Object.assign(src.ftInfo, {
      cause: src.pack[13],
      fact: L("FAMILY_TREE_THE_FAMILY_STILL_KEEPS_THAT", { PACK: src.pack[12], VALUE: person.g === "f" ? "her" : "him" }),
    });
  }
  if (src.past) {
    const past = src.past;
    Object.assign(src.ftInfo, {
      city: past.city || src.ftInfo.city,
      job: past.job || src.ftInfo.job,
      kids: past.kids ?? src.ftInfo.kids,
      ...(past.cause
        ? {
            cause: past.cause,
          }
        : {}),
    });
  }
  return src.ftInfo;
}

// =================================================================================================
// 14. CONDITIONS AND BIRTH TRAITS
// =================================================================================================
const FT_ANY = -60000;
const ftC = (id, grp, name, col, hue, base, onset, from, spr, old, treat, desc, life, rest = {}) => ({
  id: id,
  grp: grp,
  name: name,
  col: col,
  h: hue,
  pass: Math.min(0.85, (hue / 100) * 0.95),
  base: base,
  onset: onset,
  from: from,
  spr: spr,
  old: old,
  treat: treat,
  desc: desc,
  life: life,
  ...rest,
});
const FT_CONDS = [
  ftC(
    "depression",
    "mind",
    FL_I18N.L("HEALTH_AND_DEPRESSION"),
    "#7f8c9b",
    35,
    0.09,
    13,
    -60000,
    "darkface",
    "melancholia",
    ["therapy", "antidepressants", "exercise", "selfcare"],
    L("FAMILY_TREE_LONG_STRETCHES_OF_LOW_MOOD"),
    [
      L("FAMILY_TREE_WENT_THROUGH_LONG_GREY_WINTERS"),
      L("FAMILY_TREE_FOUND_THAT_LONG_WALKS_AND"),
      L("FAMILY_TREE_KEPT_IT_HIDDEN_FROM_ALMOST"),
      L("FAMILY_TREE_HAD_GOOD_YEARS_AND_BAD"),
    ],
  ),
  ftC(
    "dysthymia",
    "mind",
    L("FAMILY_TREE_PERSISTENT_LOW_MOOD"),
    "#c9a227",
    32,
    0.05,
    15,
    -60000,
    "sad",
    L("FAMILY_TREE_A_GLOOMY_TEMPERAMENT"),
    ["therapy", "journal"],
    L("FAMILY_TREE_A_MILDER_LOW_MOOD_THAT"),
    [
      L("FAMILY_TREE_ALWAYS_SEEMED_A_LITTLE_SAD"),
      L("FAMILY_TREE_WAS_KNOWN_FOR_A_DRY"),
      L("FAMILY_TREE_SAID_THEY_HAD_NEVER_BEEN"),
    ],
  ),
  ftC(
    "sad",
    "mind",
    L("FAMILY_TREE_SEASONAL_DEPRESSION"),
    "#4f7fc4",
    29,
    0.05,
    15,
    -60000,
    "rain",
    L("FAMILY_TREE_THE_WINTER_BLUES"),
    ["sunlight", "therapy"],
    L("FAMILY_TREE_DEPRESSION_THAT_COMES_BACK_EVERY"),
    [
      L("FAMILY_TREE_DREADED_THE_FIRST_FROST_EVERY"),
      L("FAMILY_TREE_CAME_ALIVE_EVERY_SPRING_AND"),
      L("FAMILY_TREE_SPENT_WINTERS_CLOSE_TO_THE"),
    ],
  ),
  ftC(
    "bipolar",
    "mind",
    L("FAMILY_TREE_BIPOLAR_DISORDER"),
    "#e53935",
    70,
    0.03,
    18,
    -60000,
    "angry",
    L("FAMILY_TREE_MANIC_DEPRESSION"),
    ["psychiatrist", "meds", "sleep"],
    L("FAMILY_TREE_SWINGS_BETWEEN_MANIC_HIGHS_HUGE"),
    [
      L("FAMILY_TREE_ONCE_GAVE_AWAY_A_WHOLE"),
      L("FAMILY_TREE_HAD_BURSTS_OF_BRILLIANT_SLEEPLESS"),
      L("FAMILY_TREE_WAS_THE_LIFE_OF_EVERY"),
      L("FAMILY_TREE_LEARNED_TO_SPOT_THE_WARNING"),
    ],
  ),
  ftC(
    "cyclothymia",
    "mind",
    L("FAMILY_TREE_MOOD_SWINGS"),
    "#8e6cd8",
    50,
    0.04,
    15,
    -60000,
    "halfface",
    L("FAMILY_TREE_A_CHANGEABLE_TEMPER"),
    ["therapy", "meditation"],
    L("FAMILY_TREE_MILDER_UPS_AND_DOWNS_THAT"),
    [
      L("FAMILY_TREE_WAS_SUNSHINE_ONE_WEEK_AND"),
      L("FAMILY_TREE_KEPT_THE_FAMILY_GUESSING_WHICH"),
      L("FAMILY_TREE_WAS_WONDERFUL_COMPANY_ON_GOOD"),
    ],
  ),
  ftC(
    "anxiety",
    "mind",
    FL_I18N.L("HEALTH_AND_ANXIETY"),
    "#ffb300",
    30,
    0.09,
    8,
    -60000,
    "worried",
    L("FAMILY_TREE_A_CASE_OF_NERVES"),
    ["therapy", "meditation", "pills"],
    L("FAMILY_TREE_CONSTANT_WORRY_A_RACING_HEART"),
    [
      L("FAMILY_TREE_WAS_ALWAYS_FIRST_TO_SPOT"),
      L("FAMILY_TREE_WORRIED_ABOUT_EVERYONE_IN_THE"),
      L("FAMILY_TREE_WAS_CALM_ON_THE_OUTSIDE"),
    ],
  ),
  ftC(
    "panic",
    "mind",
    L("FAMILY_TREE_PANIC_DISORDER"),
    "#ff7043",
    43,
    0.04,
    15,
    -60000,
    "panic",
    L("FAMILY_TREE_FITS_OF_TERROR"),
    ["therapy", "yoga"],
    L("FAMILY_TREE_SUDDEN_ATTACKS_OF_OVERWHELMING_FEAR"),
    [
      L("FAMILY_TREE_HAD_PANIC_ATTACKS_BEFORE_BIG"),
      L("FAMILY_TREE_ONCE_FLED_A_CROWDED_MARKET"),
      L("FAMILY_TREE_LEARNED_TO_BREATHE_THROUGH_THE"),
    ],
  ),
  ftC(
    "social",
    "mind",
    L("FAMILY_TREE_SOCIAL_ANXIETY"),
    "#f2c14e",
    40,
    0.05,
    11,
    -60000,
    "disappointed",
    L("FAMILY_TREE_PAINFUL_SHYNESS"),
    ["therapy", "journal"],
    L("FAMILY_TREE_INTENSE_FEAR_OF_BEING_JUDGED"),
    [
      L("FAMILY_TREE_HID_AT_THE_BACK_OF"),
      L("FAMILY_TREE_REHEARSED_EVERY_CONVERSATION_IN_THEIR"),
      L("FAMILY_TREE_HAD_A_FEW_VERY_CLOSE"),
    ],
  ),
  ftC(
    "bpd",
    "mind",
    L("FAMILY_TREE_BORDERLINE_PERSONALITY"),
    "#3fa7e0",
    46,
    0.02,
    16,
    -60000,
    "crying",
    L("FAMILY_TREE_A_STORMY_NATURE"),
    ["therapy", "psychiatrist"],
    L("FAMILY_TREE_VERY_INTENSE_FAST_CHANGING_EMOTIONS"),
    [
      L("FAMILY_TREE_LOVED_FIERCELY_AND_FOUGHT_JUST"),
      L("FAMILY_TREE_FELT_EVERYTHING_TEN_TIMES_HARDER"),
      L("FAMILY_TREE_FOUND_REAL_CALM_LATER_IN"),
    ],
  ),
  ftC(
    "anger",
    "mind",
    L("FAMILY_TREE_ANGER_ISSUES"),
    "#ff5722",
    44,
    0.04,
    12,
    -60000,
    "firehead",
    L("FAMILY_TREE_A_HOT_TEMPER"),
    ["therapy", "exercise"],
    L("FAMILY_TREE_EXPLOSIVE_OUTBURSTS_OF_RAGE_THAT"),
    [
      L("FAMILY_TREE_WAS_FAMOUS_FOR_A_TEMPER"),
      L("FAMILY_TREE_ONCE_PUNCHED_A_HOLE_IN"),
      L("FAMILY_TREE_WORKED_THE_ANGER_OFF_BY"),
    ],
  ),
  ftC(
    "adhd",
    "mind",
    FL_I18N.L("HEALTH_AND_ADHD"),
    "#2ecc71",
    75,
    0.06,
    5,
    -60000,
    "storm",
    "restlessness",
    ["pills", "exercise"],
    L("FAMILY_TREE_TROUBLE_FOCUSING_AND_SITTING_STILL"),
    [
      L("FAMILY_TREE_STARTED_A_HUNDRED_PROJECTS_AND"),
      L("FAMILY_TREE_COULD_NEVER_SIT_STILL_FOR"),
      L("FAMILY_TREE_COULD_FOCUS_ON_ONE_THING"),
    ],
  ),
  ftC(
    "ocd",
    "mind",
    "OCD",
    "#e2453c",
    45,
    0.03,
    10,
    -60000,
    "cycle",
    "scrupulosity",
    ["therapy", "antidepressants"],
    L("FAMILY_TREE_UNWANTED_INTRUSIVE_THOUGHTS_AND_REPEATED"),
    [
      L("FAMILY_TREE_CHECKED_THE_SAME_THINGS_OVER"),
      L("FAMILY_TREE_KEPT_EVERYTHING_THEY_OWNED_IN"),
      L("FAMILY_TREE_COUNTED_STEPS_EVERYWHERE_THEY_WALKED"),
    ],
  ),
  ftC(
    "schizophrenia",
    "mind",
    FL_I18N.L("FAMILY_TREE_SCHIZOPHRENIA"),
    "#9e9e9e",
    79,
    0.012,
    18,
    -60000,
    "swirl",
    L("FAMILY_TREE_DEMENTIA_PRAECOX"),
    ["hospital", "meds", "psychcare"],
    L("FAMILY_TREE_CAN_CAUSE_HALLUCINATIONS_HEARING_VOICES"),
    [
      L("FAMILY_TREE_HEARD_VOICES_THAT_NOBODY_ELSE"),
      L("FAMILY_TREE_WAS_MISUNDERSTOOD_BY_THE_PEOPLE"),
      L("FAMILY_TREE_HAD_LONG_STRETCHES_OF_BEING"),
    ],
  ),
  ftC(
    "dissociation",
    "mind",
    FL_I18N.L("FAMILY_TREE_DISSOCIATION"),
    "#c49a6c",
    48,
    0.03,
    14,
    -60000,
    "blankhead",
    L("FAMILY_TREE_SPELLS_OF_ABSENCE"),
    ["therapy", "yoga"],
    L("FAMILY_TREE_FEELING_DETACHED_FROM_YOURSELF_OR"),
    [
      L("FAMILY_TREE_WOULD_GO_BLANK_AND_STARE"),
      L("FAMILY_TREE_LOST_WHOLE_AFTERNOONS_WITH_NO"),
      L("FAMILY_TREE_SAID_LIFE_SOMETIMES_FELT_LIKE"),
    ],
  ),
  ftC(
    "insomnia",
    "mind",
    FL_I18N.L("HEALTH_AND_INSOMNIA"),
    "#78909c",
    38,
    0.08,
    14,
    -60000,
    "sleepy",
    "sleeplessness",
    ["sleep", "meditation", "rest"],
    L("FAMILY_TREE_TROUBLE_FALLING_OR_STAYING_ASLEEP"),
    [
      L("FAMILY_TREE_LAY_AWAKE_MOST_NIGHTS_WATCHING"),
      L("FAMILY_TREE_WAS_ALWAYS_THE_ONE_KEEPING"),
      L("FAMILY_TREE_GOT_BY_ON_THREE_OR"),
    ],
    {
      gray: 1,
    },
  ),
  ftC(
    "migraine",
    "mind",
    FL_I18N.L("HEALTH_AND_MIGRAINES"),
    "#7cb342",
    42,
    0.07,
    12,
    -60000,
    "sick",
    L("FAMILY_TREE_SICK_HEADACHES"),
    ["meds", "rest"],
    L("FAMILY_TREE_CRUSHING_HEADACHES_WITH_NAUSEA_DIZZINESS"),
    [
      L("FAMILY_TREE_SPENT_WHOLE_DAYS_LYING_IN"),
      L("FAMILY_TREE_COULD_FEEL_A_STORM_COMING"),
      L("FAMILY_TREE_KEPT_A_COLD_CLOTH_BY"),
    ],
  ),
  ftC(
    "ptsd",
    "mind",
    FL_I18N.L("HEALTH_AND_PTSD"),
    "#e53950",
    35,
    0.04,
    10,
    -60000,
    "heartbreak",
    L("FAMILY_TREE_SHELL_SHOCK"),
    ["therapy", "journal"],
    L("FAMILY_TREE_FLASHBACKS_NIGHTMARES_AND_BEING_CONSTANTLY"),
    [
      L("FAMILY_TREE_NEVER_SPOKE_ABOUT_WHAT_THEY"),
      L("FAMILY_TREE_JUMPED_AT_EVERY_SUDDEN_NOISE"),
      L("FAMILY_TREE_HAD_NIGHTMARES_FOR_DECADES_AFTER"),
    ],
  ),
  ftC(
    "eating",
    "mind",
    L("FAMILY_TREE_EATING_DISORDER"),
    "#9e9e9e",
    56,
    0.02,
    13,
    1700,
    "plate",
    L("FAMILY_TREE_A_WASTING_ILLNESS"),
    ["therapy", "meals"],
    L("FAMILY_TREE_AN_UNHEALTHY_RELATIONSHIP_WITH_FOOD"),
    [
      L("FAMILY_TREE_HID_HOW_LITTLE_THEY_WERE"),
      L("FAMILY_TREE_SPENT_YEARS_RECOVERING_WITH_THE"),
    ],
  ),
  ftC(
    "paranoidpd",
    "mind",
    L("FAMILY_TREE_PARANOID_PERSONALITY_DISORDER"),
    "#e0a526",
    28,
    0.03,
    18,
    1921,
    null,
    L("FAMILY_TREE_A_SUSPICIOUS_NATURE"),
    ["therapy", "psychiatrist"],
    L("FAMILY_TREE_DEEP_CONSTANT_DISTRUST_AND_SUSPICION"),
    [
      L("FAMILY_TREE_WAS_SURE_THE_NEIGHBORS_WERE"),
      L("FAMILY_TREE_TRUSTED_ALMOST_NOBODY_OUTSIDE_THE"),
      L("FAMILY_TREE_KEPT_EVERY_LETTER_AND_RECEIPT"),
    ],
    {
      img: "ft/pd-paranoid.png",
    },
  ),
  ftC(
    "schizoidpd",
    "mind",
    L("FAMILY_TREE_SCHIZOID_PERSONALITY_DISORDER"),
    "#b0a080",
    29,
    0.03,
    18,
    1908,
    null,
    L("FAMILY_TREE_A_SOLITARY_NATURE"),
    ["therapy"],
    L("FAMILY_TREE_DETACHED_FROM_RELATIONSHIPS_AND_HAPPIEST"),
    [
      L("FAMILY_TREE_LIVED_ALONE_AND_LIKED_IT"),
      L("FAMILY_TREE_WAS_POLITE_BUT_DISTANT_WITH"),
      L("FAMILY_TREE_SPENT_DECADES_ON_QUIET_HOBBIES"),
    ],
    {
      img: "ft/pd-schizoid.png",
    },
  ),
  ftC(
    "schizotypalpd",
    "mind",
    L("FAMILY_TREE_SCHIZOTYPAL_PERSONALITY_DISORDER"),
    "#9c6ade",
    61,
    0.03,
    18,
    1980,
    null,
    L("FAMILY_TREE_AN_ODD_MANNER"),
    ["therapy", "psychiatrist"],
    L("FAMILY_TREE_ODD_BELIEFS_AND_MAGICAL_THINKING"),
    [
      L("FAMILY_TREE_BELIEVED_THEY_COULD_READ_OMENS"),
      L("FAMILY_TREE_DRESSED_AND_SPOKE_IN_THEIR"),
      L("FAMILY_TREE_HAD_A_FEW_CLOSE_RELATIVES"),
    ],
    {
      img: "ft/pd-schizotypal.png",
    },
  ),
  ftC(
    "antisocialpd",
    "mind",
    L("FAMILY_TREE_ANTISOCIAL_PERSONALITY_DISORDER"),
    "#8d8f93",
    50,
    0.03,
    18,
    1941,
    null,
    L("FAMILY_TREE_A_CALLOUS_STREAK"),
    ["therapy", "psychiatrist"],
    L("FAMILY_TREE_DISREGARD_FOR_OTHER_PEOPLE_S"),
    [
      L("FAMILY_TREE_WAS_IN_AND_OUT_OF"),
      L("FAMILY_TREE_CHARMED_PEOPLE_AND_THEN_USED"),
      L("FAMILY_TREE_NEVER_SEEMED_SORRY_FOR_ANYTHING"),
    ],
    {
      img: "ft/pd-antisocial.png",
    },
  ),
  ftC(
    "histrionicpd",
    "mind",
    L("FAMILY_TREE_HISTRIONIC_PERSONALITY_DISORDER"),
    "#ef5f8f",
    63,
    0.018,
    18,
    1968,
    null,
    L("FAMILY_TREE_A_DRAMATIC_TEMPERAMENT"),
    ["therapy"],
    L("FAMILY_TREE_ALWAYS_NEEDING_TO_BE_THE"),
    [
      L("FAMILY_TREE_TURNED_EVERY_FAMILY_DINNER_INTO"),
      L("FAMILY_TREE_CRIED_LAUGHED_AND_RAGED_ALL"),
      L("FAMILY_TREE_WAS_IMPOSSIBLE_TO_IGNORE"),
    ],
    {
      img: "ft/pd-histrionic.png",
    },
  ),
  ftC(
    "narcissisticpd",
    "mind",
    L("FAMILY_TREE_NARCISSISTIC_PERSONALITY_DISORDER"),
    "#f2b705",
    77,
    0.03,
    18,
    1968,
    null,
    L("FAMILY_TREE_GREAT_VANITY"),
    ["therapy"],
    L("FAMILY_TREE_A_GRAND_SENSE_OF_SELF"),
    [
      L("FAMILY_TREE_TALKED_ABOUT_THEIR_OWN_ACHIEVEMENTS"),
      L("FAMILY_TREE_COULD_NOT_STAND_BEING_CRITICIZED"),
      L("FAMILY_TREE_EXPECTED_EVERYONE_TO_TREAT_THEM"),
    ],
    {
      img: "ft/pd-narcissistic.png",
    },
  ),
  ftC(
    "avoidantpd",
    "mind",
    L("FAMILY_TREE_AVOIDANT_PERSONALITY_DISORDER"),
    "#4f8fd6",
    28,
    0.025,
    18,
    1969,
    null,
    L("FAMILY_TREE_CRIPPLING_SHYNESS"),
    ["therapy", "journal"],
    L("FAMILY_TREE_EXTREME_SHYNESS_AND_FEAR_OF"),
    [
      L("FAMILY_TREE_TURNED_DOWN_EVERY_INVITATION_THEN"),
      L("FAMILY_TREE_STAYED_IN_THE_SAME_SAFE"),
      L("FAMILY_TREE_WAS_TERRIFIED_OF_BEING_LAUGHED"),
    ],
    {
      img: "ft/pd-avoidant.png",
    },
  ),
  ftC(
    "dependentpd",
    "mind",
    L("FAMILY_TREE_DEPENDENT_PERSONALITY_DISORDER"),
    "#d99a5b",
    57,
    0.01,
    18,
    1952,
    null,
    L("FAMILY_TREE_A_CLINGING_NATURE"),
    ["therapy"],
    L("FAMILY_TREE_A_STRONG_NEED_TO_BE"),
    [
      L("FAMILY_TREE_NEVER_MADE_A_BIG_DECISION"),
      L("FAMILY_TREE_MOVED_FROM_THEIR_PARENTS_HOME"),
      L("FAMILY_TREE_FELL_APART_WHENEVER_THEY_WERE"),
    ],
    {
      img: "ft/pd-dependent.png",
    },
  ),
  ftC(
    "addiction",
    "add",
    L("FAMILY_TREE_ALCOHOL_ADDICTION"),
    "#d9853b",
    55,
    0.07,
    16,
    -8000,
    "beer",
    L("FAMILY_TREE_A_WEAKNESS_FOR_DRINK"),
    ["therapy", "relapse", "recovery"],
    L("FAMILY_TREE_A_TENDENCY_TOWARD_DEPENDING_ON"),
    [
      L("FAMILY_TREE_STRUGGLED_WITH_DRINKING_FOR_YEARS"),
      L("FAMILY_TREE_GOT_SOBER_AND_STAYED_THAT"),
      L("FAMILY_TREE_LOST_A_JOB_AND_NEARLY"),
      L("FAMILY_TREE_NEVER_TOUCHED_A_DROP_AFTER"),
    ],
    {
      form: (year, roll) => {
        const options =
          year < 1650
            ? [
                ["ale", "beer"],
                ["wine", "bottle"],
              ]
            : year < 1800
              ? [
                  ["rum", "rum"],
                  ["gin", "bottle"],
                  ["wine", "bottle"],
                ]
              : year < 1920
                ? [
                    ["whiskey", "whiskey"],
                    ["wine", "wine"],
                  ]
                : year < 1990
                  ? [
                      ["beer", "beer"],
                      ["vodka", "vodka"],
                      ["whiskey", "whiskey"],
                    ]
                  : [
                      ["beer", "beer"],
                      ["wine", "wine"],
                      ["champagne", "champagne"],
                      ["vodka", "vodka"],
                    ];
        return options[Math.floor(roll * options.length)];
      },
    },
  ),
  ftC(
    "nicotine",
    "add",
    L("FAMILY_TREE_SMOKING_ADDICTION"),
    "#a1887f",
    50,
    0.08,
    14,
    1600,
    "cigarette",
    L("FAMILY_TREE_A_TOBACCO_HABIT"),
    ["relapse", "recovery"],
    L("FAMILY_TREE_GETTING_HOOKED_ON_TOBACCO_AND"),
    [
      L("FAMILY_TREE_SMOKED_FROM_THEIR_TEENS_UNTIL"),
      L("FAMILY_TREE_QUIT_COLD_TURKEY_AFTER_MANY"),
      L("FAMILY_TREE_WAS_NEVER_SEEN_WITHOUT_ONE"),
    ],
    {
      form: (year) =>
        year < 1720
          ? [L("FAMILY_TREE_PIPE_TOBACCO"), "pipe"]
          : year < 1830
            ? [L("FAMILY_TREE_SNUFF_AND_PIPE_TOBACCO"), "pipe"]
            : year < 1900
              ? [L("FAMILY_TREE_CHEWING_TOBACCO_AND_CIGARS"), "cigar"]
              : ["cigarettes", "cigarette"],
    },
  ),
  ftC(
    "vaping",
    "add",
    L("FAMILY_TREE_VAPING_ADDICTION"),
    "#607d8b",
    50,
    0.07,
    13,
    2007,
    "vape",
    "vaping",
    ["relapse", "recovery"],
    L("FAMILY_TREE_HOOKED_ON_NICOTINE_VAPES_HITTING"),
    [
      L("FAMILY_TREE_WAS_NEVER_WITHOUT_A_VAPE"),
      L("FAMILY_TREE_HID_VAPES_ALL_OVER_THE"),
      L("FAMILY_TREE_QUIT_AFTER_IT_WRECKED_THEIR"),
    ],
  ),
  ftC(
    "cannabis",
    "add",
    L("FAMILY_TREE_WEED_ADDICTION"),
    "#43a047",
    55,
    0.05,
    15,
    -3000,
    "leaf",
    L("FAMILY_TREE_A_HASHISH_HABIT"),
    ["therapy", "recovery"],
    L("FAMILY_TREE_BECOMING_DEPENDENT_ON_WEED_USING"),
    [
      L("FAMILY_TREE_LOST_A_FEW_YEARS_TO"),
      L("FAMILY_TREE_QUIT_WHEN_THEIR_FIRST_CHILD"),
      L("FAMILY_TREE_SMOKED_EVERY_SINGLE_DAY_FOR"),
    ],
    {
      form: (year) => (year < 1900 ? ["hashish", "leaf"] : ["weed", "joint"]),
    },
  ),
  ftC(
    "cocaine",
    "add",
    L("FAMILY_TREE_COCAINE_ADDICTION"),
    "#b0bec5",
    60,
    0.015,
    17,
    1860,
    "cocaine",
    L("FAMILY_TREE_A_COCAINE_HABIT"),
    ["therapy", "relapse", "recovery"],
    L("FAMILY_TREE_DEPENDENCE_ON_COCAINE_ONE_OF"),
    [L("FAMILY_TREE_BURNED_THROUGH_A_FORTUNE_ON"), L("FAMILY_TREE_GOT_CLEAN_AFTER_A_SCARE"), L("FAMILY_TREE_HID_IT_BEHIND_A_BUSY")],
    {
      form: (year) => (year < 1914 ? [L("FAMILY_TREE_COCAINE_TONIC_MEDICINE"), "cocaine"] : ["cocaine", "cocaine"]),
    },
  ),
  ftC(
    "meth",
    "add",
    L("FAMILY_TREE_METH_ADDICTION"),
    "#4fc3f7",
    55,
    0.012,
    16,
    1940,
    "meth",
    "speed",
    ["hospital", "relapse", "recovery"],
    L("FAMILY_TREE_DEPENDENCE_ON_METHAMPHETAMINE_WHICH_HITS"),
    [
      L("FAMILY_TREE_LOST_EVERYTHING_TO_IT_AND"),
      L("FAMILY_TREE_WENT_DAYS_WITHOUT_SLEEPING"),
      L("FAMILY_TREE_GOT_CLEAN_IN_A_REHAB"),
    ],
    {
      form: (year) =>
        year < 1970
          ? [L("FAMILY_TREE_PEP_PILL_AMPHETAMINES"), "pillRed"]
          : year < 1985
            ? ["speed", "meth"]
            : [L("FAMILY_TREE_CRYSTAL_METH"), "meth"],
    },
  ),
  ftC(
    "opioid",
    "add",
    L("FAMILY_TREE_OPIOID_ADDICTION"),
    "#7e57c2",
    40,
    0.02,
    17,
    1800,
    "prescription",
    L("FAMILY_TREE_OPIUM_EATING"),
    ["hospital", "relapse", "recovery"],
    L("FAMILY_TREE_DEPENDENCE_ON_OPIOIDS_FROM_VICTORIAN"),
    [
      L("FAMILY_TREE_STARTED_AFTER_A_DOCTOR_PRESCRIBED"),
      L("FAMILY_TREE_FOUGHT_IT_FOR_YEARS_AND"),
      L("FAMILY_TREE_KEPT_IT_A_FAMILY_SECRET"),
    ],
    {
      form: (year) =>
        year < 1898
          ? [L("FAMILY_TREE_LAUDANUM_OPIUM"), "prescription"]
          : year < 1990
            ? ["heroin", "syringe"]
            : ["painkillers", "pillBlue"],
    },
  ),
  ftC(
    "pills",
    "add",
    L("FAMILY_TREE_PRESCRIPTION_PILL_ADDICTION"),
    "#ef5350",
    40,
    0.025,
    17,
    1955,
    "pillRed",
    L("FAMILY_TREE_A_PILL_HABIT"),
    ["psychiatrist", "recovery"],
    L("FAMILY_TREE_GETTING_HOOKED_ON_PRESCRIPTION_PILLS"),
    [
      L("FAMILY_TREE_NEEDED_PILLS_TO_SLEEP_AND"),
      L("FAMILY_TREE_DOCTOR_SHOPPED_FOR_MORE_PRESCRIPTIONS"),
      L("FAMILY_TREE_TAPERED_OFF_SLOWLY_WITH_A"),
    ],
  ),
  ftC(
    "shrooms",
    "add",
    L("FAMILY_TREE_MAGIC_MUSHROOM_HABIT"),
    "#d84315",
    39,
    0.02,
    16,
    -10000,
    "mushroom",
    L("FAMILY_TREE_THE_SACRED_MUSHROOM"),
    ["therapy"],
    L("FAMILY_TREE_REPEATEDLY_CHASING_HALLUCINOGENIC_MUSHROOM_TRIPS"),
    [
      L("FAMILY_TREE_SAW_VISIONS_THEY_TALKED_ABOUT"),
      L("FAMILY_TREE_WAS_THE_CLAN_S_GO"),
      L("FAMILY_TREE_HAD_ONE_TRIP_TOO_MANY"),
    ],
  ),
  ftC(
    "lsd",
    "add",
    L("FAMILY_TREE_LSD_HABIT"),
    "#ab47bc",
    39,
    0.012,
    16,
    1950,
    "lsd",
    "acid",
    ["therapy"],
    L("FAMILY_TREE_REPEATEDLY_TAKING_LSD_A_POWERFUL"),
    [
      L("FAMILY_TREE_SPENT_THE_LATE_SIXTIES_FINDING"),
      L("FAMILY_TREE_STILL_TALKED_ABOUT_THE_TRIPS"),
      L("FAMILY_TREE_HAD_A_BAD_TRIP_AND"),
    ],
  ),
  ftC(
    "gambling",
    "add",
    L("FAMILY_TREE_GAMBLING_ADDICTION"),
    "#ffca28",
    49,
    0.025,
    18,
    -3000,
    "dizzy",
    L("FAMILY_TREE_A_GAMING_FEVER"),
    ["therapy", "relapse", "recovery"],
    L("FAMILY_TREE_NOT_BEING_ABLE_TO_STOP"),
    [
      L("FAMILY_TREE_LOST_THE_FAMILY_FARM_ON"),
      L("FAMILY_TREE_WON_BIG_ONCE_AND_SPENT"),
      L("FAMILY_TREE_ALWAYS_HAD_ONE_MORE_BET"),
    ],
    {
      form: (year) =>
        year < 1900
          ? [L("FAMILY_TREE_DICE_AND_CARDS"), "dizzy"]
          : year < 1995
            ? [L("FAMILY_TREE_HORSE_RACING_AND_CASINOS"), "dizzy"]
            : [L("FAMILY_TREE_ONLINE_BETTING"), "dizzy"],
    },
  ),
  ftC(
    "caffeine",
    "add",
    L("FAMILY_TREE_CAFFEINE_DEPENDENCE"),
    "#8d5b3a",
    40,
    0.06,
    14,
    1600,
    "caffeine",
    L("FAMILY_TREE_A_COFFEE_HABIT"),
    [],
    L("FAMILY_TREE_NEEDING_CAFFEINE_TO_FUNCTION_WITH"),
    [
      L("FAMILY_TREE_DRANK_A_WHOLE_POT_OF"),
      L("FAMILY_TREE_COULD_NOT_START_THE_DAY"),
      L("FAMILY_TREE_TRIED_TO_CUT_BACK_EVERY"),
    ],
  ),
  ftC(
    "gaming",
    "add",
    L("FAMILY_TREE_GAMING_ADDICTION"),
    "#00bcd4",
    39,
    0.05,
    9,
    1980,
    null,
    L("FAMILY_TREE_GAMING_ADDICTION_2"),
    ["therapy", "exercise"],
    L("FAMILY_TREE_PLAYING_VIDEO_GAMES_COMPULSIVELY_AT"),
    [
      L("FAMILY_TREE_STAYED_UP_ALL_NIGHT_GAMING"),
      L("FAMILY_TREE_TURNED_IT_INTO_A_STREAMING"),
      L("FAMILY_TREE_HAD_TO_DELETE_EVERY_GAME"),
    ],
  ),
  ftC(
    "internet",
    "add",
    L("FAMILY_TREE_INTERNET_SOCIAL_MEDIA_ADDICTION"),
    "#29b6f6",
    48,
    0.07,
    10,
    1995,
    null,
    L("FAMILY_TREE_INTERNET_ADDICTION"),
    ["meditation", "journal"],
    L("FAMILY_TREE_COMPULSIVE_INTERNET_AND_SOCIAL_MEDIA"),
    [
      L("FAMILY_TREE_CHECKED_THEIR_PHONE_HUNDREDS_OF"),
      L("FAMILY_TREE_DOOM_SCROLLED_UNTIL_3AM_MOST"),
      L("FAMILY_TREE_DID_A_DIGITAL_DETOX_AND"),
    ],
  ),
  ...BIRTH_TRAITS.map((cond) =>
    ftC(
      cond.id,
      "gene",
      cond.name,
      cond.col,
      cond.h,
      cond.base,
      0,
      -60000,
      null,
      cond.old,
      [],
      cond.desc,
      cond.life,
      {
        pass: cond.pass,
        img: btIcon(cond.id),
        fOnly: cond.fOnly,
      },
    ),
  ),
];
const FT_COND = Object.fromEntries(FT_CONDS.map((cond) => [cond.id, cond]));
const ftConds = (person) => (person.conds || []).filter((cond) => btShow || FT_COND[cond.id].grp !== "gene");
const ftList = () => FT_CONDS.filter((cond) => btShow || cond.grp !== "gene");
const FT_SHEETS = {
  n: ["cave/icons-sheet.webp", 1536, 1024],
  o: ["cave/traits-sheet.webp", 1125, 750],
};
const FT_SPR = (() => {
  const byId = {};
  [
    [
      L("FAMILY_TREE_HAPPY_SAD_CRYING_ANGRY_WORRIED"),
      [
        [15, 665, 65, 66],
        [91, 664, 66, 68],
        [168, 664, 66, 68],
        [246, 664, 67, 68],
        [325, 664, 67, 68],
        [404, 664, 68, 68],
        [484, 664, 67, 67],
        [563, 664, 68, 67],
        [643, 664, 68, 68],
        [728, 653, 68, 82],
        [812, 652, 68, 86],
        [896, 670, 65, 60],
        [981, 666, 63, 74],
        [1069, 666, 67, 72],
        [1160, 650, 48, 87],
        [1232, 662, 64, 76],
        [1324, 654, 85, 84],
        [1441, 652, 61, 86],
      ],
    ],
    [
      L("FAMILY_TREE_BOTTLE_BEER_WINE_CHAMPAGNE_WHISKEY"),
      [
        [27, 754, 36, 100],
        [86, 767, 68, 85],
        [172, 766, 49, 86],
        [249, 754, 37, 100],
        [312, 753, 55, 102],
        [392, 752, 39, 101],
        [459, 752, 56, 102],
        [541, 763, 104, 94],
        [648, 785, 54, 62],
        [723, 763, 29, 91],
        [770, 789, 81, 54],
        [865, 775, 83, 79],
        [965, 772, 66, 70],
        [1040, 778, 47, 73],
        [1107, 770, 82, 86],
        [1208, 764, 96, 90],
        [1324, 770, 81, 81],
        [1445, 765, 58, 87],
      ],
    ],
    [
      L("FAMILY_TREE_BRAIN_HOSPITAL_PSYCHIATRIST_ARMCHAIR_BED"),
      [
        [15, 886, 81, 73],
        [111, 879, 89, 81],
        [223, 875, 64, 92],
        [307, 888, 82, 77],
        [407, 893, 97, 65],
        [529, 881, 91, 88],
        [631, 899, 95, 57],
        [748, 898, 83, 62],
        [849, 896, 71, 64],
        [947, 892, 92, 71],
        [1065, 897, 87, 61],
        [1173, 898, 84, 59],
        [1276, 887, 74, 75],
        [1364, 895, 69, 63],
        [1445, 888, 75, 77],
      ],
    ],
  ].forEach(([part, vals]) =>
    part.split(" ").forEach((key, i) => {
      byId[key] = ["n", ...vals[i]];
    }),
  );
  byId.caffeine = ["o", 204, 658, 49, 44];
  return byId;
})();
const FT_TREAT = {
  therapy: [FL_I18N.L("ACCOUNT_MARKET_THERAPY"), "armchair"],
  meds: [FL_I18N.L("FAMILY_TREE_MEDICATION"), "prescription"],
  antidepressants: [FL_I18N.L("FAMILY_TREE_ANTIDEPRESSANTS"), "pillBlue"],
  pills: [L("FAMILY_TREE_PRESCRIBED_PILLS"), "pillRed"],
  hospital: [L("FAMILY_TREE_HOSPITAL_CARE"), "hospital"],
  psychiatrist: [FL_I18N.L("JOBS_PSYCHIATRIST"), "psychiatrist"],
  psychcare: [L("FAMILY_TREE_BRAIN_SCANS_PSYCHIATRIC_CARE"), "brain"],
  exercise: [FL_I18N.L("FAMILY_TREE_EXERCISE"), "dumbbell"],
  sleep: [L("FAMILY_TREE_SLEEP_ROUTINE"), "sleepbed"],
  rest: [FL_I18N.L("FAMILY_TREE_REST"), "bed"],
  meditation: [FL_I18N.L("FAMILY_TREE_MEDITATION"), "lotus"],
  yoga: [L("FAMILY_TREE_YOGA_BREATHING"), "meditation"],
  journal: [FL_I18N.L("FAMILY_TREE_JOURNALING"), "book"],
  meals: [L("FAMILY_TREE_MEAL_PLAN"), "plate"],
  sunlight: [L("FAMILY_TREE_MORE_SUNLIGHT"), "sun"],
  selfcare: [L("FAMILY_TREE_DAILY_SELF_CARE"), "shower"],
  relapse: [L("FAMILY_TREE_RELAPSE_PREVENTION"), "cycle"],
  recovery: [FL_I18N.L("FAMILY_TREE_RECOVERY"), "check"],
};
