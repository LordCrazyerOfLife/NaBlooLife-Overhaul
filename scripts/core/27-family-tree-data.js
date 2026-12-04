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
  sTitle.textContent = "NABLOOLIFE MARKETPLACE";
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
    `<div class="row mkt-row" data-mkt="${id}" style="background:${bg}"><img src="mkt/${id}.png" alt=""><div class="t"><b>${name}</b><span>${desc}</span></div>${isOwned ? `<img class="mkt-owned" src="mkt/${dark ? "owned-dm" : "owned"}.png" alt="Owned">` : `<div class="mkt-price">${oldPrice ? `<s>${oldPrice}</s>` : ""}FREE ZOMG!</div>`}${!isOwned && badge ? `<i class="mkt-badge ${badge === "NEW" ? "new" : ""}">${badge}</i>` : ""}</div>`;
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
    '<div class="sec">Owned</div>' +
    [...MKT_OWNED, ...owned.map((ownedId) => allItems.find((item) => item[0] === ownedId)).filter(Boolean)]
      .map((item) => mktRow(item, true, rowBg("#3f9a4c", "#eef8e8")))
      .join("") +
    '<div class="mkt-restore"><img src="mkt/restore.png" alt=""><span>Restore Earlier Purchase...</span></div>';
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-mkt]").forEach(
    (row) =>
      (row.onclick = () => {
        const found =
          allItems.find((item) => item[0] === row.dataset.mkt) ||
          MKT_OWNED.find((item) => item[0] === row.dataset.mkt);
        if (mktOwned().includes(found[0]) || MKT_OWNED.includes(found)) {
          return notice(found[1], `You already own ${found[1]}!`, null, true);
        }
        try {
          localStorage.setItem("bitlifepp-owned", JSON.stringify([...mktOwned(), found[0]]));
        } catch {}
        new Audio("sounds/a16_sndLuxuryPurchaseAsset.wav").play().catch(() => {});
        notice("Thank you!", `${found[1]} is now yours. Enjoy!`, null, true);
        const scroll = sList.scrollTop;
        openMarketplace();
        sList.scrollTop = scroll;
      }),
  );
  sList.querySelector(".mkt-restore").onclick = () => {
    play("choice");
    notice("Restore Earlier Purchase", "All of your earlier purchases have been restored!", null, true);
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
    throw new Error("no playable save");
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
  sTitle.textContent = "LIVES";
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
      `Last played ${new Date(saved.savedAt || Date.now()).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
      })}`)(life)}</span></div>${extra}</div>`;
  sList.innerHTML = `<div class="sec">Start New Life</div><div class="row" data-new><img src="menu/bang.png"><div class="t"><b>New Life</b><span>Save this life and start a new one</span></div>${DOTS}</div>${current ? '<div class="sec">Current Life</div>' + lifeRow(current, "cur", DOTS) : ""}${others.length ? '<div class="sec">Lives on This Device</div>' + others.map((life, index) => lifeRow(life, `life="${index}"`, trash)).join("") : ""}`;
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
    iosConfirm("Confirm", "Do you want to save your current life and start a new life?", startNew);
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
          "Delete Life",
          `Are you sure you want to delete ${pastLife.first} ${pastLife.last}? This can't be undone.`,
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
  const [country] = COUNTRIES[life.country] || ["Unknown"];
  ev.innerHTML = `<div class="jm-x" id="plX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="ev-tag" style="margin-top:12px"><i class="pl-av"></i><span class="who">${life.first} ${life.last}</span><span class="kind">${life.dead ? "Past Life" : "Saved Life"}</span></div>\n      <h4><img src="menu/users.png" alt=""><span>${life.first} ${life.last}</span></h4>\n      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>Age:</b> ${life.age}${life.dead ? " (deceased)" : ""}</td></tr>\n        <tr><td style="text-align:center;padding-left:0"><b>Gender:</b> ${life.g === "f" ? "Female" : "Male"}</td></tr>\n        <tr><td style="text-align:center;padding-left:0"><b>Born:</b> ${life.born} in ${country}</td></tr>\n        <tr><td style="text-align:center;padding-left:0"><b>Bank Balance:</b> ${usd(life.money || 0)}</td></tr>\n        <tr><td style="text-align:center;padding-left:0"><b>Last Played:</b> ${new Date(life.savedAt).toLocaleDateString()}</td></tr></tbody></table>\n      ${life.dead || isCurrent ? "" : '<button class="jm-apply ev-btn" id="plGo">Switch to this life</button>'}\n      ${isCurrent ? "" : '<button class="jm-apply ev-btn" id="plDel" style="background:#c62828;border-bottom-color:#8e1b1b;margin-top:10px">Delete this life</button>'}`;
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
        "Switch Lives",
        `Leave this life and continue as ${life.first} ${life.last}? This life is saved first.`,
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
        "Delete Life",
        `Are you sure you want to delete ${life.first} ${life.last}? This can't be undone.`,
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
      '<p class="pk-q">Now, pick someone to become.</p>' +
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
    '<p class="pk-q"><img src="emoji/1f30e.png" alt="">Become someone else in BitLife.</p><p class="pk-q">Start by picking a gender.</p>\n      <button class="pk-btn pk-m" data-g="m"><span class="pk-sym">&#9794;</span>Male</button>\n      <button class="pk-btn pk-f" data-g="f"><span class="pk-sym">&#9792;</span>Female</button>',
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
    const summary = `You're ${stats.Happiness >= 70 ? "quite happy" : stats.Happiness >= 40 ? "fairly content" : "quite miserable"}${good.length ? ` and you're ${joinList(good)}` : ""}${bad.length ? `${good.length ? ", but" : " as sadly"} you're rather ${joinList(bad)}` : ""}.`;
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
          '<img src="emoji/2705.png" alt="">Your new life has begun!',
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
          '<p><img src="splash/point-up.png" alt="">Press <b>Age</b> to grow older one year at a time.</p><p class="more">Make choices as you go.</p><p class="more">Live your best (or worst) life.</p>',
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
  ancestor_discovered: ["act/profile.png", "Archive Discovery"],
  fame_revealed: ["1f3c5", "Fame Record"],
  death_revealed: ["ui/skull-and-bones.png", "Death Record"],
  ancestor_quote: ["1f4dc", "In Their Own Words"],
};
const FT_SCENE = {
  missing_birth_record: ["1f4dc", "Missing Birth Record"],
  famous_ancestor: ["2b50", "Famous Ancestor"],
  old_portrait: ["1f3a8", "An Old Portrait"],
  forgotten_occupation: ["1f528", "A Forgotten Trade"],
  death_record: ["1f56f-fe0f", "Death Record"],
  lost_letter: ["1f4dc", "A Lost Letter"],
  family_reunion: ["1f46a", "Family Reunion"],
  treasured_artifact: ["1f3fa", "A Treasured Heirloom"],
  surname_mystery: ["1f4d6", "Surname Mystery"],
  old_newspaper: ["1f4f0", "An Old Newspaper"],
  repaired_headstone: ["1f56f-fe0f", "A Repaired Headstone"],
  inheritance_note: ["1f4b0", "An Inheritance Note"],
  old_schoolbook: ["1f393", "An Old Schoolbook"],
  village_story: ["1f3e0", "A Village Story"],
  unknown_sibling: ["1f46a", "An Unknown Sibling"],
  fame_rivalry: ["1f3c5", "A Famous Rivalry"],
  charity_ledger: ["1f4b0", "A Charity Ledger"],
  flooded_archive: ["1f4dc", "A Flooded Archive"],
  family_song: ["1f3bb", "The Family Song"],
  farewell_note: ["1f4dc", "A Farewell Note"],
  trade_union: ["1f454", "The Trade Union"],
  travel_diary: ["1f5fa-fe0f", "A Travel Diary"],
  medicine_chest: ["1f489", "A Medicine Chest"],
  lost_engraving: ["1f3a8", "A Lost Engraving"],
  first_apprentice: ["1f528", "The First Apprentice"],
  anniversary: ["1f48d", "An Anniversary"],
  missing_census: ["1f4dc", "Missing Census Page"],
  public_speech: ["1f3db-fe0f", "A Public Speech"],
  portrait_restoration: ["1f3a8", "Portrait Restoration"],
  legend_vs_fact: ["1f4d6", "Legend vs. Fact"],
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
  const [icon, label] = FT_ARCHIVE[entry[0]] || ["1f4dc", "Record"];
  const packText = (slot) => ftPackText(source, slot);
  const markSeen = (slot) => {
    (source.dlgSeen ||= {})[key] = 1;
    return packText(slot);
  };
  openEvent({
    kind: "Family Tree",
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
    "Local Legend",
    `<table class="prof"><tbody><tr><td><b>Fame:</b> ${FT_FAME_LVL[fame.level]}</td></tr><tr><td><b>Known For:</b> ${ftCap(fame.reason)}</td></tr><tr><td><b>Year:</b> ${fame.year}</td></tr><tr><td><b>Field:</b> ${ftCap(fame.cat)}</td></tr><tr><td><b>Keepsake:</b> ${ftCap(pack[12])}</td></tr></tbody></table><div class="lead">${packText(pack[18])} ${packText(pack[19])}</div>`,
  );
}
function ftRelOf(person) {
  const family = state.ft;
  if (family.gp.includes(person)) {
    if (person.g === "m") {
      return "Grandfather";
    } else {
      return "Grandmother";
    }
  }
  for (const groups of [family.p, family.m]) {
    const idx = groups.findIndex((group) => group.includes(person));
    if (idx >= 0) {
      return `${idx ? ftOrd(idx + 1) + " " : ""}Great-Grand${person.g === "m" ? "father" : "mother"}`;
    }
  }
  return "Ancestor";
}
const ftSceneEvent = {
  min: 8,
  max: 120,
  kind: "Family Tree",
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
    const [icon, label] = FT_SCENE[entry[0]] || ["1f4dc", "Family History"];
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
  ["Pop Star", "1f3a4", [30000, 50000], "chart-topping songs and sold-out world tours"],
  ["Movie Star", "1f3ac", [25000, 45000], "blockbuster movies and red-carpet premieres"],
  ["Rapper", "1f3a7", [25000, 45000], "platinum albums and viral music videos"],
  ["Social Media Influencer", "1f4f1", [30000, 50000], "viral posts and millions of followers"],
  ["Rock Musician", "1f3b8", [15000, 35000], "stadium tours and legendary albums"],
  ["Pro Athlete", "26bd", [15000, 30000], "championship wins and record-breaking seasons"],
  ["Reality TV Star", "1f4fa", [15000, 30000], "a hit reality show and endless headlines"],
  ["Supermodel", "1f457", [10000, 25000], "magazine covers and runway shows"],
  ["Tech Billionaire", "1f4b0", [8000, 15000], "founding a famous tech company"],
  ["Celebrity Chef", "1f373", [5000, 12000], "TV cooking shows and best-selling cookbooks"],
  ["News Anchor", "1f4f0", [5000, 10000], "anchoring the evening news"],
  ["Politician", "1f3db-fe0f", [5000, 10000], "high office and televised speeches"],
  ["Bestselling Author", "1f4d6", [3000, 8000], "best-selling novels turned into movies"],
];
function ftOn() {
  return !isOldEra() && (!!mods.famousLife || !!state.famousStart);
}
const FT_MEGA_JOBS = ["Pop Star", "Movie Star", "Rapper", "Social Media Influencer"];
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
          He: "She",
          his: "her",
        }
      : {
          he: "he",
          He: "He",
          his: "his",
        };
  const tier =
    fame >= 700
      ? "Global megastar"
      : fame > 100
        ? "Superstar"
        : fame >= 85
          ? "A-list"
          : fame >= 60
            ? "Famous"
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
    hl: `${tier} ${career.toLowerCase().replace(/\btv\b/, "TV")} · Fame ${fame}%`,
    story: [
      `${person.first} became famous in ${famousYear} for ${reason}.`,
      fame > 100
        ? `${pronouns.He} is one of the most famous people on Earth, with ${ftFmt(fans)} followers; ${pronouns.his} face is on billboards in every country.`
        : `Today ${pronouns.he} has ${ftFmt(fans)} followers, and paparazzi follow the whole family around.`,
    ],
    feats: [
      `${ftFmt(fans)} followers`,
      `Fame ${fame}%`,
      fame > 100
        ? "Known in every country on Earth"
        : fame >= 85
          ? "A household name worldwide"
          : fame >= 60
            ? "Recognized everywhere they go"
            : "Well known in their field",
    ],
    legacy:
      fame > 100
        ? "Being part of this family means the whole world knows your name."
        : "The family name opens doors everywhere.",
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
    say(`Fans of my famous family instantly gave my new account ${reach.toLocaleString("en-US")} followers.`);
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
    "Deposit",
    `TRUST DEPOSIT FROM ${parent.first.toUpperCase()} ${SURNAME.toUpperCase()}`,
  );
  say(
    `My ${parent.role.toLowerCase()} opened a ${types.name.toLowerCase()} account in my name with ${usd(balance)} in it.`,
  );
  queuePopup(() =>
    notice(
      "Trust Fund",
      `Your ${parent.role.toLowerCase()}, ${parent.first}, opened a ${types.name} account in your name at ${bankFor()} and put ${usd(balance)} in it.<br><br>It earns ${(types.rate(year) * 100).toFixed(2)}% APY, and you'll see how much it grows every year. You can see it in the Bank tab.`,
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
        ? `I was born into ${megaFamous ? "one of the most famous families on Earth" : "a famous family"}: my ${parentRels.map((rel) => `${rel.role.toLowerCase()}, ${rel.first}, is ${rel.celeb.mega ? "a global megastar " + rel.celeb.career.toLowerCase() : article(rel)}`).join(", and my ")}. ${megaFamous ? "News helicopters circled the hospital and my first photo sold for millions." : "Paparazzi waited outside the hospital."}`
        : `I was born into a famous family: my ${relTitle(famous[0]).toLowerCase()}, ${famous[0].first}, is ${article(famous[0])}.`,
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
    say(`My famous family helped me gain ${helped.toLocaleString("en-US")} new followers this year.`);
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
  ["the American Revolutionary War", 1775, 1783],
  ["the French Revolution", 1789, 1799],
  ["the Napoleonic Wars", 1803, 1815],
  ["the War of 1812", 1812, 1815],
  ["the Crimean War", 1853, 1856],
  ["the American Civil War", 1861, 1865],
  ["the Franco-Prussian War", 1870, 1871],
  ["the Second Boer War", 1899, 1902],
  ["World War I", 1914, 1918],
  ["World War II", 1939, 1945],
  ["the Korean War", 1950, 1953],
  ["the Vietnam War", 1965, 1973],
];
const FT_OLYMPICS = {
  1896: "Athens",
  1900: "Paris",
  1904: "St. Louis",
  1908: "London",
  1912: "Stockholm",
  1920: "Antwerp",
  1924: "Paris",
  1928: "Amsterdam",
  1932: "Los Angeles",
  1936: "Berlin",
  1948: "London",
  1952: "Helsinki",
  1956: "Melbourne",
  1960: "Rome",
  1964: "Tokyo",
  1968: "Mexico City",
  1972: "Munich",
};
const FT_RUSHES = [
  ["the California Gold Rush", 1848, 1855, "Sacramento"],
  ["the Victorian Gold Rush", 1851, 1860, "Ballarat"],
  ["the Klondike Gold Rush", 1896, 1899, "Dawson City"],
];
const ftBook = () =>
  `The ${any(["Silent", "Crimson", "Last", "Forgotten", "Golden", "Broken", "Wandering", "Hollow", "Midnight", "Winter"])} ${any(["Harbor", "Orchard", "Lantern", "Crown", "River", "Letter", "Lighthouse", "Garden", "Daughter", "Road"])}`;
const FT_FAMES = [
  {
    t: "War Hero",
    ico: "1f396-fe0f",
    when: FT_WARS,
    make: (person, pro, year, [detail, , limit]) =>
      person.g === "m"
        ? {
            hl: `Decorated hero of ${detail}`,
            story: [
              `${person.first} enlisted in ${year} at just ${year - person.born} years old. During a brutal battle in ${Math.min(limit, year + 1)}, ${pro.he} ran back into enemy fire ${rint(3, 9)} times and carried ${rint(6, 21)} wounded soldiers to safety.`,
              `${pro.He} was awarded ${person.medal || ftMedal(year)} and came home to a parade in ${person.city}. Newspapers called ${pro.him} "the bravest ${person.last} who ever lived."`,
            ],
            feats: [
              `Saved ${rint(6, 21)} lives on the battlefield`,
              `Promoted to ${any(["Sergeant", "Lieutenant", "Captain", "Major"])} in the field`,
              `A statue of ${pro.him} stands in ${person.city}`,
            ],
            legacy: `${pro.His} medal is still passed down through the ${SURNAME} family.`,
          }
        : {
            hl: `Legendary battlefield nurse of ${detail}`,
            story: [
              `${person.first} volunteered as a nurse in ${year}, working in field hospitals just behind the front lines.`,
              `When the hospital was shelled, ${pro.he} refused to leave and kept ${rint(30, 140)} patients alive through the night by lantern light. Soldiers called ${pro.him} "the Angel of the Trenches."`,
            ],
            feats: [
              "Decorated for bravery under fire",
              `Trained over ${rint(2, 9) * 100} new nurses after the war`,
              "Founded a hospital that still exists today",
            ],
            legacy: "Nursing schools still teach the story of that night.",
          },
  },
  {
    t: "Court Composer",
    ico: "1f3bb",
    when: [[null, 1720, 1890]],
    make: (person, pro, year) => {
      const piece = `${any(["Symphony", "Concerto", "Sonata", "Requiem", "Serenade"])} No. ${rint(2, 41)} in ${any(["D minor", "E-flat major", "G major", "C minor", "A major"])}`;
      return {
        hl: "Composer to the royal court",
        story: [
          `${person.first} was playing the harpsichord by age ${rint(4, 7)}. In ${year}, a duke heard ${pro.him} perform and hired ${pro.him} as composer to the royal court.`,
          `${pro.His} "${piece}" was performed in every great concert hall of the age, and audiences reportedly wept at its premiere.`,
        ],
        feats: [
          `Composed ${rint(40, 600)} works`,
          `"${piece}" (${year + rint(1, 8)})`,
          `Played for ${any(["an emperor", "a king and queen", "the Pope", "a tsar"])}`,
        ],
        legacy: `${pro.His} original handwritten scores are kept in a national library.`,
      };
    },
  },
  {
    t: "Pirate Captain",
    ico: "2620-fe0f",
    when: [
      [null, 1700, 1730],
      [null, 1780, 1830],
    ],
    make: (person, pro, year) => {
      const shipName = `the ${any(["Black", "Crimson", "Silent", "Golden", "Wicked"])} ${any(["Gull", "Serpent", "Widow", "Revenge", "Fortune"])}`;
      return {
        hl: `Infamous captain of ${shipName}`,
        story: [
          `${person.first} stole a merchant ship in ${year} and renamed it ${shipName}. Within a year ${pro.he} commanded a crew of ${rint(40, 180)}.`,
          `"Captain ${person.last}" raided ${rint(20, 90)} ships, had a ${usd(rint(5, 50) * 100)} bounty on ${pro.his} head, and was never caught.`,
        ],
        feats: [
          `Captured ${rint(20, 90)} ships`,
          `A ${usd(rint(5, 50) * 100)} bounty (a fortune back then)`,
          "Buried treasure that has never been found",
        ],
        legacy: `The family still has an old map that supposedly leads to ${pro.his} treasure.`,
      };
    },
  },
  {
    t: "Inventor",
    ico: "1f4a1",
    when: [[null, 1840, 2000]],
    make: (person, pro, year) => {
      const invention = any([
        "the spring-loaded mousetrap",
        "a hand-cranked washing machine",
        "the folding ironing board",
        "a waterproof match",
        "the paper drinking straw",
        "a bicycle brake design still used today",
        "a crank-powered radio",
        "the automatic potato peeler",
        "a new kind of bottle cap",
        "the self-wringing mop",
        "a pocket-sized camera",
        "the first electric hair curler",
      ]);
      return {
        hl: `Invented ${invention}`,
        story: [
          `Working out of a cramped shed in ${person.city}, ${person.first} spent ${rint(3, 12)} years tinkering before patenting ${invention} in ${year}.`,
          `Within a decade it was in homes all over ${ftCountryName(person.country)}. ${pro.He} famously turned down a buyout offer of ${usd(rint(2, 40) * 10000)} because "it's my baby."`,
        ],
        feats: [
          `Patent granted in ${year}`,
          `Held ${rint(4, 31)} patents in total`,
          `Featured in ${any(["Scientific American", "Popular Mechanics", "the World's Fair"])}`,
        ],
        legacy: "Somebody in the family still has the original prototype in a box in the attic.",
      };
    },
  },
  {
    t: "Movie Star",
    ico: "1f3ac",
    when: [
      ["silent", 1908, 1929],
      ["golden", 1930, 1962],
    ],
    make: (person, pro, year, [mode]) => {
      const book = ftBook();
      return {
        hl: (mode === "silent" ? "Silent film" : "Golden Age Hollywood") + " star",
        story: [
          `${person.first} was discovered ${any(["selling flowers on a street corner", "waiting tables at a diner", "singing at a church fair", "working in a dry-goods store"])} and starred in ${pro.his} first picture in ${year}.`,
          `${pro.His} role in "${book}" made ${pro.him} one of the most recognizable faces ${mode === "silent" ? "of the silent screen" : "in Hollywood"}. Fans mobbed ${pro.him} at every premiere.`,
        ],
        feats: [
          `Appeared in ${rint(12, 64)} films`,
          `"${book}" (${year + rint(1, 5)})`,
          mode === "silent" ? 'Made the leap to "talkies" in 1929' : "Has a star on a walk of fame",
        ],
        legacy: `Old reels of ${pro.his} films still play at classic cinema nights.`,
      };
    },
  },
  {
    t: "Jazz Legend",
    ico: "1f3a4",
    when: [[null, 1917, 1958]],
    make: (person, pro, year) => {
      const instrument = any(["trumpet", "saxophone", "piano", "clarinet", "double bass", "voice"]);
      return {
        hl: `Jazz ${instrument === "voice" ? "singer" : instrument + " player"} of the ${Math.floor(year / 10) * 10}s`,
        story: [
          `${person.first} played ${instrument === "voice" ? "smoky late-night sets" : "the " + instrument} in the clubs of ${person.city} until a talent scout heard ${pro.him} in ${year}.`,
          `${pro.His} record "${ftBook().replace("The ", "")} Blues" sold over ${rint(2, 9) * 100000} copies, and ${pro.he} toured the world with ${pro.his} own big band.`,
        ],
        feats: [
          `${rint(9, 40)} recorded albums`,
          `Played to a crowd of ${rint(10, 60)},000 people`,
          "Inducted into a jazz hall of fame",
        ],
        legacy: `${pro.His} old ${instrument === "voice" ? "microphone" : instrument} hangs on a wall in a museum.`,
      };
    },
  },
  {
    t: "Olympic Champion",
    ico: "1f3c5",
    when: Object.keys(FT_OLYMPICS).map((index) => [FT_OLYMPICS[index], +index, +index]),
    make: (person, pro, year, [place]) => {
      const event = any([
        "the 100 meters",
        "the marathon",
        "swimming",
        "fencing",
        "wrestling",
        "gymnastics",
        "rowing",
        "the long jump",
        "cycling",
        "archery",
      ]);
      return {
        hl: `Gold medalist at the ${year} ${place} Olympics`,
        story: [
          `${person.first} trained every morning before sunrise and was picked for ${ftCountryName(person.country)}'s Olympic team at ${year - person.born}.`,
          `At the ${year} Games in ${place}, ${pro.he} won gold in ${event}${chance(0.5) ? ", setting a world record that stood for " + rint(4, 20) + " years" : " in a stunning upset"}.`,
        ],
        feats: [
          "Olympic gold medal",
          `${rint(2, 9)} national titles`,
          "Carried the flag at the closing ceremony",
        ],
        legacy: "The gold medal is the most treasured thing the family owns.",
      };
    },
  },
  {
    t: "Explorer",
    ico: "1f5fa-fe0f",
    when: [[null, 1870, 1935]],
    make: (person, pro, year) => {
      const place = any([
        "the South Pole",
        "the Arctic Circle",
        "the source of the Nile",
        "the heart of the Amazon",
        "the Himalayas",
        "the Gobi Desert",
      ]);
      return {
        hl: `Led a famous expedition to ${place}`,
        story: [
          `In ${year}, ${person.first} set off with ${rint(6, 30)} companions on a journey to ${place} that most people said would kill them.`,
          `After ${rint(8, 26)} months, frostbite, starvation and ${any(["a mutiny", "a shipwreck", "a sandstorm", "an avalanche"])}, ${pro.he} made it home and became a household name.`,
        ],
        feats: [
          `A ${any(["glacier", "mountain pass", "river bend", "bay"])} is named after ${pro.him}`,
          "Wrote a bestselling travel diary",
          "Lectured to royalty",
        ],
        legacy: `${pro.His} compass and journals were donated to a national museum.`,
      };
    },
  },
  {
    t: "Notorious Bootlegger",
    ico: "1f943",
    when: [[null, 1920, 1933]],
    make: (person, pro, year) => ({
      hl: "Infamous Prohibition-era bootlegger",
      story: [
        `When alcohol was banned, ${person.first} turned a ${any(["bakery", "funeral parlor", "barber shop", "church basement"])} into the busiest speakeasy in town around ${year}.`,
        `${pro.He} smuggled whiskey in ${any(["coffins", "milk bottles", "hollowed-out Bibles", "a fake fire truck"])}, was arrested ${rint(3, 11)} times and never convicted once.`,
      ],
      feats: [
        `Ran ${rint(4, 22)} hidden speakeasies`,
        `Earned an estimated ${usd(rint(2, 30) * 100000)}`,
        "Had a secret tunnel under the house",
      ],
      legacy: "The family still argues about whether the hidden money was ever found.",
    }),
  },
  {
    t: "Gold Rush Millionaire",
    ico: "1f4b0",
    when: FT_RUSHES,
    make: (person, pro, year, [city, , , value]) => ({
      hl: `Struck it rich in ${city}`,
      story: [
        `${person.first} sold everything ${pro.he} owned and headed for ${value} in ${year} with nothing but a shovel and a mule named ${any(["Biscuit", "Duchess", "Moses", "Old Pete", "Clover"])}.`,
        `${pro.He} hit a vein of gold worth ${usd(rint(1, 9) * 1000000)} in today's money, built a mansion, and lost half of it in a single poker game.`,
      ],
      feats: [
        `Found a ${rint(3, 18)}-pound gold nugget`,
        "Built the first hotel in town",
        "Funded a school and a church",
      ],
      legacy: "One small gold nugget has been handed down to the eldest child ever since.",
    }),
  },
  {
    t: "Bestselling Author",
    ico: "1f4d6",
    when: [[null, 1820, 2005]],
    make: (person, pro, year) => {
      const book = ftBook();
      return {
        hl: `Wrote the bestselling novel "${book}"`,
        story: [
          `${person.first} wrote ${pro.his} first novel by candlelight after long days working as ${ftAn(person.job.toLowerCase())}.`,
          `"${book}" was published in ${year} and sold millions of copies. It has been translated into ${rint(8, 40)} languages and was ${chance(0.6) ? "made into a movie" : "banned in three countries"}.`,
        ],
        feats: [
          `${rint(4, 22)} published books`,
          `"${book}" (${year})`,
          `Won ${any(["a national literary prize", "the Golden Quill award", "a prize for fiction"])}`,
        ],
        legacy: "A signed first edition sits on the family bookshelf.",
      };
    },
  },
  {
    t: "Beloved Mayor",
    ico: "1f3db-fe0f",
    when: [[null, 1850, 2005]],
    make: (person, pro, year) => ({
      hl: `Mayor of ${person.city} for ${rint(8, 24)} years`,
      story: [
        `${person.first} was elected mayor of ${person.city} in ${year}, beating the favorite by just ${rint(3, 90)} votes.`,
        `${pro.He} built ${any(["the town's first hospital", "a new bridge", "the public library", "the first electric streetlights"])} and was re-elected again and again.`,
      ],
      feats: [
        `Elected ${rint(3, 6)} times`,
        `A street is named ${person.last} Avenue`,
        "Gave a famous speech still quoted today",
      ],
      legacy: `${pro.His} portrait still hangs in the town hall.`,
    }),
  },
  {
    t: "Pioneer Aviator",
    ico: "2708-fe0f",
    when: [[null, 1910, 1950]],
    make: (person, pro, year) => ({
      hl: "Record-breaking pilot",
      story: [
        `${person.first} saw ${pro.his} first airplane at a county fair and learned to fly in a rickety biplane in ${year}.`,
        `${pro.He} became the first person to fly nonstop ${any(["across the mountains", "over the ocean at night", "from coast to coast", "across the desert"])}, landing to a crowd of thousands.`,
      ],
      feats: [
        `Set ${rint(2, 7)} flying records`,
        `Logged ${rint(4, 18)},000 hours in the air`,
        "Taught hundreds of pilots to fly",
      ],
      legacy: `${pro.His} leather flying cap is still in the family.`,
    }),
  },
  {
    t: "Circus Legend",
    ico: "1f3ad",
    when: [[null, 1850, 1945]],
    make: (person, pro, year) => {
      const act = any([
        "trapeze artist",
        "lion tamer",
        "tightrope walker",
        "human cannonball",
        "knife thrower",
      ]);
      return {
        hl: `World-famous ${act}`,
        story: [
          `${person.first} ran away from home to join a traveling circus at ${year - person.born}.`,
          `As "The Great ${person.last}," ${pro.he} became the most famous ${act} in the world and performed for ${any(["a king", "a queen", "two presidents", "an emperor"])}.`,
        ],
        feats: [
          `Performed in ${rint(20, 60)} countries`,
          "Never once used a safety net",
          `Had ${pro.his} own poster in every town`,
        ],
        legacy: "The old circus posters hang in the family hallway.",
      };
    },
  },
  {
    t: "Heroic Doctor",
    ico: "1f489",
    when: [[null, 1850, 2005]],
    make: (person, pro, year) => ({
      hl: `Stopped a deadly outbreak in ${person.city}`,
      story: [
        `When ${any(["cholera", "typhoid", "scarlet fever", "yellow fever", "a mystery fever"])} swept through ${person.city} in ${year}, ${person.first} worked ${rint(18, 22)}-hour days for months.`,
        `${pro.He} traced the outbreak to ${any(["a poisoned well", "a contaminated river", "a tainted batch of milk"])} and is credited with saving thousands of lives.`,
      ],
      feats: [
        "Saved thousands of lives",
        `Published ${rint(10, 70)} medical papers`,
        "A hospital wing bears the family name",
      ],
      legacy: `Medical students still learn about ${pro.his} work.`,
    }),
  },
  {
    t: "Railroad Tycoon",
    ico: "1f3a9",
    when: [[null, 1850, 1915]],
    make: (person, pro, year) => ({
      hl: "Built a railroad empire",
      story: [
        `${person.first} started as a ticket clerk and by ${year} owned ${pro.his} own railroad line.`,
        `${pro.He} laid ${rint(300, 2400)} miles of track, became one of the richest people in ${ftCountryName(person.country)}, and lost it all in a stock market crash.`,
      ],
      feats: [
        `${rint(300, 2400)} miles of track`,
        `Once worth ${usd(rint(5, 90) * 1000000)}`,
        "A train station is named after the family",
      ],
      legacy: "If you ever hear the family say 'we were almost rich,' this is why.",
    }),
  },
  {
    t: "Famous Painter",
    ico: "1f3a8",
    when: [[null, 1850, 1990]],
    make: (person, pro, year) => ({
      hl: "Celebrated painter",
      story: [
        `${person.first} painted on scraps of wood because ${pro.he} couldn't afford canvas. ${pro.His} first gallery show in ${year} sold out in an hour.`,
        `One of ${pro.his} paintings, "${ftBook()}," sold at auction for ${usd(rint(2, 45) * 100000)} decades later.`,
      ],
      feats: [
        `${rint(200, 900)} paintings`,
        "Shown in national galleries",
        `Painted a portrait of ${any(["a president", "a queen", "a famous poet"])}`,
      ],
      legacy: `There's a small painting of ${pro.his} in the family that might be worth a fortune.`,
    }),
  },
  {
    t: "Sea Captain",
    ico: "2693",
    when: [[null, 1700, 1900]],
    make: (person, pro, year) => {
      const detail = `the ${any(["Northern", "Silver", "Morning", "Brave", "Endless"])} ${any(["Star", "Gull", "Horizon", "Promise", "Tide"])}`;
      return {
        hl: `Legendary captain of ${detail}`,
        story: [
          `${person.first} went to sea as a cabin ${person.g === "f" ? "girl disguised as a boy" : "boy"} and took command of ${detail} by ${year}.`,
          `${pro.He} sailed ${ftAn(any(["record-breaking", "storm-wrecked", "famous", "treacherous"]))} route around ${any(["Cape Horn", "the Cape of Good Hope", "the Arctic ice", "the Spice Islands"])} and brought every crew member home alive.`,
        ],
        feats: [
          `Crossed the ocean ${rint(20, 90)} times`,
          "Never lost a single sailor",
          `A harbor light is named after ${pro.him}`,
        ],
        legacy: `${pro.His} brass spyglass still sits on the family mantelpiece.`,
      };
    },
  },
  {
    t: "Famous Photographer",
    ico: "1f4f7",
    when: [[null, 1850, 2005]],
    make: (person, pro, year) => ({
      hl: "Took one of the most famous photographs of the era",
      story: [
        `${person.first} saved for years to buy ${pro.his} first camera and started photographing ordinary people in ${person.city}.`,
        `In ${year}, one of ${pro.his} photographs ran on newspaper front pages around the world and became the defining image of its time.`,
      ],
      feats: [
        "A photograph in a national museum",
        `${rint(2, 9)},000 negatives in ${pro.his} archive`,
        "Exhibitions on three continents",
      ],
      legacy: "A box of original prints is still in the family attic.",
    }),
  },
  {
    t: "Boxing Champion",
    ico: "1f94a",
    when: [[null, 1880, 1995]],
    make: (person, pro, year) => ({
      hl: (person.g === "f" ? "Pioneering women's" : "Heavyweight") + " boxing champion",
      story: [
        `${person.first} learned to fight in the back streets of ${person.city} and turned pro at ${year - person.born}.`,
        `${pro.He} won the title in ${year} with a knockout people still argue about, and defended it ${rint(3, 12)} times.`,
      ],
      feats: [
        `${rint(30, 70)} wins, ${rint(0, 6)} losses`,
        `${rint(15, 50)} knockouts`,
        "Inducted into a boxing hall of fame",
      ],
      legacy: `${pro.His} championship belt hangs in a cousin's living room.`,
    }),
  },
  {
    t: "Rock Star",
    ico: "1f3b8",
    when: [[null, 1955, 2005]],
    make: (person, pro, year) => {
      const band = `The ${any(["Electric", "Midnight", "Velvet", "Wild", "Neon"])} ${any(["Foxes", "Riders", "Echoes", "Saints", "Comets"])}`;
      return {
        hl: `Frontman of ${band}`,
        story: [
          `${person.first} formed ${band} in a garage in ${year} with ${rint(2, 4)} friends from school.`,
          `Their second album went multi-platinum, and ${pro.he} spent a decade touring stadiums around the world.`,
        ],
        feats: [
          `${rint(5, 40)} million records sold`,
          "A number-one single",
          `Played to ${rint(50, 250)},000 people in one night`,
        ],
        legacy: `${pro.His} signed guitar is the family's most fought-over heirloom.`,
      };
    },
  },
  {
    t: "Astronaut",
    ico: "1f680",
    when: [[null, 1961, 2020]],
    make: (person, pro, year) => ({
      hl: `Flew to space in ${year}`,
      story: [
        `${person.first} was a test pilot and engineer before being picked from thousands of applicants for the astronaut corps.`,
        `In ${year}, ${pro.he} launched into orbit and spent ${rint(5, 180)} days in space, seeing ${ftCountryName(person.country)} from ${rint(250, 420)} km up.`,
      ],
      feats: [
        `${rint(1, 4)} space missions`,
        `${rint(1, 6)} spacewalks`,
        `A school is named after ${pro.him}`,
      ],
      legacy: "The family has a patch that actually went to space.",
    }),
  },
  {
    t: "Tech Founder",
    ico: "1f4bb",
    when: [[null, 1975, 2020]],
    make: (person, pro, year) => {
      const company = `${any(["Nova", "Bright", "Pixel", "Quantum", "Loop"])}${any(["ly", "soft", "labs", "works", "base"])}`;
      return {
        hl: `Founded the tech company ${company}`,
        story: [
          `${person.first} started ${company} in ${year} from a spare bedroom with a borrowed computer.`,
          `Within ten years it had millions of users and ${pro.he} was on magazine covers as one of the most influential people in tech.`,
        ],
        feats: [
          `${company} valued at ${usd(rint(2, 90) * 100000000)}`,
          `${rint(5, 60)},000 employees`,
          "Gave a famous keynote speech",
        ],
        legacy: `${pro.His} first prototype sits in a glass case at the family home.`,
      };
    },
  },
  {
    t: "Civil Rights Leader",
    ico: "270a",
    when: [[null, 1890, 1995]],
    make: (person, pro, year) => ({
      hl: "Led a movement for equal rights",
      story: [
        `${person.first} organized ${pro.his} first protest in ${person.city} in ${year} after seeing injustice up close.`,
        `${pro.He} was arrested ${rint(2, 14)} times, gave speeches to crowds of thousands, and helped change the law.`,
      ],
      feats: [
        "Helped pass a landmark law",
        `Led a march of ${rint(10, 250)},000 people`,
        "Received a national honor",
      ],
      legacy: `A mural of ${pro.him} covers a wall in ${person.city}.`,
    }),
  },
  {
    t: "Wartime Codebreaker",
    ico: "1f575-fe0f",
    when: [[null, 1939, 1945]],
    make: (person, pro, year) => ({
      hl: "Secret codebreaker in World War II",
      story: [
        `In ${year}, ${person.first} was quietly recruited to a top-secret codebreaking unit because of ${pro.his} gift for puzzles.`,
        `${pro.He} helped crack enemy messages that saved countless lives, and wasn't allowed to tell anyone about it for 30 years.`,
      ],
      feats: [
        'Broke an "unbreakable" enemy code',
        "Sworn to secrecy for decades",
        "Honoured once the files were declassified",
      ],
      legacy: `The family only found out when ${pro.his} medal arrived in the mail.`,
    }),
  },
  {
    t: "Chess Grandmaster",
    ico: "265f-fe0f",
    when: [[null, 1850, 2015]],
    make: (person, pro, year) => ({
      hl: "Chess champion of the country",
      story: [
        `${person.first} learned chess from a neighbor at ${rint(5, 9)} and was beating adults by ${rint(10, 13)}.`,
        `In ${year}, ${pro.he} won the national championship and went on to play ${any(["the world champion", "a famous exhibition match", "twenty opponents blindfolded at once"])}.`,
      ],
      feats: ["National champion", `A chess opening named after ${pro.him}`, "Wrote a classic chess book"],
      legacy: `${pro.His} old chess set is still used at family gatherings.`,
    }),
  },
  {
    t: "Celebrity Chef",
    ico: "1f373",
    when: [[null, 1890, 2020]],
    make: (person, pro, year) => ({
      hl: "Famous chef and restaurant owner",
      story: [
        `${person.first} cooked for the family from the age of ${rint(8, 12)} and opened ${pro.his} first restaurant in ${person.city} in ${year}.`,
        `${pro.His} signature dish became a national favorite, and ${pro.his} cookbook was in every kitchen.`,
      ],
      feats: [
        `${rint(2, 12)} restaurants`,
        "A best-selling cookbook",
        `A dish still known by ${pro.his} name`,
      ],
      legacy: "The secret family recipe is only passed to the eldest child.",
    }),
  },
  {
    t: "Fashion Designer",
    ico: "1f457",
    when: [[null, 1900, 2020]],
    make: (person, pro, year) => ({
      hl: "Designer whose style swept the world",
      story: [
        `${person.first} started sewing clothes for neighbors and opened a small studio in ${year}.`,
        `${pro.His} designs were soon worn by film stars and royalty, and ${pro.his} label became world-famous.`,
      ],
      feats: [
        "Dressed film stars and royalty",
        "A signature look named after the label",
        `Shows in ${rint(3, 9)} fashion capitals`,
      ],
      legacy: `One original dress from ${pro.his} first collection hangs in the family wardrobe.`,
    }),
  },
  {
    t: "Voting Rights Campaigner",
    ico: "1f4e2",
    when: [[null, 1880, 1930]],
    make: (person, pro, year) => ({
      hl: "Campaigned for women's right to vote",
      story: [
        `${person.first} ${person.g === "f" ? "chained herself to railings" : "marched alongside his sisters"} in ${year} demanding votes for women.`,
        `${pro.He} gave speeches in town squares across ${ftCountryName(person.country)} and lived to see women vote for the first time.`,
      ],
      feats: [
        `Arrested ${rint(1, 9)} times for protesting`,
        "Spoke to crowds across the country",
        "Saw the vote won in their lifetime",
      ],
      legacy: `${pro.His} protest sash is framed in the family hallway.`,
    }),
  },
];
function ftFame(person) {
  const pron = ftPron(person);
  person.city ??= COUNTRIES[person.country] ? COUNTRIES[person.country][1] : "their hometown";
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
  ["the Victoria Cross", 1856],
  ["the Medal of Honor", 1862],
  ["the Military Cross", 1914],
  ["the Croix de Guerre", 1915],
  ["the Distinguished Service Cross", 1918],
  ["the Silver Star", 1932],
  ["the Bronze Star", 1944],
];
const ftMedal = (year) =>
  year < 1856
    ? any(["a ceremonial sword from the commanding general", "a gold medal for gallantry"])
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
          ? ["Army", "Army", "Navy", "Cavalry"]
          : enlistYear < 1918
            ? ["Army", "Army", "Navy", "Marines"]
            : ["Army", "Army", "Navy", "Marines", "Air Force"]
        : ["Army Nurse Corps", "Navy"],
    ),
    rank: any(
      male
        ? ["Private", "Private", "Corporal", "Sergeant", "Sergeant", "Lieutenant", "Captain"]
        : ["Nurse", "Nurse", "Lieutenant"],
    ),
  });
  if (male && chance(war ? 0.35 : 0.08)) {
    mil.scar = ACCESSORIES.scar[rint(0, ACCESSORIES.scar.length - 1)].id;
  }
  if (war && chance(0.1) && ((mil.hero = ftMedal(enlistYear)), !person.famous && chance(0.3))) {
    const fame = FT_FAMES.find((item) => item.t === "War Hero");
    const city = person.city || (COUNTRIES[person.country || state.country] || [])[1] || "their hometown";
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
    branch: any(["Army", "Army", "Navy", "Marines", "Air Force"]),
    rank:
      now - servedYear >= 8
        ? any(["Sergeant", "Staff Sergeant", "Captain"])
        : now - servedYear >= 3
          ? any(["Corporal", "Sergeant", "Lieutenant"])
          : "Private",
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
  const place = `as ${ftAn(mil.rank.toLowerCase())} in the ${mil.branch}`;
  if (mil.active) {
    return ` ${pro.He} is serving ${place} right now, on active duty since ${mil.y}${mil.scar ? ", and already has a scar from training" : ""}.`;
  } else {
    return `${" " + (mil.war ? `${pro.He} served in ${mil.war} ${place}` : `${pro.He} served ${mil.years} years ${place} in peacetime`)}${mil.hero ? ` and came home a hero, awarded ${mil.hero}` : ""}${mil.scar ? `${mil.hero ? ", with" : ", coming home with"} a scar ${pro.he} carried for the rest of ${pro.his} life` : ""}.`;
  }
}

