// Salon, hair and tattoo pickers, plastic surgery, accessories, the job line, yearly life events,
// taxes and income, and the shared event helpers (person, fx, chance, EVENTS).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. DOCK TAB: WHICH OCCUPATION MODE SHOWS (line 22)
//  2. SALON: HAIR, MAKEUP, NAILS, TANNING, WAXING, MASSAGE (line 66)
//  3. PLASTIC SURGERY (line 124)
//  4. SALON PREVIEW, FACE TATTOOS AND HAIR PICKERS (line 618)
//  5. ACCESSORIES (line 1199)
//  6. SCREEN AND TAB CLICKS (line 1351)
//  7. JOB LINE RENDERING AND WHO YOU KNOW (line 1561)
//  8. LIFE EVENTS, YEARLY LIFE AND TAXES (line 1612)
//  9. SHARED EVENT HELPERS: PEOPLE, EFFECTS AND CHANCE (line 1917)
//  10. EVENT LIST (line 1989)

// =================================================================================================
// 1. DOCK TAB: WHICH OCCUPATION MODE SHOWS
// =================================================================================================
function updateDockTab() {
  const dockTab = document.querySelector('.tab[data-tab="Occupation"]');
  if (!dockTab || state.dead) {
    return;
  }
  const tooYoung = !state.school && state.age < 6;
  const inSchool = !!state.school || tooYoung || !!state.expelled;
  const inPrison = !!state.prison;
  const hasJob = !inPrison && !inSchool && !!state.job;
  const mode = inPrison ? "prison" : tooYoung ? "locked" : inSchool ? "school" : hasJob ? "work" : "job";
  const westSuffix = isOldEra() ? "-west" : "";
  if (dockTab.dataset.mode === mode && (dockTab.dataset.west || "") === westSuffix) {
    return;
  }
  dockTab.dataset.mode = mode;
  dockTab.dataset.west = westSuffix;
  dockTab.dataset.jobIc ||= dockTab.querySelector(".ic").innerHTML;
  const icon = dockTab.querySelector(".ic");
  icon.classList.toggle("img", inSchool || inPrison || hasJob);
  icon.innerHTML = inPrison
    ? `<img src="prison/${state.prison.juv ? "tab-juv" : "tab"}${westSuffix}.png" alt="">`
    : hasJob
      ? `<img src="occ/tab-job${westSuffix}.png" alt="">`
      : tooYoung
        ? `<img src="school/tab-infant${westSuffix}.png" alt="">`
        : inSchool
          ? `<img src="school/tab-school${westSuffix}.png" alt="">`
          : dockTab.dataset.jobIc;
  dockTab.querySelector("span").textContent = inPrison
    ? state.prison.juv
      ? "Juvie"
      : "Prison"
    : hasJob
      ? "Job"
      : tooYoung
        ? "Infant"
        : inSchool
          ? "School"
          : "Occupation";
  dockTab.classList.remove("locked");
}
// =================================================================================================
// 2. SALON: HAIR, MAKEUP, NAILS, TANNING, WAXING, MASSAGE
// =================================================================================================
function openSalon() {
  sTitle.textContent = "SALON & SPA";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const prices = {
    barber: 14,
    nails: 14,
    shave: 16,
    dye: 18,
    massage: 18,
    tanning: 18,
    waxing: 18,
    surgery: 18,
    facetats: 18,
  };
  const services = [
    SALON[0],
    [
      "barberx",
      "Barber Expanded",
      hairPackOn() ? "Try the Hair Pack styles" : "Try the shaggy styles",
      "barber",
    ],
    ...(gangTatsOn()
      ? [
          [
            "gangtats",
            gangModOn() ? "Gang Tattoos" : "Tattoo Parlor",
            tatGangsOn()
              .map((service) => service.name)
              .join(" · "),
            "tattoo/teardrop",
          ],
        ]
      : []),
    ["facetats", "Face Tattoos", "Full face ink", "tattoo/teardrop"],
    ...SALON.slice(1),
  ];
  sList.innerHTML = services
    .map(([key, label, rowHtml, altKey]) => {
      const locked = state.age < (prices[key] ?? prices[altKey || key] ?? 0);
      return `<div class="row${locked ? " dis" : ""}" data-sal="${key}"><img src="${(altKey || key).includes("/") ? altKey : "salon/" + (altKey || key)}.png"><div class="t"><b>${key === "barber" && PG() === "f" ? "Hair Stylist" : label}</b><span>${rowHtml}</span></div>${locked ? "" : DOTS}</div>`;
    })
    .join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-sal]").forEach(
    (row) =>
      (row.onclick = () => {
        if (!row.classList.contains("dis")) {
          SALON_OPEN[row.dataset.sal]();
        }
      }),
  );
}
// =================================================================================================
// 3. PLASTIC SURGERY
// =================================================================================================
const SURGERIES = [
  {
    id: "botox",
    name: "Botox",
    desc: "Smooth out the wrinkles",
    price: [500, 1500],
    gain: [2, 6],
    loss: [3, 15],
    ok: "Wrinkle free",
    fail: "Your expression is now uneven.",
  },
  {
    id: "eyelid",
    name: "Eyelid Surgery",
    desc: "Reveal your beautiful eyes",
    price: [2500, 6000],
    gain: [4, 10],
    loss: [10, 35],
    ok: "Bright eyed",
    fail: "Your eyelids healed unevenly.",
  },
  {
    id: "facelift",
    name: "Face Lift",
    desc: "Look years younger",
    price: [6000, 18000],
    gain: [8, 20],
    loss: [20, 70],
    ok: "Feeling a little stiff",
    fail: "Your features are uneven and pulled too tight.",
  },
  {
    id: "gender",
    name: "Gender Reassignment",
    desc: "Your body and identity become one",
    price: [15000, 40000],
    gain: [0, 4],
    loss: [5, 25],
    ok: "A new you",
    fail: "There were complications that need follow-up care.",
    identity: true,
  },
  {
    id: "lipo",
    name: "Liposuction",
    desc: "Remove unwanted body fat",
    price: [3500, 10000],
    gain: [4, 12],
    loss: [10, 35],
    ok: "Slimmed down",
    fail: "It left your body lumpy and uneven.",
  },
  {
    id: "nose",
    name: "Nose Job",
    desc: "Refine your facial aesthetic",
    price: [4000, 12000],
    gain: [6, 18],
    loss: [15, 60],
    ok: "Nice nose",
    fail: "Your nose is now noticeably crooked.",
  },
  {
    id: "penis",
    name: "Penis Enlargement Surgery",
    desc: "Feel better about your manhood",
    price: [6000, 14000],
    gain: [0, 8],
    loss: [8, 30],
    ok: "Feeling bigger",
    fail: "It caused an injury and the result is disappointing.",
    only: "m",
  },
  {
    id: "breast",
    name: "Breast Augmentation",
    desc: "Enhance your figure",
    price: [5000, 12000],
    gain: [5, 15],
    loss: [10, 40],
    ok: "Looking full",
    fail: "The result is noticeably uneven.",
    only: "f",
  },
  {
    id: "bbl",
    name: "Brazilian Butt Lift",
    desc: "Get a fuller figure",
    price: [7000, 18000],
    gain: [5, 15],
    loss: [15, 45],
    ok: "Turning heads",
    fail: "It left an uneven shape.",
    only: "f",
  },
  {
    id: "tummy",
    name: "Tummy Tuck",
    desc: "Contour your abdomen",
    price: [6000, 15000],
    gain: [5, 15],
    loss: [15, 45],
    ok: "Flat stomach",
    fail: "It left you uneven with visible scarring.",
  },
];
const surgOdds = (risk) => ({
  fatal: (1 - risk / 100) * 0.002,
  success: 0.55 + risk * 0.004,
});
const SURG_TIERS = {
  disappointing: [0, [0, 3], [3, 10]],
  minor: [0.25, [2, 8], [8, 15]],
  serious: [0.65, [10, 30], [15, 40]],
  catastrophic: [1, [30, 70], [35, 70]],
};
const surgLow = (surgery) => surgery.name.toLowerCase();
const banSurgeon = (surgeon) => {
  const bans = (state.surgeonBans ||= []);
  if (!bans.includes(surgeon.name)) {
    bans.push(surgeon.name);
  }
};
function openSurgery() {
  sTitle.textContent = "PLASTIC SURGERY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = SURGERIES.map((option) => {
    const blocked = option.only && option.only !== PG();
    return `<div class="row sg${blocked ? " dis" : ""}" data-sg="${option.id}"><img src="surgery/${option.id}.png"><div class="t"><b>${option.name}</b><span>${option.desc}</span></div>${blocked ? "" : DOTS}</div>`;
  }).join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-sg]").forEach(
    (row) =>
      (row.onclick = () => {
        if (!row.classList.contains("dis")) {
          play("choice");
          surgeonCard(SURGERIES.find((id) => id.id === row.dataset.sg));
        }
      }),
  );
  screen.classList.add("open");
}
function surgeonCard(surgeon) {
  if (state.age < 18) {
    return notice("Too Young", "You must be at least 18 to book this procedure.", null, true);
  }
  if ((state.surgeryRecover ?? -1) >= state.age) {
    return notice("Still Recovering", "You are still recovering from your previous procedure.", null, true);
  }
  const bans = (state.surgeonBans ||= []);
  const surnames = [...DOC_LAST, "Alexander", "Campbell", "Vale", "Flint", "Sterling", "Monroe"]
    .sort(() => Math.random() - 0.5)
    .filter((surname) => !bans.includes(`Dr. ${surname}`))
    .slice(0, 2)
    .map((surname2) => ({
      name: `Dr. ${surname2}`,
      rep: rint(5, 100),
      quote: localPrice(rint(...surgeon.price)),
    }));
  jCard({
    tag: "Surgery",
    iconSrc: "surgery/surgeon.png",
    title: "Plastic Surgeon",
    close: true,
    lead: `Which local plastic surgeon will you consult for ${/^[aeiou]/i.test(surgeon.name) ? "an" : "a"} ${surgLow(surgeon)} procedure?`,
    bars: surnames.map((doc) => [`${doc.name}'s Reputation`, doc.rep, doc.rep < 25 ? "#b3261e" : "#2fa03b"]),
    choices: surnames.map((docName) => [
      docName.name,
      () => setTimeout(() => surgeryConfirm(surgeon, docName), 80),
    ]),
  });
}
function surgeryConfirm(surgery, surgeon) {
  const part = surgLow(surgery);
  jCard({
    tag: "Surgery",
    iconSrc: `surgery/${surgery.id}.png`,
    title: surgery.name,
    surprise: true,
    lead: `${surgeon.name} has inspected you closely and determined that you are eligible for ${/^[aeiou]/i.test(surgery.name) ? "an" : "a"} ${part}.`,
    rows: [["Cost", usd(surgeon.quote)]],
    choices: [
      [
        "Get the surgery",
        () => {
          if (state.money < surgeon.quote) {
            return notice(
              "Not enough",
              `You need another ${usd(surgeon.quote - state.money)} to afford this operation.`,
              null,
              true,
            );
          }
          state.money -= surgeon.quote;
          state.surgeryRecover = state.age;
          renderStats();
          screen.classList.remove("open");
          resolveSurgery(surgery, surgeon);
        },
      ],
      [
        "No way I'm doing that",
        () => {
          say(`I decided not to get ${/^[aeiou]/i.test(surgery.name) ? "an" : "a"} ${part}.`);
        },
      ],
    ],
  });
}
function resolveSurgery(surgery, surgeon) {
  const part = surgLow(surgery);
  const odds = surgOdds(surgeon.rep);
  (state.surgeries ||= []).push({
    id: surgery.id,
    age: state.age,
    surgeon: surgeon.name,
    cost: surgeon.quote,
  });
  if (chance(odds.fatal)) {
    say(`I went in for ${/^[aeiou]/i.test(surgery.name) ? "an" : "a"} ${part} with ${surgeon.name}.`);
    return setTimeout(
      () => die(`complications from ${/^[aeiou]/i.test(surgery.name) ? "an" : "a"} ${part}`),
      300,
    );
  }
  if (chance(odds.success)) {
    if (surgery.identity) {
      const from = state.gender;
      state.birthGender ||= from;
      state.gender = from === "f" ? "m" : "f";
      state.genderId = `Transgender ${state.gender === "f" ? "Female" : "Male"}`;
      state.look.beard = 0;
      faceKey = "";
      renderAvatar();
    }
    LifeEvents.applyEffects(state, {
      looks: rint(...surgery.gain),
      happiness: rint(surgery.identity ? 10 : 0, surgery.identity ? 20 : 8),
      confidence: rint(4, 8),
    });
    say(
      `I had ${/^[aeiou]/i.test(surgery.name) ? "an" : "a"} ${part} done by ${surgeon.name}, and it was a success.`,
    );
    return notice(
      surgery.ok,
      `Your ${part} was successful.`,
      null,
      true,
      `<div class="ev-bars nb"><b>Results</b><i><u style="width:${rint(70, 100)}%;background:#2fa03b"></u></i></div>`,
    );
  }
  const roll = Math.random();
  const tier =
    roll < 0.4 ? "disappointing" : roll < 0.75 ? "minor" : roll < 0.95 ? "serious" : "catastrophic";
  const [scale, lossMin, lossMax] = SURG_TIERS[tier];
  const stats = {
    looks: state.stats.Looks,
    health: state.stats.Health,
    happiness: state.stats.Happiness,
  };
  const lookLoss = scale ? Math.round(rint(...surgery.loss) * scale) : -rint(0, 2);
  const changed = LifeEvents.applyEffects(state, {
    looks: -lookLoss,
    health: -rint(...lossMin),
    happiness: -rint(...lossMax),
    confidence: -rint(3, 12),
  });
  if (tier === "disappointing") {
    say(
      `I had ${/^[aeiou]/i.test(surgery.name) ? "an" : "a"} ${part} done by ${surgeon.name}, but I'm not happy with how it turned out.`,
    );
    return notice(
      "Disappointing",
      `Your ${part} healed, but you don't like how it looks.`,
      () => surgeryFollowUp(surgery, surgeon),
      true,
      `<div class="ev-bars nb"><b>Results</b><i><u style="width:${rint(25, 50)}%;background:#e8a317"></u></i></div>`,
    );
  }
  if (tier !== "minor") {
    banSurgeon(surgeon);
  }
  say(`${surgeon.name} botched my ${part}.`);
  addSuit({
    name: surgeon.name,
    who: "Plastic Surgeon",
    reason: `botching your ${part}`,
    strength: {
      minor: 0.5,
      serious: 0.62,
      catastrophic: 0.72,
    }[tier],
    scale: {
      minor: 150000,
      serious: 600000,
      catastrophic: 2000000,
    }[tier],
  });
  const damageHtml = tier === "minor" ? rint(25, 45) : tier === "serious" ? rint(55, 80) : rint(85, 100);
  const addRow = (key, label) =>
    changed[key]
      ? `<tr><td><b>${label}:</b> ${stats[key]}% &rarr; ${stats[key] + changed[key]}% (${changed[key]})</td></tr>`
      : "";
  hurt();
  setTimeout(
    () =>
      notice(
        `Botched ${surgery.name}`,
        `${surgeon.name} botched your ${part}.<br><br>${surgery.fail}`,
        () => surgeryAftermath(surgery, surgeon),
        true,
        `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${damageHtml}%;background:#b3261e"></u></i></div><table class="nt">${addRow("looks", "Looks")}${addRow("health", "Health")}${addRow("happiness", "Happiness")}<tr><td><b>Procedure cost:</b> ${usd(surgeon.quote)}</td></tr></table>`,
      ),
    950,
  );
}
function surgeryFollowUp(surgery, surgeon) {
  const part = surgLow(surgery);
  const cost = Math.round(surgeon.quote / 2);
  jCard({
    tag: "Surgery",
    iconSrc: `surgery/${surgery.id}.png`,
    title: "Not What You Wanted",
    lead: `You aren't happy with how your ${part} turned out.<br><br>What will you do?`,
    surprise: true,
    choices: [
      [
        "Get a second opinion",
        () => {
          LifeEvents.applyEffects(state, {
            confidence: 3,
            happiness: 2,
          });
          say(`Another doctor told me my ${part} just needs more time to heal.`);
          notice(
            "Second opinion",
            "Another doctor said it just needs more time to settle. You feel a bit better.",
            null,
            true,
          );
        },
      ],
      [
        `Ask for corrective treatment (${usd(cost)})`,
        () => {
          if (state.money < cost) {
            return notice(
              "Not enough",
              `You need another ${usd(cost - state.money)} for corrective treatment.`,
              null,
              true,
            );
          }
          state.money -= cost;
          renderStats();
          if (chance(0.6)) {
            LifeEvents.applyEffects(state, {
              looks: rint(3, 8),
              confidence: 5,
              happiness: 4,
            });
            say(`${surgeon.name} fixed my ${part}.`);
            return notice("Fixed", `${surgeon.name} corrected your ${part}. Much better!`, null, true);
          }
          LifeEvents.applyEffects(state, {
            happiness: -4,
            confidence: -3,
          });
          say(`Corrective treatment on my ${part} didn't help.`);
          notice("No change", "The corrective treatment didn't make a difference.", null, true);
        },
      ],
      [
        "File a complaint",
        () => {
          if (chance(0.4)) {
            state.money += cost;
            renderStats();
            say(`I got ${usd(cost)} back after complaining about my ${part}.`);
            return notice(
              "Partial refund",
              `${surgeon.name}'s clinic refunded you ${usd(cost)}.`,
              null,
              true,
            );
          }
          say(`I complained about my ${part}, but the clinic wouldn't budge.`);
          notice("Denied", "The clinic rejected your complaint.", null, true);
        },
      ],
      [
        "Accept it",
        () => {
          LifeEvents.applyEffects(state, {
            happiness: -2,
            confidence: -2,
          });
          say(`I learned to live with my ${part}.`);
          notice("Accepted", "You decided to live with it.", null, true);
        },
      ],
    ],
  });
}
function surgeryAftermath(surgery, surgeon) {
  const part = surgLow(surgery);
  const cost = freeCare() ? 0 : localPrice(rint(500, 2000));
  jCard({
    tag: "Surgery",
    iconSrc: `surgery/${surgery.id}.png`,
    title: "Surgery Aftermath",
    lead: "What would you like to do?",
    choices: [
      [
        "Seek follow-up care" + (cost ? ` (${usd(cost)})` : ""),
        () => {
          if (state.money < cost) {
            return notice(
              "Not enough",
              `You need another ${usd(cost - state.money)} for follow-up care.`,
              null,
              true,
            );
          }
          state.money -= cost;
          LifeEvents.applyEffects(state, {
            health: rint(5, 15),
          });
          say(`I got follow-up care after my botched ${part}.`);
          notice(
            "Follow-up care",
            "The doctors treated your injuries. Your looks are still damaged, but you are healing.",
            null,
            true,
          );
        },
      ],
      [
        "Ask about corrective surgery",
        () => {
          state.surgeryRecover = state.age - 1;
          setTimeout(() => surgeonCard(surgery), 80);
        },
      ],
      [
        `Sue ${surgeon.name} for malpractice`,
        () => {
          banSurgeon(surgeon);
          if (chance(0.35 + (100 - surgeon.rep) / 250)) {
            const payout = Math.max(surgeon.quote * 2, rint(5, 60) * 1000);
            state.money += payout;
            LifeEvents.applyEffects(state, {
              happiness: 8,
            });
            say(`I sued ${surgeon.name} for botching my ${part} and won ${usd(payout)}.`);
            return notice(
              "Lawsuit won",
              `The jury awarded you ${usd(payout)}. ${surgeon.name} will never treat you again.`,
              null,
              true,
            );
          }
          const fee = localPrice(rint(2, 15) * 1000);
          state.money = Math.max(0, state.money - fee);
          LifeEvents.applyEffects(state, {
            happiness: -6,
            stress: 8,
          });
          say(`I sued ${surgeon.name} over my ${part} and lost.`);
          notice(
            "Lawsuit lost",
            `You lost your lawsuit against ${surgeon.name} and paid ${usd(fee)} in legal fees.`,
            null,
            true,
          );
        },
      ],
      ["Return to my life", () => say(`I decided to live with my botched ${part}.`)],
    ],
  });
}
const salonPay = (cost, then) => {
  if (state.money < cost) {
    return notice("Not enough", `You need ${usd(cost)} for that.`, null, true);
  }
  state.money -= cost;
  renderStats();
  then();
};
// =================================================================================================
// 4. SALON PREVIEW, FACE TATTOOS AND HAIR PICKERS
// =================================================================================================
function salonPreview({
  icon: icon,
  title: title,
  lead: lead,
  btn: btn,
  count: count,
  start: start,
  faceFor: faceFor,
  onPick: onPick,
  nameFor: nameFor,
}) {
  const c = stage(state.age);
  const d = state.stats.Happiness;
  const u = d < 25 ? "sad" : d < 40 ? "angry" : "happy";
  let h = start;
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Salon &amp; Spa</div>\n      <h4><img src="${icon}" alt=""><span>${title}</span></h4><div class="lead">${lead}</div>\n      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>\n      ${nameFor ? '<div class="acc-name" id="accName"></div>' : ""}\n      <button class="jm-apply ev-btn" id="accPick">${btn}</button>`;
  ev.style.overflow = "visible";
  const p = document.getElementById("accCv").getContext("2d");
  const m = () => {
    const now = h;
    if (nameFor) {
      document.getElementById("accName").textContent = nameFor(h);
    }
    faceFor(h, c, u).then((img) => {
      if (h === now) {
        p.clearRect(0, 0, 250, 250);
        p.drawImage(img, 0, 0);
      }
    });
  };
  document.getElementById("accL").onclick = () => {
    h = (h - 1 + count) % count;
    play("choice");
    m();
  };
  document.getElementById("accR").onclick = () => {
    h = (h + 1) % count;
    play("choice");
    m();
  };
  const f = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = f;
  document.getElementById("accPick").onclick = () => {
    f();
    screen.classList.remove("open");
    onPick(h);
  };
  m();
  evWrap.classList.add("open");
}
function faceTatFame() {
  const art = state.art;
  if (!art || !art.fameOn) {
    return "";
  }
  const signed =
    state.music && state.music.signed && (state.music.role === "Rapper" || state.music.genre === "Rap");
  const bonus = signed ? rint(5, 10) : rint(2, 5);
  art.fame = clamp((art.fame || 0) + bonus);
  renderStats();
  return `<br><br>The internet went crazy over it. Your fame went up${signed ? " a lot" : ""}!`;
}
window.faceTatPicker = (done) => {
  const getTats = () =>
    myTats(state.look) || {
      fh: null,
      cl: null,
      cr: null,
      td: 0,
    };
  const options = TAT_SLOTS.flatMap(([slot, label]) =>
    tatOpts(slot)
      .filter((opt) => opt[0])
      .map((pair) => [slot, pair[0], `${label}: ${pair[1]}`]),
  );
  if (options.length) {
    salonPreview({
      icon: "tattoo/teardrop.png",
      title: "Face Tattoo",
      lead: "Pick your ink today!",
      btn: "Get this tattoo",
      count: options.length,
      start: 0,
      nameFor: (index) => `${options[index][2]} (${index + 1} of ${options.length})`,
      faceFor: (index, hair, tat) => {
        const tats = {
          ...getTats(),
          [options[index][0]]: options[index][1],
        };
        const cacheKey =
          "tat" + hair + tat + JSON.stringify(tats) + JSON.stringify(state.acc) + state.look.beard + dyeKey();
        return (previewCache[cacheKey] ||= composeFace(hair, tat, state.look, PG(), state.acc, {
          hair: moddedHairNum(hair),
          tats: tats,
        }));
      },
      onPick: (index) => {
        const [slotKey, tatId, parts] = options[index];
        state.look.tats = {
          ...getTats(),
          [slotKey]: tatId,
        };
        renderAvatar();
        play("tattoo");
        say("I got a tattoo on my face.");
        if (done) {
          done();
        }
        notice(
          "Fresh ink",
          `You got a new face tattoo (${parts.split(": ")[1]}).${faceTatFame()}`,
          null,
          true,
        );
        gangInkArgument();
      },
    });
  }
};
faceTatPicker.available = () => gangTatsOn();
const SALON_OPEN = {
  barber: () => {
    const hairs = hairList(stage(state.age));
    salonPreview({
      icon: "salon/scissors.png",
      title: PG() === "f" ? "Hair Stylist" : "Barber",
      lead: "Pick a new hairstyle today!",
      btn: "Select this style",
      count: hairs.length + 1,
      start: state.mod.style == null ? 0 : (state.mod.style % hairs.length) + 1,
      faceFor: (index, hair, color) => {
        const prevHair = index === 0 ? null : hairs[index - 1];
        const cacheKey =
          "barb" + hair + color + prevHair + JSON.stringify(state.acc) + state.look.beard + dyeKey();
        return (previewCache[cacheKey] ||= composeFace(hair, color, state.look, PG(), state.acc, {
          hair: prevHair,
        }));
      },
      onPick: (index) => {
        const place = PG() === "f" ? "hair salon" : "barber";
        state.mod.style = index === 0 ? null : index - 1;
        state.mod.xHair = null;
        renderAvatar();
        say(`I got a new haircut at the ${place}.`);
        notice("Fresh cut", `You got a new haircut at the ${place}.`, null, true);
      },
    });
  },
  barberx: () => {
    const hairs = hairPackList().map((name) => name[0]);
    salonPreview({
      icon: "salon/scissors.png",
      title: "Barber Expanded",
      lead: "Pick a new hairstyle today!",
      btn: "Select this style",
      count: hairs.length + 1,
      start: hairs.indexOf(myXHair()) + 1,
      nameFor: (index) =>
        `${index === 0 ? "Your normal hair" : packHairName(hairs[index - 1])} (${index + 1} of ${hairs.length + 1})`,
      faceFor: (index, hair, color) => {
        const prevHair = index === 0 ? null : hairs[index - 1];
        const hairNum = prevHair ? null : moddedHairNum(hair);
        const cacheKey =
          "barbx" +
          hair +
          color +
          prevHair +
          hairNum +
          JSON.stringify(state.acc) +
          state.look.beard +
          dyeKey();
        return (previewCache[cacheKey] ||= composeFace(hair, color, state.look, PG(), state.acc, {
          hair: hairNum,
          xHair: prevHair,
        }));
      },
      onPick: (index) => {
        const place = PG() === "f" ? "hair salon" : "barber";
        state.mod.xHair = index === 0 ? null : hairs[index - 1];
        if (index === 0) {
          delete state.look.xHair;
        }
        renderAvatar();
        say(`I got a new haircut at the ${place}.`);
        notice("Fresh cut", `You got a new haircut at the ${place}.`, null, true);
      },
    });
  },
  gangtats: () => {
    sTitle.textContent = gangModOn() ? "GANG TATTOOS" : "TATTOO PARLOR";
    sBack.onclick = openSalon;
    const tats = () =>
      myTats(state.look) || {
        fh: null,
        cl: null,
        cr: null,
        td: 0,
      };
    sList.innerHTML = TAT_SLOTS.map(
      ([tat, label]) =>
        `<div class="row" data-tat="${tat}"><img src="tattoo/teardrop.png"><div class="t"><b>${label}</b><span>${tatLabel(tat, tats()[tat])}</span></div>${DOTS}</div>`,
    ).join("");
    sList.scrollTop = 0;
    sList.querySelectorAll("[data-tat]").forEach(
      (row) =>
        (row.onclick = () => {
          const tatId = row.dataset.tat;
          const options = tatOpts(tatId).map((opt) => opt[0]);
          const [, slot] = TAT_SLOTS.find((opt) => opt[0] === tatId);
          const gangFor = (gang) =>
            (
              TAT_GANGS.find((gangRow) =>
                ["fh", "cl", "cr"].some((i) => gangRow[i].some((entry) => entry[0] === gang)),
              ) || {}
            ).name;
          salonPreview({
            icon: "tattoo/teardrop.png",
            title: slot,
            lead: "Pick your ink today!",
            btn: "Get this tattoo",
            count: options.length,
            nameFor: (index) =>
              `${tatLabel(tatId, options[index])}${gangFor(options[index]) ? " · " + gangFor(options[index]) : ""} (${index + 1} of ${options.length})`,
            start: Math.max(0, options.indexOf(tats()[tatId])),
            faceFor: (index, hair, color) => {
              const tatMap = {
                ...tats(),
                [tatId]: options[index],
              };
              const cacheKey =
                "tat" +
                hair +
                color +
                JSON.stringify(tatMap) +
                JSON.stringify(state.acc) +
                state.look.beard +
                dyeKey();
              return (previewCache[cacheKey] ||= composeFace(hair, color, state.look, PG(), state.acc, {
                hair: moddedHairNum(hair),
                tats: tatMap,
              }));
            },
            onPick: (index) => {
              const current = tats()[tatId];
              state.look.tats = {
                ...tats(),
                [tatId]: options[index],
              };
              renderAvatar();
              if (options[index] !== current) {
                if (!options[index]) {
                  say("I had one of my face tattoos removed.");
                  return notice(
                    "Tattoo removed",
                    "You had one of your face tattoos lasered off.",
                    null,
                    true,
                  );
                }
                play("tattoo");
                say("I got a gang tattoo on my face.");
                notice(
                  "Fresh ink",
                  `You got a new tattoo on your face. Everyone knows where you stand now.${faceTatFame()}`,
                  null,
                  true,
                );
                gangInkArgument();
              }
            },
          });
        }),
    );
  },
  facetats: () => {
    const tats = FULL_FACE_TATS;
    salonPreview({
      icon: "tattoo/teardrop.png",
      title: "Face Tattoos",
      lead: "Pick your ink today!",
      btn: "Get this tattoo",
      count: tats.length,
      start: Math.max(
        0,
        tats.findIndex((tat) => tat[0] === (state.look.faceTat || null)),
      ),
      nameFor: (index) => `${tats[index][1]} (${index + 1} of ${tats.length})`,
      faceFor: (index, hair, color) => {
        const cacheKey =
          "ftat" + hair + color + tats[index][0] + JSON.stringify(state.acc) + state.look.beard + dyeKey();
        if (previewCache[cacheKey]) {
          return previewCache[cacheKey];
        }
        const current = state.look.faceTat;
        state.look.faceTat = tats[index][0] || undefined;
        return (previewCache[cacheKey] = composeFace(hair, color, state.look, PG(), state.acc, {
          hair: moddedHairNum(hair),
        }).finally(() => {
          state.look.faceTat = current;
        }));
      },
      onPick: (index) => {
        const before = state.look.faceTat || null;
        const pick = tats[index][0];
        if (pick) {
          state.look.faceTat = pick;
        } else {
          delete state.look.faceTat;
        }
        renderAvatar();
        if (pick !== before) {
          if (!pick) {
            say("I had my face tattoo removed.");
            return notice("Tattoo removed", "You had your face tattoo lasered off.", null, true);
          }
          play("tattoo");
          say(`I got a ${tats[index][1]} face tattoo.`);
          notice("Fresh ink", `You got a new face tattoo (${tats[index][1]}).${faceTatFame()}`, null, true);
          gangInkArgument();
        }
      },
    });
  },
  dye: () => {
    const colors = [[null, "natural"], ...SALON_COLORS.map(([entry, index]) => [index, entry])];
    salonPreview({
      icon: "salon/dye.png",
      title: "Dye Job",
      lead: "Pick a new hair color today!",
      btn: "Select this color",
      count: colors.length,
      start: Math.max(
        0,
        colors.findIndex((color) => color[0] === state.mod.color),
      ),
      faceFor: (index, hair, color2) => {
        const prevColor = state.mod.color;
        state.mod.color = colors[index][0];
        const cacheKey =
          "sdye" +
          hair +
          color2 +
          moddedHairNum(hair) +
          JSON.stringify(state.acc) +
          state.look.beard +
          dyeKey();
        const img = (previewCache[cacheKey] ||= composeFace(hair, color2, state.look, PG(), state.acc, {
          hair: moddedHairNum(hair),
        }));
        state.mod.color = prevColor;
        return img;
      },
      onPick: (index) => {
        state.mod.color = colors[index][0];
        state.dyeAge = null;
        state.dyeRevert = null;
        renderAvatar();
        const colorName = colors[index][1].toLowerCase();
        say(index === 0 ? "I dyed my hair back to its natural color." : `I dyed my hair ${colorName}.`);
        notice(
          "New look",
          index === 0 ? "You dyed your hair back to its natural color." : `You dyed your hair ${colorName}.`,
          null,
          true,
        );
      },
    });
  },
  shave: () => {
    if (state.age < 16) {
      return notice("Shave", "You don't have any facial hair to shave yet.", null, true);
    }
    if (PG() === "f") {
      return notice("Shave", "You don't have any facial hair to shave.", null, true);
    }
    salonPreview({
      icon: "salon/shave.png",
      title: "Shave",
      lead: "Pick a new facial hair style today!",
      btn: "Select this style",
      count: Array.from(
        {
          length: 14,
        },
        (beard, pick) => pick,
      ).length,
      start: state.look.beard || 0,
      faceFor: (beard, style, tone) => {
        const cacheKey =
          "shave" + style + tone + beard + moddedHairNum(style) + JSON.stringify(state.acc) + dyeKey();
        return (previewCache[cacheKey] ||= composeFace(
          style,
          tone,
          {
            ...state.look,
            beard: beard,
          },
          PG(),
          state.acc,
          {
            hair: moddedHairNum(style),
            xHair: myXHair(),
          },
        ));
      },
      onPick: (beard) => {
        state.look.beard = beard;
        renderAvatar();
        say(beard ? "I got my facial hair styled." : "I shaved off my facial hair.");
        notice(
          "Smooth",
          beard ? "You got your facial hair styled." : "You shaved off all your facial hair.",
          null,
          true,
        );
      },
    });
  },
  massage: () => {
    if (state.age < 16) {
      return notice("Massage", "You must be at least 16 to get a massage.", null, true);
    }
    const types = ["Deep Tissue", "Shiatsu", "Swedish", "Thai"];
    socSelCard({
      tag: "Salon &amp; Spa",
      icon: "salon/massage.png",
      title: "Massage",
      lead: "Get a massage today!",
      rows: [["Cost", usd(155)]],
      label: "Pick your massage:",
      opts: types,
      btn: "Get a massage",
      onGo: (index) =>
        salonPay(155, () => {
          const kind = types[index].toLowerCase();
          if (chance(0.06)) {
            fx(
              {
                Health: -6,
              },
              "",
            );
            say(`I got a ${kind} massage, but the masseuse pulled a muscle in my back.`);
            return notice(
              "Ouch",
              `Your ${kind} massage went wrong and the masseuse pulled a muscle in your back.`,
              null,
              true,
            );
          }
          fx(
            {
              Happiness: +rint(5, 10),
              Health: +rint(2, 6),
            },
            "",
          );
          say(`I got a ${kind} massage.`);
          notice("So relaxing", `You got a ${kind} massage. You feel amazing!`, null, true);
        }),
    });
  },
  nails: () => {
    const options = [
      ["Manicure", 35],
      ["Pedicure", 60],
      ["Manicure & Pedicure", 85],
    ];
    socSelCard({
      tag: "Salon &amp; Spa",
      icon: "salon/nails.png",
      title: "Nail Salon",
      lead: "Get a nail treatment today!",
      rows: options.map(([option, price]) => [option, usd(price)]),
      label: "Pick your service:",
      opts: options.map((name) => name[0]),
      btn: "Visit the nail salon",
      onGo: (index) =>
        salonPay(options[index][1], () => {
          fx(
            {
              Looks: +(index + 1),
              Happiness: +rint(2, 5),
            },
            "",
          );
          const name = options[index][0].toLowerCase();
          say(`I got a ${name} at the nail salon.`);
          notice("Nailed it", `You got a ${name} at the nail salon.`, null, true);
        }),
    });
  },
  tanning: () => {
    if (state.age < 16) {
      return notice("Tanning Salon", "You must be at least 16 to visit the tanning salon.", null, true);
    }
    const options = [
      ["Spray Tan", 35],
      ["Tanning Bed", 15],
    ];
    socSelCard({
      tag: "Salon &amp; Spa",
      icon: "salon/tanning.png",
      title: "Tanning Salon",
      lead: "Get a tanning treatment today!",
      rows: options.map(([option, price]) => [option, usd(price)]),
      label: "Pick your service:",
      opts: options.map((name) => name[0]),
      btn: "Visit the tanning salon",
      onGo: (index) =>
        salonPay(options[index][1], () => {
          if (index === 1 && chance(0.08)) {
            fx(
              {
                Health: -8,
                Looks: -2,
              },
              "",
            );
            say("I got badly burned in a tanning bed.");
            return notice("Ouch", "You fell asleep in the tanning bed and got badly burned.", null, true);
          }
          fx(
            {
              Looks: +rint(2, 4),
              Happiness: 2,
            },
            "",
          );
          const name = options[index][0].toLowerCase();
          say(`I got a ${name} at the tanning salon.`);
          notice("Sun-kissed", `You got a ${name}. You're looking golden!`, null, true);
        }),
    });
  },
  waxing: () => {
    if (state.age < 16) {
      return notice("Waxing Studio", "You must be at least 16 to get waxed.", null, true);
    }
    const options = [
      ["Full Back", 35],
      ["Chest & Back", 50],
      ['"Bro"zilian Package', 55],
      ["Face Wax", 40],
    ];
    socSelCard({
      tag: "Salon &amp; Spa",
      icon: "salon/waxing.png",
      title: "Waxing Studio",
      lead: "Get a wax treatment today!",
      rows: options.map(([option, price]) => [option, usd(price)]),
      label: "Pick your service:",
      opts: options.map((name) => name[0]),
      btn: "Get waxed",
      onGo: (index) =>
        salonPay(options[index][1], () => {
          fx(
            {
              Looks: +rint(1, 3),
              Happiness: -rint(1, 4),
            },
            "",
          );
          const phrase = [
            "got your back waxed",
            "got your chest and back waxed",
            'got the "Bro"zilian Package',
            "got your face waxed",
          ][index];
          say(`I ${phrase}.`);
          notice("That stung", `You ${phrase}. It hurt, but you look great!`, null, true);
        }),
    });
  },
};
// =================================================================================================
// 5. ACCESSORIES
// =================================================================================================
const accModOnly = (kind) => (kind === "scar" || kind === "patch") && !modFlag("allAccessories");
const ACC_CATS = [
  ["eyewear", "1f576-fe0f", "Eyewear", "Put on some eyewear", "Pick out some eyewear today!"],
  ["scar", "1fa79", "Scars", "Get a scar on your face", "Pick out a scar today!"],
  ["patch", "2620-fe0f", "Eye Patch", "Put on an eye patch", "Pick out an eye patch today!"],
  ["headwear", "1f9e2", "Headwear", "Put on some headwear", "Pick out some headwear today!"],
  ["mask", "1f383", "Mask", "Put on a halloween mask", "Pick out a halloween mask today!"],
];
function openAccessories() {
  if (noAccLife() && !isOldEra()) {
    return notice(
      "Not available",
      isOldEra()
        ? "Accessories aren't available in the 1800s."
        : "Accessories aren't available while you're in the cartel or the mafia.",
      null,
      true,
    );
  }
  sTitle.textContent = "ACCESSORIES";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML =
    ACC_CATS.map(([category, disabled, worn, hint], catKey) => {
      if (category === "mask" && !phoneEl.classList.contains("halloween")) {
        return "";
      }
      if (isOldEra() && category !== "headwear") {
        return "";
      }
      if (accModOnly(category)) {
        return `<div class="row dis" data-cat="${catKey}"><img src="emoji/${disabled}.png"><div class="t"><b>${worn}</b><span>${hint}</span></div></div>`;
      }
      const wornItem =
        state.acc[category] && ACCESSORIES[category].find((item) => item.id === state.acc[category]);
      return `<div class="row" data-cat="${catKey}"><img src="emoji/${disabled}.png"><div class="t"><b>${worn}</b><span>${wornItem ? "Wearing: " + wornItem.name : hint}</span></div>${DOTS}</div>`;
    }).join("") +
    (mods.modHair || mods.modSkin
      ? `<div class="row" id="accMod"><img src="emoji/${mods.modHair ? "2699-fe0f" : "270b"}.png"><div class="t"><b>${modLooksName()}</b><span>${mods.modHair ? (HAIR_FX.find((pair) => pair[0] === state.mod.effect) || [, "Normal"])[1] + " · " + (state.mod.style == null ? "own hair" : "style " + (state.mod.style + 1)) : "Eyes & skin"}</span></div>${CHEV}</div>`
      : "");
  sList.querySelectorAll("[data-cat]").forEach(
    (row) =>
      (row.onclick = () => {
        const [cat, , catName] = ACC_CATS[+row.dataset.cat];
        if (accModOnly(cat)) {
          return notice(
            "Error",
            `${catName} are only available with the Unlock All Hats & Sunglasses mod enabled.`,
            null,
            true,
          );
        }
        accessoryPicker(+row.dataset.cat);
      }),
  );
  const modButton = document.getElementById("accMod");
  if (modButton) {
    modButton.onclick = () => openModHair(openAccessories);
  }
}
const previewCache = {};
const FREE_ACC = {
  headwear: (id) => /^cowboy\d+$/.test(id.id),
  eyewear: () => false,
};
const accUnlocked = (id, callback) => mods.allAccessories || !FREE_ACC[id] || FREE_ACC[id](callback);
function accessoryPicker(catKey) {
  const [catId, catLabel, catLower, , catNote] = ACC_CATS[catKey];
  const items = [
    {
      id: null,
      name: "",
    },
    ...ACCESSORIES[catId].filter(
      (item) =>
        (!isOldEra() || /^cowboy\d+$/.test(item.id)) &&
        (mods.allAccessories || !FREE_ACC[catId] || accUnlocked(catId, item)),
    ),
  ];
  let start = Math.max(
    0,
    items.findIndex((entry) => entry.id === state.acc[catId]),
  );
  ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Accessories</div>\n      <h4><img src="emoji/${catLabel}.png" alt=""><span>${catLower}</span></h4>\n      <div class="lead">${catNote}</div>\n      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>\n      <div class="acc-name" id="accName"></div>\n      <button class="jm-apply ev-btn" id="accPick">Select this look</button>`;
  const ctx = document.getElementById("accCv").getContext("2d");
  const happy = state.stats.Happiness;
  const mood = happy < 25 ? "sad" : happy < 40 ? "angry" : "happy";
  const stageNo = stage(state.age);
  const refresh = () => {
    const hair = moddedHairNum(stageNo);
    const picked = items[start];
    const nextAcc = {
      ...state.acc,
      [catId]: picked.id,
    };
    const cacheKey = stageNo + mood + state.look.beard + JSON.stringify(nextAcc) + dyeKey() + "|" + hair;
    document.getElementById("accName").textContent = picked.id ? picked.name : `No ${catLower.toLowerCase()}`;
    (previewCache[cacheKey] ||= composeFace(
      stageNo,
      mood,
      state.look,
      PG(),
      nextAcc,
      hair
        ? {
            hair: hair,
          }
        : {},
    )).then((img) => {
      if (items[start] === picked) {
        ctx.clearRect(0, 0, 250, 250);
        ctx.drawImage(img, 0, 0);
      }
    });
  };
  const onlyNone = () => items.length < 2;
  document.getElementById("accL").onclick = () => {
    if (!onlyNone()) {
      start = (start - 1 + items.length) % items.length;
      play("choice");
      refresh();
    }
  };
  document.getElementById("accR").onclick = () => {
    if (!onlyNone()) {
      start = (start + 1) % items.length;
      play("choice");
      refresh();
    }
  };
  document.getElementById("propX").onclick = () => evWrap.classList.remove("open");
  document.getElementById("accPick").onclick = () => {
    if (!items[start].id || !!accUnlocked(catId, items[start])) {
      state.acc[catId] = items[start].id;
      evWrap.classList.remove("open");
      if (items[start].id) {
        log.lastElementChild.insertAdjacentHTML(
          "beforeend",
          `<p>${catId === "scar" ? "I got a scar on my face." : catId === "patch" ? "I started wearing an eye patch." : `I started wearing ${catId === "eyewear" ? "" : "a "}${items[start].name.toLowerCase()}.`}</p>`,
        );
      }
      renderAvatar();
      openAccessories();
    }
  };
  refresh();
  evWrap.classList.add("open");
}
// =================================================================================================
// 6. SCREEN AND TAB CLICKS
// =================================================================================================
document.querySelectorAll(".tab[data-tab]").forEach((old) => {
  const fresh = old.cloneNode(true);
  old.replaceWith(fresh);
  fresh.addEventListener("click", (event) => {
    if (state.prison) {
      event.stopImmediatePropagation();
      if (fresh.dataset.tab === "Occupation") {
        openPrison();
      }
    }
  });
  fresh.onclick =
    fresh.dataset.tab === "Occupation"
      ? () =>
          state.school
            ? is2018()
              ? school2018Card()
              : openSchool()
            : state.expelled
              ? eduCard({
                  icon: "1f97e",
                  title: "Expelled",
                  lead: `You were expelled from ${state.expelled.from}. You'll start at a new school next year.`,
                  rows: [["Back At School", "Next year"]],
                })
              : state.age < 6
                ? openProfile()
                : openOccupation()
      : fresh.dataset.tab === "Activities"
        ? () => window.openActivities()
        : fresh.dataset.tab === "Relationships"
          ? () => window.openRelationships()
          : fresh.dataset.tab === "Assets"
            ? () => window.openAssets()
            : () => openPlaceholder(fresh.dataset.tab);
});
(() => {
  const nav = document.querySelector(".nav");
  const panel = document.createElement("div");
  panel.className = "back-tab";
  panel.innerHTML = "<i></i><span>Back</span>";
  nav.append(panel);
  let closing = null;
  let wasOpen = screen.classList.contains("open");
  const closePanel = () => panel.classList.remove("on");
  /* [mod] Back remembers the exact screen: we keep the trail of rows you tapped to get from the tab root to the
     sub-screen you were on (Activities > Salon & Spa...), and replay it when you press Back. Only taps that
     changed the screen title count, so buy/toggle rows that re-render the same screen are never replayed. */
  const trail = [];
  const CANDS = ".row,[data-act],[data-mb],button,[role=button]";
  const rowTxt = (row) => ((row.querySelector(".t b") || row).textContent || "").trim().slice(0, 80);
  let pend = null;
  let replaying = false;
  const findRow = (label) => {
    const all = [...sList.querySelectorAll(CANDS)];
    const hasDs = Object.keys(label.ds).length > 0;
    const key = JSON.stringify(label.ds);
    const pool = hasDs
      ? all.filter(
          (row) =>
            JSON.stringify({
              ...row.dataset,
            }) === key,
        )
      : all;
    return (
      pool.find((row) => rowTxt(row) === label.txt) ||
      (hasDs ? pool[0] : null) ||
      all.find((row) => rowTxt(row) === label.txt) ||
      null
    );
  };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const replay = async (steps) => {
    for (const stat of steps) {
      let button = null;
      for (let tries = 0; tries < 20 && !button; tries++) {
        await wait(50);
        if (screen.classList.contains("open")) {
          button = findRow(stat);
        }
      }
      if (!button || button.classList.contains("dis")) {
        return;
      }
      const before = sTitle.textContent;
      button.click();
      for (let retries = 0; retries < 15 && sTitle.textContent === before; retries++) {
        await wait(40);
      }
    }
  };
  sList.addEventListener(
    "click",
    (click) => {
      if (replaying) {
        return;
      }
      const row = click.target.closest(CANDS);
      if (row && sList.contains(row)) {
        pend = {
          loc: {
            ds: {
              ...row.dataset,
            },
            txt: rowTxt(row),
          },
          title: sTitle.textContent,
          t: Date.now(),
        };
      }
    },
    true,
  );
  sBack.addEventListener(
    "click",
    () => {
      if (!replaying) {
        pend = {
          back: true,
          title: sTitle.textContent,
          t: Date.now(),
        };
      }
    },
    true,
  );
  new MutationObserver(() => {
    if (replaying || !pend || !screen.classList.contains("open")) {
      return;
    }
    const pending = pend;
    pend = null;
    if (!(Date.now() - pending.t > 1500) && sTitle.textContent !== pending.title) {
      if (pending.back) {
        trail.pop();
      } else {
        trail.push(pending.loc);
      }
    }
  }).observe(sList, {
    childList: true,
  });
  nav.addEventListener(
    "click",
    (click) => {
      const tab = click.target.closest(".tab[data-tab]");
      if (tab) {
        closing = tab.dataset.tab;
        if (!replaying) {
          trail.length = 0;
        }
        closePanel();
      }
    },
    true,
  );
  document.addEventListener(
    "click",
    (click) => {
      if (click.target.closest("#ageBtn,.week-btn,.minus")) {
        closePanel();
        closing = null;
        trail.length = 0;
      }
    },
    true,
  );
  new MutationObserver(() => {
    const isOpen = screen.classList.contains("open");
    if (isOpen) {
      closePanel();
    } else if (wasOpen && closing) {
      (() => {
        const activities = nav.querySelector('.tab[data-tab="Activities"]');
        if (!closing || !activities || state.dead) {
          return;
        }
        const left = Math.max(0, activities.offsetLeft + activities.offsetWidth - 112);
        panel.style.left = `${left}px`;
        panel.classList.remove("on");
        panel.offsetWidth;
        panel.classList.add("on");
      })();
    }
    wasOpen = isOpen;
  }).observe(screen, {
    attributes: true,
    attributeFilter: ["class"],
  });
  panel.onclick = () => {
    if (!closing) {
      return;
    }
    play("choice");
    closePanel();
    const target = nav.querySelector(`.tab[data-tab="${closing}"]`);
    if (!target) {
      return;
    }
    const steps = trail.slice();
    replaying = true;
    target.click();
    replay(steps).finally(() => (replaying = false));
  };
})();
const _renderAvatar = renderAvatar;
// =================================================================================================
// 7. JOB LINE RENDERING AND WHO YOU KNOW
// =================================================================================================
function renderJobLine() {
  const age = state.age;
  const emoji = (code) => `emoji/${code}.png`;
  const [src, text] = state.prison
    ? [
        "prison/sentence.png",
        state.prison.death ? "Death Row Inmate" : state.prison.juv ? "Juvenile Delinquent" : "Prisoner",
      ]
    : state.royal && !state.royal.abdicated
      ? [ROY_RANKS[state.royal.rank].ico, state.royal.title]
      : state.job && isOldEra() && MIL_RANKS[state.job.c]
        ? [milLogo(state.job.c), state.job.t]
        : state.job && mods.militaryExpanded && MIL_RANKS[state.job.c]
          ? [rankInsignia(state.job), mosRole(state.job) || state.job.t]
          : state.uni
            ? ["emoji/1f393.png", "University Student"]
            : !state.job && state.retired
              ? ["occ/job-retire.png", "Retired"]
              : state.job
                ? [state.job.icon || jobIcon(state.job), state.job.t]
                : state.school && state.school.college
                  ? ["school/apple.png", `${state.school.level} Student`]
                  : age < 6
                    ? ["kid/baby-bottle.png", "Infant"]
                    : age < 18 && !state.school && state.poor && state.poor.noSchool
                      ? [emoji("1f3e0"), "Not in School"]
                      : age < 11
                        ? ["school/apple.png", "Elementary School Student"]
                        : age < 14
                          ? ["school/apple.png", "Middle School Student"]
                          : age < 18
                            ? ["school/apple.png", "High School Student"]
                            : state.money > 1000000
                              ? [emoji("1f4b0"), "Independently Wealthy"]
                              : [emoji("1f62c"), "Unemployed"];
  document.querySelectorAll("#pjobIco").forEach((img) => {
    if (!img.src.endsWith(src)) {
      img.src = src;
    }
  });
  document.querySelectorAll("#pjob").forEach((label) => (label.textContent = text));
  updateDockTab();
}
renderAvatar = function () {
  _renderAvatar();
  renderJobLine();
};
renderJobLine();
// =================================================================================================
// 8. LIFE EVENTS, YEARLY LIFE AND TAXES
// =================================================================================================
const LIFE_G = {
  friend: () => {
    const present = (state.friends || []).filter((friend) => !friend.away);
    if (present.length) {
      return any(present);
    } else {
      return null;
    }
  },
  partner: () => {
    const lover = (state.lovers || []).find((candidate) => candidate.main);
    if (lover) {
      lover.title = loverTitle(lover).toLowerCase();
      return lover;
    } else {
      return null;
    }
  },
  classmate: () => {
    const school = state.school;
    if (school && !school.college && school.classmates && school.classmates.length) {
      return any(school.classmates);
    } else {
      return null;
    }
  },
  boss: () => {
    const job = state.job;
    if (!job || isMil()) {
      return null;
    }
    const gender = (job.boss && job.boss.g) || (chance(0.5) ? "m" : "f");
    job.boss ||= {
      first: uname(gender),
      g: gender,
      rel: rint(35, 75),
    };
    job.boss.emp = job.emp;
    return job.boss;
  },
  casting: () =>
    (state.job && /actor|actress|singer|musician|dancer|model|performer/i.test(state.job.t)) ||
    (state.school && state.school.club && /drama|theater|choir|band/i.test(state.school.club.id)) ||
    chance(0.15)
      ? {
          first: "The casting director",
          g: "f",
          rel: 50,
          role: any(["a TV commercial", "the school play", "a movie", "a music video", "a stage musical"]),
        }
      : null,
  anyone: () => {
    const people = [
      ...((state.school && state.school.classmates) || []),
      ...((state.job && state.job.coworkers) || []),
      ...(state.friends || []),
    ];
    if (people.length) {
      return any(people);
    } else {
      return null;
    }
  },
};
const LIFE_NAMES = {
  happiness: "Happiness",
  health: "Health",
  looks: "Looks",
  smarts: "Smarts",
  confidence: "Confidence",
  stress: "Stress",
  relationship: "Relationship",
  perf: "Job Performance",
  money: "Money",
};
const lifeChanges = (changes) => {
  const parts = Object.entries(changes).filter(([, value]) => value);
  if (parts.length) {
    return `<table class="nt">${parts.map(([key, amount]) => `<tr><td><b>${LIFE_NAMES[key] || key}:</b> ${key === "money" ? (amount > 0 ? "+" : "-") + usd(Math.abs(amount)) : (amount > 0 ? "+" : "") + amount}</td></tr>`).join("")}</table>`;
  } else {
    return "";
  }
};
const firstPerson = (text) =>
  text
    .replace(/\bYou were\b/g, "I was")
    .replace(/\byou were\b/g, "I was")
    .replace(/\bYou are\b/g, "I am")
    .replace(/\byou are\b/g, "I am")
    .replace(/\bYou'll\b/g, "I'll")
    .replace(/\bYou're\b/g, "I'm")
    .replace(/\bYour\b/g, "My")
    .replace(/\byour\b/g, "my")
    .replace(/\bYou\b/g, "I")
    .replace(/(\w) you\b/g, "$1 me")
    .replace(/\byou\b/g, "I");
function runLifeEvent(extra) {
  if (state.dead || !window.LifeEvents) {
    return;
  }
  const picked = LifeEvents.begin(state, LIFE_G, Math.random, extra);
  if (!picked) {
    return;
  }
  const { event: event, npc: npc } = picked;
  renderStats();
  const names = event.choices(npc).map((choice) => choice[0]);
  jCard({
    tag: "Life",
    ...(npc.look
      ? {
          person: {
            name: npc.last ? `${npc.first} ${npc.last}` : npc.first,
            look: npc.look,
            g: npc.g,
            age: npc.age ?? state.age,
            mood: "angry",
          },
        }
      : {}),
    iconSrc: event.icon,
    title: event.title,
    lead: `${event.text(npc)}<br><br>What will you do?`,
    surprise: true,
    choices: names.map((choiceId, npcArg) => [
      choiceId,
      () => {
        const result = LifeEvents.choose(state, picked, npcArg);
        if (result) {
          renderStats();
          say(firstPerson(result.text));
          notice(event.title, result.text, null, true);
        }
      },
    ]),
  });
}
function lifeYear() {
  if (state.dead || !window.LifeEvents) {
    return;
  }
  const mind = LifeEvents.mind(state);
  LifeEvents.tickConditions(state, state.birthYear + state.age, (line) => say(firstPerson(line)));
  if (mind.stress > 70) {
    state.stats.Health = clamp(state.stats.Health - rint(1, 3));
    state.stats.Happiness = clamp(state.stats.Happiness - rint(1, 3));
  }
  mind.stress = clamp(mind.stress - rint(3, 8));
  mind.confidence = clamp(Math.round(mind.confidence + (55 - mind.confidence) * 0.1));
  if (!state.prison && state.age >= 8 && chance(0.15)) {
    queuePopup(() => runLifeEvent());
  }
}
document.getElementById("ageBtn").addEventListener("click", () => setTimeout(lifeYear, 150));
const TIP_JOBS =
  /waiter|waitress|bartender|server|barista|valet|delivery|busser|host|hairstylist|barber|bellhop|dancer|taxi|driver/i;
const COMMISSION_JOBS = /sales|real estate|agent|broker|recruiter|loan officer/i;
function taxJobs() {
  const job = state.job;
  const out = [];
  if (job) {
    const pay = job.pay;
    const hours = job.hours ?? 40;
    const perf = job.perf ?? 50;
    const months = job.payYears ? 12 : (job.startMonths ?? 12);
    const fraction = months / 12;
    out.push({
      title: job.t,
      annualSalary: pay,
      months: months,
      overtime: hours > 40 ? Math.round((hours - 40) * 50 * (pay / 2000) * 1.5 * fraction) : 0,
      tips: TIP_JOBS.test(job.t) ? Math.round(((pay * rint(10, 25)) / 100) * fraction) : 0,
      commission: COMMISSION_JOBS.test(job.t) ? Math.round(((pay * perf) / 400) * fraction) : 0,
      bonus: perf >= 85 && chance(0.5) ? Math.round((pay * rint(5, 15)) / 100) : 0,
    });
  } else if (state.retired && state.retired.pension && !state.prison) {
    out.push({
      title: "Pension",
      annualSalary: state.retired.pension,
      payType: "pension",
    });
  }
  const partJob = state.partJob;
  if (partJob && !state.prison) {
    out.push({
      title: partJob.t,
      annualSalary: partJob.pay,
      months: partJob.payYears ? 12 : (partJob.startMonths ?? 12),
      tips: TIP_JOBS.test(partJob.t) ? Math.round((partJob.pay * rint(10, 25)) / 100) : 0,
    });
  }
  return out;
}
function taxCard() {
  const job = state.job;
  const engine = window.BitLifeTaxEngine;
  if (!job || !engine) {
    return;
  }
  const kids = (state.family || []).filter(
    (kid) => kid.kind === "child" && !kid.dead && relAge(kid) < 17,
  ).length;
  const tax = engine.calculate({
    country: state.country,
    usState: engine.stateFor(state.city),
    kids: kids,
    jobs: [
      {
        title: job.t,
        annualSalary: job.pay,
      },
    ],
    pretax: state.country === "us" && job.pay > 20000 ? engine.PROFILES.us.healthPremium : 0,
  });
  const history = (state.taxHistory || []).slice(-5).reverse();
  const rows = [
    ["Annual Salary", usd(tax.gross)],
    ["Income Tax", `-${usd(tax.incomeTax)}`],
    ...(tax.regionalName
      ? [[tax.usState ? `State Tax (${tax.usState})` : tax.regionalName, `-${usd(tax.regionalTax)}`]]
      : []),
    ...tax.payrollLines.filter((entry) => entry.amount).map((item) => [item.name, `-${usd(item.amount)}`]),
    ...(tax.pretax ? [["Health Insurance", `-${usd(tax.pretax)}`]] : []),
    ...(tax.credits ? [["Child Tax Credit", `+${usd(tax.credits)}`]] : []),
    ["Take-Home Pay", `<b>${usd(tax.net)}</b>`],
    ["Effective Tax Rate", `${(tax.effective * 100).toFixed(1)}%`],
  ];
  jCard({
    tag: "Job",
    iconSrc: "emoji/1f9fe.png",
    title: "Taxes",
    close: true,
    lead: `Your estimated yearly paycheck as ${/^[aeiou]/i.test(job.t) ? "an" : "a"} ${job.t} in ${(COUNTRIES[state.country] || ["your country"])[0]}, before any tips, overtime or bonuses.${history.length ? `<br><br><b>Past years</b><br>${history.map((row) => `Age ${row.age}: earned ${usd(row.gross)}, paid ${usd(row.tax)}, kept ${usd(row.net)}`).join("<br>")}` : ""}`,
    rows: rows,
  });
}
function payAnnualIncome() {
  const jobs = taxJobs();
  if (!jobs.length || !window.BitLifeTaxEngine) {
    return;
  }
  const kids = (state.family || []).filter(
    (kid) => kid.kind === "child" && !kid.dead && relAge(kid) < 17,
  ).length;
  const input = {
    country: state.country,
    city: state.city,
    age: state.age,
    money: state.money,
    jobs: jobs,
    taxHistory: (state.taxHistory ||= []),
  };
  const settled = BitLifeTaxEngine.settleAnnualJobPay(input, state.birthYear + state.age, {
    pretax:
      state.country === "us" && state.job && state.job.pay > 20000
        ? BitLifeTaxEngine.PROFILES.us.healthPremium
        : 0,
    kids: kids,
  });
  if (settled.skipped) {
    return;
  }
  const employer = state.job ? state.job.emp || state.job.c || state.job.t : "EMPLOYER";
  if (txNote !== undefined) {
    txNote = {
      memo: "payroll",
      type: "Payroll",
      desc: `DIRECT DEP ${String(employer)
        .toUpperCase()
        .replace(/[^A-Z0-9 ]/g, "")
        .slice(0, 18)} PAYROLL`,
    };
  }
  const gained = input.money - state.money;
  const weekPaid = state.weekPaid;
  state.money = input.money;
  state.lastTax = settled;
  if (weekPaid && weekPaid.age === state.age - 1 && weekPaid.net > 0) {
    state.money -= Math.min(weekPaid.net, Math.max(0, gained));
  }
  state.weekPaid = null;
  if (state.job) {
    state.job.payYears = (state.job.payYears || 0) + 1;
  }
  if (state.partJob) {
    state.partJob.payYears = (state.partJob.payYears || 0) + 1;
  }
  if (state.era !== "1800s") {
    [state.job, state.partJob].forEach((job) => {
      if (job && job.pay > 0) {
        job.pay = Math.round(job.pay * 1.03 * 100) / 100;
      }
    });
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    payAnnualIncome();
  }
  renderStats();
  renderAvatar();
});
// =================================================================================================
// 9. SHARED EVENT HELPERS: PEOPLE, EFFECTS AND CHANCE
// =================================================================================================
const LAST = NAME_POOL.last;
const rnd = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
const any = (list) => list[Math.floor(Math.random() * list.length)];
function person(minAge, maxAge) {
  const gender = Math.random() < 0.5 ? "m" : "f";
  const age = rnd(minAge, maxAge);
  return {
    g: gender,
    age: age,
    av:
      age < 4
        ? "1f476"
        : age < 13
          ? gender === "m"
            ? "1f466"
            : "1f467"
          : age < 60
            ? gender === "m"
              ? "1f468"
              : "1f469"
            : gender === "m"
              ? "1f474"
              : "1f475",
    look: randomLook(gender, age),
    first: uname(gender),
    name: "",
    he: gender === "m" ? "he" : "she",
    him: gender === "m" ? "him" : "her",
    kid: age < 13 ? (gender === "m" ? "boy" : "girl") : gender === "m" ? "man" : "woman",
    get full() {
      return this.first + " " + this.last;
    },
    last: any(LAST),
    looks: rnd(5, 100),
    smarts: rnd(5, 100),
    crazy: rnd(5, 100),
  };
}
function fx(effects, key) {
  for (const fxKey in effects) {
    if (fxKey === "money") {
      state.money = Math.max(
        0,
        isOldEra() ? cents(state.money + eraCash(effects[fxKey] / 100)) : state.money + effects[fxKey],
      );
    } else {
      state.stats[fxKey] = clamp(state.stats[fxKey] + effects[fxKey]);
    }
  }
  renderStats();
  return key;
}
// [mod] window.rollHook lets the Mod Menu change how rolls come out; without it this is unchanged
const chance = (odds) => (window.rollHook ? window.rollHook(odds) : Math.random() < odds);
const personCard = (who) => ({
  who: who.full,
  av: who.av,
  person: who,
  table: [
    ["Name", who.full],
    ["Gender", who.g === "m" ? "Male" : "Female"],
    ["Age", who.age],
  ],
  bars: [
    ["Looks", who.looks],
    ["Smarts", who.smarts],
    ["Craziness", who.crazy, "o"],
  ],
});
// =================================================================================================
// 10. EVENT LIST
// =================================================================================================
const EVENTS = [
  {
    min: 2,
    max: 12,
    kind: "Friend",
    make() {
      const kid = person(Math.max(2, state.age - 1), state.age + 1);
      return {
        ...personCard(kid),
        icon: "1f917",
        title: "New Friend",
        desc: `A little ${kid.kid} named ${kid.first} wants to become your friend.`,
        choices: [
          [
            `Become friends with ${kid.him}`,
            () => {
              addFriend(kid, rint(55, 80));
              return fx(
                {
                  Happiness: 6,
                },
                `I became friends with ${kid.full}.`,
              );
            },
          ],
          [
            `Reject ${kid.him}`,
            () =>
              fx(
                {
                  Happiness: -1,
                },
                `I rejected ${kid.first}'s friendship.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 2,
    max: 6,
    kind: "Playtime",
    make() {
      const child = person(2, 6);
      return {
        who: child.full,
        av: child.av,
        person: child,
        icon: "1f9f8",
        title: "Toy Trouble",
        desc: `${child.first} is playing with a toy you really want.`,
        choices: [
          [
            "Ask nicely to share",
            () =>
              chance(0.6)
                ? fx(
                    {
                      Happiness: 4,
                    },
                    `${child.first} shared the toy with me.`,
                  )
                : fx(
                    {
                      Happiness: -3,
                    },
                    `${child.first} refused to share.`,
                  ),
          ],
          [
            "Snatch it",
            () =>
              fx(
                {
                  Happiness: 2,
                  Looks: -1,
                },
                `I snatched a toy from ${child.first}. ${child.he[0].toUpperCase() + child.he.slice(1)} cried.`,
              ),
          ],
          [
            "Throw a tantrum",
            () =>
              fx(
                {
                  Happiness: -4,
                },
                "I threw a tantrum in front of everyone.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 4,
    max: 10,
    kind: "Stranger",
    make() {
      person(35, 60);
      return {
        who: "Stranger",
        av: "1f9d4",
        icon: "1f36d",
        title: "Free Candy",
        desc: "A creepy stranger in a van offers you free candy.",
        choices: [
          [
            "Take the candy",
            () =>
              fx(
                {
                  Health: -6,
                  Happiness: -8,
                },
                "I took candy from a stranger. It tasted weird and I felt sick.",
              ),
          ],
          [
            "Run away",
            () =>
              fx(
                {
                  Happiness: 2,
                },
                "I ran away from a creepy stranger.",
              ),
          ],
          [
            "Tell my parents",
            () =>
              fx(
                {
                  Smarts: 2,
                },
                "I told my parents about a creepy stranger. They called the police.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 6,
    max: 15,
    kind: "Bully",
    make() {
      const stranger = person(state.age, state.age + 2);
      stranger.crazy = rnd(60, 100);
      return {
        ...personCard(stranger),
        iconSrc: "found/hand-fist.png",
        title: "Bully",
        desc: `${stranger.first} cornered you and demanded your lunch money.`,
        choices: [
          [
            "Hand it over",
            () =>
              fx(
                {
                  Happiness: -6,
                },
                `I gave my lunch money to the bully, ${stranger.first}.`,
              ),
          ],
          [
            "Fight back",
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 8,
                    },
                    `I beat up the bully, ${stranger.first}!`,
                  )
                : fx(
                    {
                      Health: -10,
                      Looks: -3,
                    },
                    `${stranger.first} beat me up.`,
                  ),
          ],
          [
            "Tell a teacher",
            () =>
              fx(
                {
                  Happiness: 1,
                },
                `I reported ${stranger.first} to a teacher.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 5,
    max: 85,
    kind: "Animal",
    make: () => ({
      who: "Stray Puppy",
      av: "1f436",
      icon: "1f436",
      title: "Lost Puppy",
      desc: "A scruffy, lost puppy is following you home.",
      choices: [
        [
          "Keep it",
          () =>
            fx(
              {
                Happiness: 10,
              },
              "I adopted a stray puppy and named it Biscuit.",
            ),
        ],
        [
          "Take it to a shelter",
          () =>
            fx(
              {
                Happiness: 3,
              },
              "I brought a lost puppy to the animal shelter.",
            ),
        ],
        [
          "Shoo it away",
          () =>
            fx(
              {
                Happiness: -3,
              },
              "I shooed away a lost puppy.",
            ),
        ],
      ],
    }),
  },
  {
    min: 3,
    max: 10,
    kind: "Treat",
    make: () => ({
      who: "Ice Cream Truck",
      av: "1f368",
      icon: "1f368",
      title: "Ice Cream Truck",
      desc: "The ice cream truck is driving down your street!",
      choices: [
        [
          "Beg for ice cream",
          () =>
            chance(0.6)
              ? fx(
                  {
                    Happiness: 6,
                  },
                  "My parents bought me ice cream!",
                )
              : fx(
                  {
                    Happiness: -4,
                  },
                  "My parents said no to ice cream.",
                ),
        ],
        [
          "Chase the truck",
          () =>
            fx(
              {
                Health: 2,
                Happiness: 2,
              },
              "I chased the ice cream truck down the street.",
            ),
        ],
      ],
    }),
  },
  {
    min: 7,
    max: 12,
    kind: "School",
    make: () => ({
      who: "Your Teacher",
      av: "1f469",
      icon: "1f4da",
      title: "Spelling Bee",
      desc: "Your school is holding a spelling bee. Do you want to compete?",
      choices: [
        [
          "Compete",
          () =>
            state.stats.Smarts > 55 && chance(0.6)
              ? fx(
                  {
                    Happiness: 10,
                    Smarts: 3,
                  },
                  "I won the school spelling bee!",
                )
              : fx(
                  {
                    Happiness: -5,
                  },
                  "I was eliminated from the spelling bee in the first round.",
                ),
        ],
        ["Sit this one out", () => "I skipped the spelling bee."],
      ],
    }),
  },
  {
    min: 8,
    max: 17,
    kind: "Classmate",
    make() {
      const peer = person(state.age, state.age);
      return {
        ...personCard(peer),
        icon: "1f4da",
        title: "Copy Homework",
        desc: `Your classmate ${peer.first} wants to copy your homework.`,
        choices: [
          [
            "Let them copy",
            () =>
              chance(0.25)
                ? fx(
                    {
                      Happiness: -6,
                    },
                    `We got caught copying homework. ${peer.first} and I got detention.`,
                  )
                : fx(
                    {
                      Happiness: 3,
                    },
                    `I let ${peer.first} copy my homework.`,
                  ),
          ],
          [
            "Refuse",
            () =>
              fx(
                {
                  Smarts: 1,
                },
                `I refused to let ${peer.first} copy my homework.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 12,
    max: 17,
    kind: "Crush",
    make() {
      const date = person(state.age, state.age + 1);
      date.looks = rnd(50, 100);
      return {
        ...personCard(date),
        icon: "1f48c",
        title: "Secret Admirer",
        desc: `${date.first} slipped a note into your locker saying ${date.he} likes you.`,
        choices: [
          [
            `Ask ${date.him} out`,
            () =>
              chance(
                romanceOdds(date, {
                  base: 0.7,
                  rel: 70,
                }),
              )
                ? fx(
                    {
                      Happiness: 12,
                    },
                    `I started dating ${date.full}.`,
                  )
                : fx(
                    {
                      Happiness: -8,
                    },
                    `${date.first} said it was a prank.`,
                  ),
          ],
          ["Ignore the note", () => "I ignored a love note."],
        ],
      };
    },
  },
  {
    min: 13,
    max: 30,
    kind: "Peer Pressure",
    make() {
      const stranger = person(state.age, state.age + 3);
      stranger.crazy = rnd(50, 100);
      return {
        ...personCard(stranger),
        icon: "1f6ac",
        title: "Cigarette",
        desc: `${stranger.first} offers you a cigarette ${state.school && !state.school.college ? "behind the gym" : state.school ? "outside the campus library" : state.job ? "on a smoke break at work" : any(["outside a bar", "at a party", "at the bus stop", "in a parking lot"])}.`,
        choices: [
          [
            "Smoke it",
            () =>
              fx(
                {
                  Health: -5,
                  Happiness: 2,
                },
                `I smoked a cigarette with ${stranger.first}.`,
              ),
          ],
          [
            "No thanks",
            () =>
              fx(
                {
                  Health: 1,
                },
                `I turned down a cigarette from ${stranger.first}.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 14,
    max: 25,
    kind: "Party",
    make() {
      const pal = person(state.age, state.age + 2);
      return {
        ...personCard(pal),
        icon: "1f389",
        title: "House Party",
        desc: `${pal.first} is throwing a huge party while ${pal.he === "he" ? "his" : "her"} parents are away.`,
        choices: [
          [
            "Go to the party",
            () =>
              chance(0.2)
                ? fx(
                    {
                      Happiness: -5,
                    },
                    "The cops busted the party. I ran home.",
                  )
                : fx(
                    {
                      Happiness: 10,
                    },
                    `I went to ${pal.first}'s party and had a blast.`,
                  ),
          ],
          [
            "Stay home",
            () =>
              fx(
                {
                  Smarts: 1,
                },
                "I stayed home instead of partying.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 28,
    kind: "Peer Pressure",
    make() {
      const stranger = person(state.age, state.age + 3);
      return {
        ...personCard(stranger),
        icon: "1f37a",
        title: "Shotgun a Beer",
        desc: `${stranger.first} dares you to shotgun a beer.`,
        choices: [
          [
            "Chug it",
            () =>
              fx(
                {
                  Health: -3,
                  Happiness: 5,
                },
                `I shotgunned a beer on a dare from ${stranger.first}.`,
              ),
          ],
          ["Decline", () => "I declined a beer."],
        ],
      };
    },
  },
  {
    min: 8,
    max: 95,
    kind: "Found Item",
    make() {
      const cash = rnd(20, 400);
      return {
        who: "A Wallet",
        av: "1f45b",
        icon: "1f45b",
        title: "Found Wallet",
        desc: `You found a wallet on the sidewalk with ${cur()}${cash} inside.`,
        choices: [
          [
            "Keep the cash",
            () =>
              fx(
                {
                  money: +cash,
                  Happiness: 3,
                },
                `I kept ${cur()}${cash} from a wallet I found.`,
              ),
          ],
          [
            "Return it",
            () =>
              fx(
                {
                  Happiness: 6,
                },
                "I returned a lost wallet to its owner. They thanked me.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 60,
    kind: "Romance",
    make() {
      const relative = person(Math.max(18, state.age - 5), state.age + 5);
      return {
        ...personCard(relative),
        icon: "1f48c",
        title: "Date Request",
        desc: `${relative.first} asked for your number at the coffee shop.`,
        choices: [
          [
            "Give my number",
            () =>
              chance(0.75)
                ? fx(
                    {
                      Happiness: 10,
                    },
                    `I went on a date with ${relative.full}.`,
                  )
                : fx(
                    {
                      Happiness: -3,
                    },
                    `${relative.first} never called me.`,
                  ),
          ],
          [`Reject ${relative.him}`, () => `I rejected ${relative.first}.`],
        ],
      };
    },
  },
  {
    min: 18,
    max: 85,
    kind: "Car Trouble",
    make() {
      const repair = rnd(200, 1500);
      return {
        who: "Mechanic",
        av: "1f468",
        icon: "1f697",
        title: "Breakdown",
        desc: `Your car broke down on the highway. A mechanic quotes ${cur()}${repair} for repairs.`,
        choices: [
          [
            `Pay ${cur()}${repair}`,
            () =>
              state.money >= repair
                ? fx(
                    {
                      money: -repair,
                    },
                    `I paid ${cur()}${repair} to fix my car.`,
                  )
                : fx(
                    {
                      Happiness: -6,
                    },
                    "I couldn't afford to fix my car.",
                  ),
          ],
          [
            "Try fixing it myself",
            () =>
              chance(0.4)
                ? fx(
                    {
                      Smarts: 3,
                      Happiness: 5,
                    },
                    "I fixed my own car!",
                  )
                : fx(
                    {
                      Health: -4,
                    },
                    "I hurt my hand trying to fix my car.",
                  ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 95,
    kind: "Gamble",
    make: () => ({
      who: "Gas Station",
      av: "1f9d1",
      icon: "1f3b0",
      title: "Scratch Ticket",
      desc: "The cashier asks if you want a $5 scratch-off ticket.",
      choices: [
        [
          "Buy one",
          () =>
            chance(0.08)
              ? fx(
                  {
                    money: 5000,
                    Happiness: 20,
                  },
                  "I won $5,000 on a scratch ticket!",
                )
              : fx(
                  {
                    money: -5,
                  },
                  "I lost $5 on a scratch ticket.",
                ),
        ],
        ["No thanks", () => "I passed on a lottery ticket."],
      ],
    }),
  },
  {
    min: 18,
    max: 70,
    kind: "Work",
    make() {
      const stranger = person(25, 55);
      return {
        ...personCard(stranger),
        icon: "1f494",
        title: "Credit Thief",
        desc: `Your coworker ${stranger.first} took credit for your hard work in a meeting.`,
        choices: [
          [
            "Confront them",
            () =>
              fx(
                {
                  Happiness: 3,
                },
                `I confronted ${stranger.first} for stealing credit.`,
              ),
          ],
          [
            "Report to the boss",
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 6,
                    },
                    `The boss sided with me against ${stranger.first}.`,
                  )
                : fx(
                    {
                      Happiness: -5,
                    },
                    "The boss ignored my complaint.",
                  ),
          ],
          [
            "Let it go",
            () =>
              fx(
                {
                  Happiness: -4,
                },
                "I let a coworker steal credit for my work.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 90,
    kind: "Neighbor",
    make() {
      const stranger = person(20, 80);
      return {
        ...personCard(stranger),
        icon: "1f62d",
        title: "Noisy Neighbor",
        desc: `Your neighbor ${stranger.first} has been blasting music at 3 AM.`,
        choices: [
          [
            "Knock on their door",
            () =>
              fx(
                {
                  Happiness: 2,
                },
                `I asked ${stranger.first} to turn the music down.`,
              ),
          ],
          [
            "Call the police",
            () =>
              fx(
                {
                  Happiness: 1,
                },
                `I called the police on my neighbor, ${stranger.first}.`,
              ),
          ],
          [
            "Bang on the wall",
            () =>
              fx(
                {
                  Happiness: -2,
                },
                "I banged on the wall. The music got louder.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 70,
    kind: "Fitness",
    make: () => ({
      who: "Gym Salesman",
      av: "1f468",
      icon: "1f3cb-fe0f",
      title: "Gym Membership",
      desc: "A gym is offering you a year-long membership for $300.",
      choices: [
        [
          "Sign up ($300)",
          () =>
            state.money >= 300
              ? fx(
                  {
                    money: -300,
                    Health: 8,
                    Looks: 4,
                  },
                  "I signed up for a gym membership.",
                )
              : "I couldn't afford a gym membership.",
        ],
        ["Pass", () => "I passed on a gym membership."],
      ],
    }),
  },
  {
    min: 40,
    max: 100,
    kind: "Health",
    make() {
      const cost = rnd(500, 4000);
      return {
        who: "Your Doctor",
        av: "1f469",
        icon: "1f912",
        title: "Health Scare",
        desc: `Your doctor found something worrying and recommends a ${cur()}${cost} procedure.`,
        choices: [
          [
            `Get the procedure (${cur()}${cost})`,
            () =>
              fx(
                {
                  money: -cost,
                  Health: 15,
                },
                "I had a medical procedure. I feel much better.",
              ),
          ],
          [
            "Ignore it",
            () =>
              fx(
                {
                  Health: -12,
                },
                "I ignored my doctor's advice.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 50,
    max: 100,
    kind: "Scam",
    make: () => ({
      who: "Unknown Caller",
      av: "1f4de",
      icon: "1f4f1",
      title: "Suspicious Call",
      desc: "Someone claiming to be from your bank asks for your account PIN.",
      choices: [
        [
          "Give them the PIN",
          () => {
            const cut = Math.round(state.money * 0.3);
            return fx(
              {
                money: -cut,
                Happiness: -15,
              },
              `I was scammed out of ${cur()}${cut.toLocaleString()}.`,
            );
          },
        ],
        [
          "Hang up",
          () =>
            fx(
              {
                Smarts: 2,
              },
              "I hung up on a scam caller.",
            ),
        ],
      ],
    }),
  },
  {
    min: 20,
    max: 85,
    kind: "Invitation",
    make() {
      const stranger = person(20, 40);
      return {
        ...personCard(stranger),
        icon: "1f492",
        title: "Wedding Invite",
        desc: `Your old friend ${stranger.first} invited you to ${stranger.he === "he" ? "his" : "her"} wedding.`,
        choices: [
          [
            "Attend",
            () =>
              fx(
                {
                  Happiness: 7,
                  money: -100,
                },
                `I attended ${stranger.full}'s wedding.`,
              ),
          ],
          [
            "Make an excuse",
            () =>
              fx(
                {
                  Happiness: -2,
                },
                `I skipped ${stranger.first}'s wedding.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 8,
    max: 40,
    kind: "Spooky",
    make() {
      const friend = person(state.age, state.age + 2);
      return {
        ...personCard(friend),
        icon: "1f47b",
        title: "Haunted House",
        desc: `${friend.first} dares you to spend the night in the abandoned house down the road.`,
        choices: [
          [
            "Accept the dare",
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 8,
                    },
                    "I survived a night in a haunted house!",
                  )
                : fx(
                    {
                      Happiness: -10,
                    },
                    "I saw a ghost and ran home screaming.",
                  ),
          ],
          [
            "Chicken out",
            () =>
              fx(
                {
                  Happiness: -2,
                },
                `I chickened out of ${friend.first}'s dare.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 2,
    max: 6,
    kind: "Babysitter",
    make() {
      const teen = person(16, 22);
      teen.crazy = rnd(40, 100);
      return {
        ...personCard(teen),
        icon: "1f63f",
        title: "Mean Babysitter",
        desc: `Your babysitter ${teen.first} won't let you watch cartoons.`,
        choices: [
          [
            "Cry",
            () =>
              fx(
                {
                  Happiness: -3,
                },
                "I cried until my babysitter gave up.",
              ),
          ],
          [
            "Bite them",
            () =>
              fx(
                {
                  Happiness: 3,
                },
                `I bit my babysitter, ${teen.first}.`,
              ),
          ],
          [
            "Behave",
            () =>
              fx(
                {
                  Smarts: 1,
                },
                "I behaved for my babysitter.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 55,
    max: 100,
    kind: "Family",
    make() {
      const kid = person(5, 12);
      return {
        ...personCard(kid),
        icon: "1f381",
        title: "Grandkid Visit",
        desc: `A neighborhood ${kid.kid}, ${kid.first}, asks if you have any stories from the old days.`,
        choices: [
          [
            "Tell a story",
            () =>
              fx(
                {
                  Happiness: 6,
                },
                `I told ${kid.first} stories about my youth.`,
              ),
          ],
          [
            "Give them $20",
            () =>
              fx(
                {
                  money: -20,
                  Happiness: 4,
                },
                `I gave ${kid.first} $20.`,
              ),
          ],
          [
            "Shoo them off my lawn",
            () =>
              fx(
                {
                  Happiness: -1,
                },
                "I yelled at a kid to get off my lawn.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 45,
    kind: "Street",
    make() {
      const teen = person(18, 35);
      teen.crazy = rnd(70, 100);
      return {
        ...personCard(teen),
        icon: "1f94a",
        title: "Bar Fight",
        desc: `${teen.first} bumped into you at a bar and is looking for a fight.`,
        choices: [
          [
            "Fight",
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 6,
                    },
                    `I knocked out ${teen.first} in a bar fight.`,
                  )
                : fx(
                    {
                      Health: -12,
                      Looks: -5,
                    },
                    `${teen.first} beat me up in a bar.`,
                  ),
          ],
          ["Walk away", () => "I walked away from a bar fight."],
          [
            "Buy them a drink",
            () =>
              fx(
                {
                  money: -10,
                  Happiness: 3,
                },
                `I bought ${teen.first} a drink. We became friends.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 17,
    max: 19,
    kind: "College",
    make: () => ({
      who: "Admissions",
      av: "1f393",
      icon: "1f393",
      title: "College Letter",
      desc: "A university sent you a scholarship offer letter!",
      choices: [
        [
          "Accept",
          () =>
            fx(
              {
                Smarts: 8,
                Happiness: 8,
              },
              "I accepted a university scholarship.",
            ),
        ],
        ["Decline", () => "I declined a university scholarship."],
      ],
    }),
  },
];
const FX_KEYS = {
  h: "Happiness",
  he: "Health",
  s: "Smarts",
  l: "Looks",
  m: "money",
};
const toFx = (src) =>
  Object.fromEntries(
    Object.entries(src || {})
      .filter(([key]) => FX_KEYS[key])
      .map(([key, value]) => [FX_KEYS[key], value]),
  );