// =================================================================================================
// 12. PERSONAL DETAILS: PRONOUNS, JOBS AND CAUSES OF DEATH
// =================================================================================================
const ftPron = (person) =>
  person.g === "f"
    ? {
        he: "she",
        He: "She",
        his: "her",
        His: "Her",
        him: "her",
      }
    : {
        he: "he",
        He: "He",
        his: "his",
        His: "His",
        him: "him",
      };
const FT_JOBS = [
  [
    0,
    [
      "Blacksmith",
      "Farmer",
      "Cobbler",
      "Seamstress",
      "Coal Miner",
      "Sailor",
      "Schoolteacher",
      "Shopkeeper",
      "Carpenter",
      "Railroad Worker",
      "Midwife",
      "Baker",
      "Telegraph Operator",
      "Lamplighter",
      "Stable Hand",
    ],
  ],
  [
    1890,
    [
      "Factory Worker",
      "Seamstress",
      "Mechanic",
      "Switchboard Operator",
      "Farmer",
      "Steelworker",
      "Nurse",
      "Postman",
      "Milkman",
      "Typist",
      "Dock Worker",
      "Barber",
      "Bus Conductor",
    ],
  ],
  [
    1935,
    [
      "Accountant",
      "Nurse",
      "Electrician",
      "Teacher",
      "Truck Driver",
      "Secretary",
      "Engineer",
      "Salesman",
      "Police Officer",
      "Homemaker",
      "Mechanic",
      "Pharmacist",
      "Plumber",
    ],
  ],
  [
    1965,
    [
      "Software Engineer",
      "Graphic Designer",
      "Real Estate Agent",
      "Teacher",
      "Nurse",
      "Accountant",
      "Chef",
      "Marketing Manager",
      "Paramedic",
      "Lawyer",
      "Dentist",
      "Electrician",
      "Barista",
    ],
  ],
];
const ftJob = (born, age) =>
  age < 5
    ? "None"
    : age < 18
      ? "Student"
      : (age >= 67 ? "Retired " : "") + any(FT_JOBS.filter(([years]) => born + 20 >= years).pop()[1]);
const FT_OLD_CAUSES = [
  "tuberculosis",
  "cholera",
  "the Spanish flu",
  "pneumonia",
  "a mining accident",
  "scarlet fever",
  "heart failure",
  "a stroke",
  "a fall from a horse",
  "typhoid",
  "a fever",
  "a carriage accident",
  "consumption",
];
const FT_TRAITS = [
  "Stubborn",
  "Kind-hearted",
  "Hot-tempered",
  "Generous",
  "Mischievous",
  "Devout",
  "Adventurous",
  "Thrifty",
  "Charming",
  "Quiet",
  "Hard-working",
  "Witty",
  "Grumpy",
  "Loyal",
  "Superstitious",
  "Romantic",
  "Proud",
  "Funny",
  "Brave",
  "Gossipy",
];
const FT_FACTS = [
  (person) => "Could recite the family recipe book from memory",
  (person) =>
    `Won first prize for ${any(["apple pie", "a giant pumpkin", "a prize pig", "quilting"])} at the county fair`,
  (person) => `Spoke ${rint(2, 5)} languages`,
  (person) => `Kept a diary every single day for ${rint(8, 50)} years`,
  (person) => "Never learned how to swim",
  (person) => `Had a dog named ${any(["Rex", "Biscuit", "Duke", "Pepper", "Max", "Lady"])}`,
  (person) => "Was left-handed",
  (person) => "Survived a shipwreck",
  (person) => "Lost a small fortune at the racetrack",
  (person) => "Built the family home by hand",
  (person) => "Was famous for a booming laugh",
  (person) => "Hid money in the walls of the house",
  (person) => "Met their spouse at a dance hall",
  (person) => "Was a champion at checkers",
  (person) => "Once shook hands with a president",
  (person) => `Owned ${rint(9, 40)} cats over the years`,
  (person) => "Never once missed church on Sunday",
  (person) => "Sang in the town choir",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const FT_CAVE_FACTS = [
  "Left a red ochre handprint on the cave wall that may still be there",
  "Once scared off a cave bear with a burning torch",
  "Could start a fire with flint and pyrite in under a minute",
  "Knew which mushrooms were safe to eat (and which were not)",
  "Carved a tiny mammoth out of bone",
  "Survived the coldest winter anyone in the clan could remember",
  "Wore a necklace of cave lion teeth",
  "Could track a reindeer herd from a single hoofprint",
  "Played a flute made from a vulture bone",
  "Helped paint the horses on the cave wall",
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
      city: `a limestone cave in ${src.where}`,
      traits: traits,
      cause: src.cause,
      kids: src.kidsCount || 0,
      fact:
        person.age < 3
          ? any([
              "Was carried everywhere in a reindeer-hide sling",
              "Had a tiny shell-bead necklace made for them by the clan",
              "Was named after the river the clan camped beside",
              "Was sung to sleep by the whole clan around the fire",
            ])
          : person.age < 14
            ? any([
                "Collected shiny river stones",
                "Loved watching the elders paint animals on the cave wall",
                "Had a pet wolf pup that followed them everywhere",
                "Learned to throw a spear before age 6",
                "Was the fastest runner of all the clan kids",
              ])
            : any(FT_CAVE_FACTS),
      height:
        person.age < 14
          ? `${rint(52 + person.age * 7, 60 + person.age * 7)} cm`
          : `${person.g === "f" ? rint(148, 166) : rint(158, 180)} cm`,
      job:
        person.age < 5
          ? "None"
          : person.age < 14
            ? "Berry gatherer (child)"
            : person.age >= 40
              ? "Clan elder & storyteller"
              : any([
                  "Mammoth hunter",
                  "Spear maker",
                  "Flint knapper",
                  "Tracker",
                  "Fire keeper",
                  "Fisher",
                  "Cave painter",
                  "Shaman",
                  "Gatherer",
                  "Herbal healer",
                  "Hide scraper",
                ]),
    });
  }
  const place = src.city || (COUNTRIES[person.country] || [, "a small town"])[1];
  src.ftInfo = {
    month: any(MONTHS),
    day: rint(1, 28),
    city:
      src.city || chance(0.55)
        ? place
        : `a ${any(["small village", "farm town", "fishing town", "mining town", "river town"])} outside ${place}`,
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
        ? "old age"
        : person.died < 1950
          ? any(FT_OLD_CAUSES)
          : any(DEATH_CAUSES),
    fact: any(FT_FACTS)(person),
  };
  if (src.pack) {
    Object.assign(src.ftInfo, {
      cause: src.pack[13],
      fact: `The family still keeps ${src.pack[12]} that belonged to ${person.g === "f" ? "her" : "him"}.`,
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
    "Depression",
    "#7f8c9b",
    35,
    0.09,
    13,
    -60000,
    "darkface",
    "melancholia",
    ["therapy", "antidepressants", "exercise", "selfcare"],
    "Long stretches of low mood, low energy and losing interest in things.",
    [
      "went through long, grey winters where getting out of bed was hard",
      "found that long walks and close friends helped on the hard days",
      "kept it hidden from almost everyone",
      "had good years and bad years, but never let it define them",
    ],
  ),
  ftC(
    "dysthymia",
    "mind",
    "Persistent Low Mood",
    "#c9a227",
    32,
    0.05,
    15,
    -60000,
    "sad",
    "a gloomy temperament",
    ["therapy", "journal"],
    "A milder low mood that lasts for years: never quite happy, rarely in crisis.",
    [
      "always seemed a little sad, even on good days",
      "was known for a dry, gloomy sense of humor",
      'said they had "never been a happy person"',
    ],
  ),
  ftC(
    "sad",
    "mind",
    "Seasonal Depression",
    "#4f7fc4",
    29,
    0.05,
    15,
    -60000,
    "rain",
    "the winter blues",
    ["sunlight", "therapy"],
    "Depression that comes back every dark winter and lifts in the spring.",
    [
      "dreaded the first frost every single year",
      "came alive every spring and went quiet every winter",
      "spent winters close to the fire, barely speaking",
    ],
  ),
  ftC(
    "bipolar",
    "mind",
    "Bipolar Disorder",
    "#e53935",
    70,
    0.03,
    18,
    -60000,
    "angry",
    "manic depression",
    ["psychiatrist", "meds", "sleep"],
    "Swings between manic highs (huge energy, little sleep, big risks, quick temper) and deep depressive lows.",
    [
      "once gave away a whole season's food stores in a single wild week",
      "had bursts of brilliant, sleepless creativity followed by crashes",
      "was the life of every gathering, until the lows came",
      "learned to spot the warning signs before a high",
    ],
  ),
  ftC(
    "cyclothymia",
    "mind",
    "Mood Swings",
    "#8e6cd8",
    50,
    0.04,
    15,
    -60000,
    "halfface",
    "a changeable temper",
    ["therapy", "meditation"],
    "Milder ups and downs that come and go: bright and sunny one week, dark and flat the next.",
    [
      "was sunshine one week and a storm cloud the next",
      "kept the family guessing which mood they would wake up in",
      "was wonderful company on good days",
    ],
  ),
  ftC(
    "anxiety",
    "mind",
    "Anxiety",
    "#ffb300",
    30,
    0.09,
    8,
    -60000,
    "worried",
    "a case of nerves",
    ["therapy", "meditation", "pills"],
    "Constant worry, a racing heart and restlessness that is hard to switch off.",
    [
      "was always first to spot danger, and could never stop watching for it",
      "worried about everyone in the family, constantly",
      "was calm on the outside and racing on the inside",
    ],
  ),
  ftC(
    "panic",
    "mind",
    "Panic Disorder",
    "#ff7043",
    43,
    0.04,
    15,
    -60000,
    "panic",
    "fits of terror",
    ["therapy", "yoga"],
    "Sudden attacks of overwhelming fear: pounding heart, shaking, sure something terrible is happening.",
    [
      "had panic attacks before big moments",
      "once fled a crowded market in sheer terror",
      "learned to breathe through the attacks",
    ],
  ),
  ftC(
    "social",
    "mind",
    "Social Anxiety",
    "#f2c14e",
    40,
    0.05,
    11,
    -60000,
    "disappointed",
    "painful shyness",
    ["therapy", "journal"],
    "Intense fear of being judged, embarrassed or watched by other people.",
    [
      "hid at the back of every gathering",
      "rehearsed every conversation in their head first",
      "had a few very close friends and avoided everyone else",
    ],
  ),
  ftC(
    "bpd",
    "mind",
    "Borderline Personality",
    "#3fa7e0",
    46,
    0.02,
    16,
    -60000,
    "crying",
    "a stormy nature",
    ["therapy", "psychiatrist"],
    "Very intense, fast-changing emotions, fear of being abandoned and stormy relationships.",
    [
      "loved fiercely and fought just as fiercely",
      "felt everything ten times harder than everyone else",
      "found real calm later in life",
    ],
  ),
  ftC(
    "anger",
    "mind",
    "Anger Issues",
    "#ff5722",
    44,
    0.04,
    12,
    -60000,
    "firehead",
    "a hot temper",
    ["therapy", "exercise"],
    "Explosive outbursts of rage that are way out of proportion to what set them off.",
    [
      "was famous for a temper that could clear a room",
      "once punched a hole in the wall and regretted it for years",
      "worked the anger off by chopping wood",
    ],
  ),
  ftC(
    "adhd",
    "mind",
    "ADHD",
    "#2ecc71",
    75,
    0.06,
    5,
    -60000,
    "storm",
    "restlessness",
    ["pills", "exercise"],
    "Trouble focusing and sitting still, impulsive, and full of energy and ideas.",
    [
      "started a hundred projects and finished a few brilliant ones",
      "could never sit still for long",
      "could focus on one thing they loved for days on end",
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
    "Unwanted, intrusive thoughts and repeated rituals (checking, counting, cleaning) to quiet them.",
    [
      "checked the same things over and over every night",
      "kept everything they owned in perfect order",
      "counted steps everywhere they walked",
    ],
  ),
  ftC(
    "schizophrenia",
    "mind",
    "Schizophrenia",
    "#9e9e9e",
    79,
    0.012,
    18,
    -60000,
    "swirl",
    "dementia praecox",
    ["hospital", "meds", "psychcare"],
    "Can cause hallucinations, hearing voices and confused thinking, usually starting in early adulthood.",
    [
      "heard voices that nobody else could hear",
      "was misunderstood by the people around them",
      "had long stretches of being well between episodes",
    ],
  ),
  ftC(
    "dissociation",
    "mind",
    "Dissociation",
    "#c49a6c",
    48,
    0.03,
    14,
    -60000,
    "blankhead",
    "spells of absence",
    ["therapy", "yoga"],
    "Feeling detached from yourself or the world, like watching your life from outside, with gaps in memory.",
    [
      "would go blank and stare into the distance",
      "lost whole afternoons with no memory of them",
      "said life sometimes felt like a dream",
    ],
  ),
  ftC(
    "insomnia",
    "mind",
    "Insomnia",
    "#78909c",
    38,
    0.08,
    14,
    -60000,
    "sleepy",
    "sleeplessness",
    ["sleep", "meditation", "rest"],
    "Trouble falling or staying asleep, night after night.",
    [
      "lay awake most nights watching the fire (or the ceiling)",
      "was always the one keeping watch at night",
      "got by on three or four hours of sleep for years",
    ],
    {
      gray: 1,
    },
  ),
  ftC(
    "migraine",
    "mind",
    "Migraines",
    "#7cb342",
    42,
    0.07,
    12,
    -60000,
    "sick",
    "sick headaches",
    ["meds", "rest"],
    "Crushing headaches with nausea, dizziness and sensitivity to light that can last for days.",
    [
      "spent whole days lying in the dark",
      "could feel a storm coming in their head",
      "kept a cold cloth by the bed for the bad days",
    ],
  ),
  ftC(
    "ptsd",
    "mind",
    "PTSD",
    "#e53950",
    35,
    0.04,
    10,
    -60000,
    "heartbreak",
    "shell shock",
    ["therapy", "journal"],
    "Flashbacks, nightmares and being constantly on edge after a terrifying event. Genes affect how strongly someone reacts to trauma.",
    [
      "never spoke about what they had seen",
      "jumped at every sudden noise for the rest of their life",
      "had nightmares for decades after",
    ],
  ),
  ftC(
    "eating",
    "mind",
    "Eating Disorder",
    "#9e9e9e",
    56,
    0.02,
    13,
    1700,
    "plate",
    "a wasting illness",
    ["therapy", "meals"],
    "An unhealthy relationship with food and body image, such as anorexia or bulimia.",
    [
      "hid how little they were eating from everyone",
      "spent years recovering, with the family by their side",
    ],
  ),
  ftC(
    "paranoidpd",
    "mind",
    "Paranoid Personality Disorder",
    "#e0a526",
    28,
    0.03,
    18,
    1921,
    null,
    "a suspicious nature",
    ["therapy", "psychiatrist"],
    "Deep, constant distrust and suspicion of other people, reading hidden threats into innocent things.",
    [
      "was sure the neighbors were plotting against them",
      "trusted almost nobody outside the family",
      'kept every letter and receipt "just in case"',
    ],
    {
      img: "ft/pd-paranoid.png",
    },
  ),
  ftC(
    "schizoidpd",
    "mind",
    "Schizoid Personality Disorder",
    "#b0a080",
    29,
    0.03,
    18,
    1908,
    null,
    "a solitary nature",
    ["therapy"],
    "Detached from relationships and happiest alone, with little interest in closeness or other people's praise.",
    [
      "lived alone and liked it that way",
      "was polite but distant with everyone",
      "spent decades on quiet hobbies nobody else understood",
    ],
    {
      img: "ft/pd-schizoid.png",
    },
  ),
  ftC(
    "schizotypalpd",
    "mind",
    "Schizotypal Personality Disorder",
    "#9c6ade",
    61,
    0.03,
    18,
    1980,
    null,
    "an odd manner",
    ["therapy", "psychiatrist"],
    "Odd beliefs and magical thinking, unusual perceptions and great discomfort with close relationships.",
    [
      "believed they could read omens in everyday things",
      "dressed and spoke in their own unusual way",
      "had a few close relatives and no friends",
    ],
    {
      img: "ft/pd-schizotypal.png",
    },
  ),
  ftC(
    "antisocialpd",
    "mind",
    "Antisocial Personality Disorder",
    "#8d8f93",
    50,
    0.03,
    18,
    1941,
    null,
    "a callous streak",
    ["therapy", "psychiatrist"],
    "Disregard for other people's rights and feelings: lying, recklessness, aggression and little remorse.",
    [
      "was in and out of trouble with the law",
      "charmed people and then used them",
      "never seemed sorry for anything",
    ],
    {
      img: "ft/pd-antisocial.png",
    },
  ),
  ftC(
    "histrionicpd",
    "mind",
    "Histrionic Personality Disorder",
    "#ef5f8f",
    63,
    0.018,
    18,
    1968,
    null,
    "a dramatic temperament",
    ["therapy"],
    "Always needing to be the center of attention, with big, fast-changing emotions and dramatic behavior.",
    [
      "turned every family dinner into a performance",
      "cried, laughed and raged all in one afternoon",
      "was impossible to ignore",
    ],
    {
      img: "ft/pd-histrionic.png",
    },
  ),
  ftC(
    "narcissisticpd",
    "mind",
    "Narcissistic Personality Disorder",
    "#f2b705",
    77,
    0.03,
    18,
    1968,
    null,
    "great vanity",
    ["therapy"],
    "A grand sense of self-importance, a hunger for admiration and little empathy for others.",
    [
      "talked about their own achievements at every chance",
      "could not stand being criticized",
      "expected everyone to treat them as special",
    ],
    {
      img: "ft/pd-narcissistic.png",
    },
  ),
  ftC(
    "avoidantpd",
    "mind",
    "Avoidant Personality Disorder",
    "#4f8fd6",
    28,
    0.025,
    18,
    1969,
    null,
    "crippling shyness",
    ["therapy", "journal"],
    "Extreme shyness and fear of rejection, avoiding people and new things despite wanting connection.",
    [
      "turned down every invitation, then regretted it",
      "stayed in the same safe job for forty years",
      "was terrified of being laughed at",
    ],
    {
      img: "ft/pd-avoidant.png",
    },
  ),
  ftC(
    "dependentpd",
    "mind",
    "Dependent Personality Disorder",
    "#d99a5b",
    57,
    0.01,
    18,
    1952,
    null,
    "a clinging nature",
    ["therapy"],
    "A strong need to be taken care of: clinging, struggling to make decisions alone and fearing separation.",
    [
      "never made a big decision without asking someone first",
      "moved from their parents' home straight into a spouse's",
      "fell apart whenever they were left alone",
    ],
    {
      img: "ft/pd-dependent.png",
    },
  ),
  ftC(
    "addiction",
    "add",
    "Alcohol Addiction",
    "#d9853b",
    55,
    0.07,
    16,
    -8000,
    "beer",
    "a weakness for drink",
    ["therapy", "relapse", "recovery"],
    "A tendency toward depending on alcohol that runs strongly in families.",
    [
      "struggled with drinking for years",
      "got sober and stayed that way",
      "lost a job (and nearly a marriage) to the bottle",
      "never touched a drop after seeing what it did to a parent",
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
    "Smoking Addiction",
    "#a1887f",
    50,
    0.08,
    14,
    1600,
    "cigarette",
    "a tobacco habit",
    ["relapse", "recovery"],
    "Getting hooked on tobacco and finding it very hard to quit.",
    [
      "smoked from their teens until the day they died",
      "quit cold turkey after many tries",
      "was never seen without one",
    ],
    {
      form: (year) =>
        year < 1720
          ? ["pipe tobacco", "pipe"]
          : year < 1830
            ? ["snuff and pipe tobacco", "pipe"]
            : year < 1900
              ? ["chewing tobacco and cigars", "cigar"]
              : ["cigarettes", "cigarette"],
    },
  ),
  ftC(
    "vaping",
    "add",
    "Vaping Addiction",
    "#607d8b",
    50,
    0.07,
    13,
    2007,
    "vape",
    "vaping",
    ["relapse", "recovery"],
    "Hooked on nicotine vapes: hitting it all day and feeling anxious without it.",
    [
      "was never without a vape in their hand",
      "hid vapes all over the house",
      "quit after it wrecked their lungs",
    ],
  ),
  ftC(
    "cannabis",
    "add",
    "Weed Addiction",
    "#43a047",
    55,
    0.05,
    15,
    -3000,
    "leaf",
    "a hashish habit",
    ["therapy", "recovery"],
    "Becoming dependent on weed, using more and more just to feel normal.",
    [
      "lost a few years to it in their twenties",
      "quit when their first child was born",
      "smoked every single day for years",
    ],
    {
      form: (year) => (year < 1900 ? ["hashish", "leaf"] : ["weed", "joint"]),
    },
  ),
  ftC(
    "cocaine",
    "add",
    "Cocaine Addiction",
    "#b0bec5",
    60,
    0.015,
    17,
    1860,
    "cocaine",
    "a cocaine habit",
    ["therapy", "relapse", "recovery"],
    "Dependence on cocaine, one of the most heritable drug addictions.",
    ["burned through a fortune on it", "got clean after a scare", "hid it behind a busy, successful life"],
    {
      form: (year) => (year < 1914 ? ['"cocaine tonic" medicine', "cocaine"] : ["cocaine", "cocaine"]),
    },
  ),
  ftC(
    "meth",
    "add",
    "Meth Addiction",
    "#4fc3f7",
    55,
    0.012,
    16,
    1940,
    "meth",
    "speed",
    ["hospital", "relapse", "recovery"],
    "Dependence on methamphetamine, which hits hard and fast.",
    [
      "lost everything to it and slowly rebuilt",
      "went days without sleeping",
      "got clean in a rehab program",
    ],
    {
      form: (year) =>
        year < 1970
          ? ['"pep pill" amphetamines', "pillRed"]
          : year < 1985
            ? ["speed", "meth"]
            : ["crystal meth", "meth"],
    },
  ),
  ftC(
    "opioid",
    "add",
    "Opioid Addiction",
    "#7e57c2",
    40,
    0.02,
    17,
    1800,
    "prescription",
    "opium eating",
    ["hospital", "relapse", "recovery"],
    "Dependence on opioids, from Victorian laudanum to heroin to modern painkillers.",
    [
      "started after a doctor prescribed it for an injury",
      "fought it for years and finally got clean",
      "kept it a family secret",
    ],
    {
      form: (year) =>
        year < 1898
          ? ["laudanum (opium)", "prescription"]
          : year < 1990
            ? ["heroin", "syringe"]
            : ["painkillers", "pillBlue"],
    },
  ),
  ftC(
    "pills",
    "add",
    "Prescription Pill Addiction",
    "#ef5350",
    40,
    0.025,
    17,
    1955,
    "pillRed",
    "a pill habit",
    ["psychiatrist", "recovery"],
    "Getting hooked on prescription pills like sleeping pills, tranquilizers or stimulants.",
    [
      "needed pills to sleep and pills to wake up",
      "doctor-shopped for more prescriptions",
      "tapered off slowly with a doctor's help",
    ],
  ),
  ftC(
    "shrooms",
    "add",
    "Magic Mushroom Habit",
    "#d84315",
    39,
    0.02,
    16,
    -10000,
    "mushroom",
    "the sacred mushroom",
    ["therapy"],
    "Repeatedly chasing hallucinogenic mushroom trips. Ancient people used them in rituals too.",
    [
      "saw visions they talked about for the rest of their life",
      'was the clan\'s go-to for "spirit journeys"',
      "had one trip too many and stopped for good",
    ],
  ),
  ftC(
    "lsd",
    "add",
    "LSD Habit",
    "#ab47bc",
    39,
    0.012,
    16,
    1950,
    "lsd",
    "acid",
    ["therapy"],
    "Repeatedly taking LSD, a powerful hallucinogen that took off in the 1960s.",
    [
      'spent the late sixties "finding themselves"',
      "still talked about the trips decades later",
      "had a bad trip and never touched it again",
    ],
  ),
  ftC(
    "gambling",
    "add",
    "Gambling Addiction",
    "#ffca28",
    49,
    0.025,
    18,
    -3000,
    "dizzy",
    "a gaming fever",
    ["therapy", "relapse", "recovery"],
    "Not being able to stop betting, even when it costs everything.",
    [
      "lost the family farm on a single bet",
      "won big once and spent years chasing that feeling",
      "always had one more bet in them",
    ],
    {
      form: (year) =>
        year < 1900
          ? ["dice and cards", "dizzy"]
          : year < 1995
            ? ["horse racing and casinos", "dizzy"]
            : ["online betting", "dizzy"],
    },
  ),
  ftC(
    "caffeine",
    "add",
    "Caffeine Dependence",
    "#8d5b3a",
    40,
    0.06,
    14,
    1600,
    "caffeine",
    "a coffee habit",
    [],
    "Needing caffeine to function, with headaches and crashes without it.",
    [
      "drank a whole pot of coffee before breakfast",
      "could not start the day without it",
      "tried to cut back every new year",
    ],
  ),
  ftC(
    "gaming",
    "add",
    "Gaming Addiction",
    "#00bcd4",
    39,
    0.05,
    9,
    1980,
    null,
    "gaming addiction",
    ["therapy", "exercise"],
    "Playing video games compulsively, at the cost of sleep, school, work and friends.",
    [
      "stayed up all night gaming for years",
      "turned it into a streaming career",
      "had to delete every game to break the habit",
    ],
  ),
  ftC(
    "internet",
    "add",
    "Internet & Social Media Addiction",
    "#29b6f6",
    48,
    0.07,
    10,
    1995,
    null,
    "internet addiction",
    ["meditation", "journal"],
    "Compulsive internet and social media use that is very hard to put down.",
    [
      "checked their phone hundreds of times a day",
      "doom-scrolled until 3am most nights",
      "did a digital detox and felt like a new person",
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
      "happy sad crying angry worried panic disappointed sick dizzy rain storm heartbreak darkface halfface swirl blankhead sleepy firehead",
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
      "bottle beer wine champagne whiskey vodka rum cigarette joint vape cocaine meth pillRed pillBlue leaf mushroom lsd prescription",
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
      "brain hospital psychiatrist armchair bed meditation dumbbell sleepbed shower plate book lotus sun cycle check",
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
  therapy: ["Therapy", "armchair"],
  meds: ["Medication", "prescription"],
  antidepressants: ["Antidepressants", "pillBlue"],
  pills: ["Prescribed pills", "pillRed"],
  hospital: ["Hospital care", "hospital"],
  psychiatrist: ["Psychiatrist", "psychiatrist"],
  psychcare: ["Brain scans & psychiatric care", "brain"],
  exercise: ["Exercise", "dumbbell"],
  sleep: ["Sleep routine", "sleepbed"],
  rest: ["Rest", "bed"],
  meditation: ["Meditation", "lotus"],
  yoga: ["Yoga & breathing", "meditation"],
  journal: ["Journaling", "book"],
  meals: ["Meal plan", "plate"],
  sunlight: ["More sunlight", "sun"],
  selfcare: ["Daily self-care", "shower"],
  relapse: ["Relapse prevention", "cycle"],
  recovery: ["Recovery", "check"],
};
