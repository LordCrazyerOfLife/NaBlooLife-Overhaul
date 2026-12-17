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
      ? FL_I18N.L("CRIME_AND_JUVIE_2")
      : FL_I18N.L("CRIME_AND_PRISON")
    : hasJob
      ? FL_I18N.L("GAME_HTML_JOB")
      : tooYoung
        ? FL_I18N.L("SALON_SURGERY_INFANT")
        : inSchool
          ? FL_I18N.L("JOBS_SCHOOL")
          : FL_I18N.L("GAME_HTML_OCCUPATION");
  dockTab.classList.remove("locked");
}
// =================================================================================================
// 2. SALON: HAIR, MAKEUP, NAILS, TANNING, WAXING, MASSAGE
// =================================================================================================
function openSalon() {
  sTitle.textContent = L("SALON_SURGERY_SALON_SPA");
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
      L("SALON_SURGERY_BARBER_EXPANDED"),
      hairPackOn() ? L("SALON_SURGERY_TRY_THE_HAIR_PACK_STYLES") : L("SALON_SURGERY_TRY_THE_SHAGGY_STYLES"),
      "barber",
    ],
    ...(gangTatsOn()
      ? [
          [
            "gangtats",
            gangModOn() ? L("SALON_SURGERY_GANG_TATTOOS") : L("MILEV_SEALS_TATTOO_PARLOR"),
            tatGangsOn()
              .map((service) => service.name)
              .join(" · "),
            "tattoo/teardrop",
          ],
        ]
      : []),
    ["facetats", L("SALON_SURGERY_FACE_TATTOOS"), L("SALON_SURGERY_FULL_FACE_INK"), "tattoo/teardrop"],
    ...SALON.slice(1),
  ];
  sList.innerHTML = services
    .map(([key, label, rowHtml, altKey]) => {
      const locked = state.age < (prices[key] ?? prices[altKey || key] ?? 0);
      return `<div class="row${locked ? " dis" : ""}" data-sal="${key}"><img src="${(altKey || key).includes("/") ? altKey : "salon/" + (altKey || key)}.png"><div class="t"><b>${key === "barber" && PG() === "f" ? L("AVATAR_AND_HAIR_STYLIST") : label}</b><span>${rowHtml}</span></div>${locked ? "" : DOTS}</div>`;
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
    name: FL_I18N.L("SALON_SURGERY_BOTOX"),
    desc: L("SALON_SURGERY_SMOOTH_OUT_THE_WRINKLES"),
    price: [500, 1500],
    gain: [2, 6],
    loss: [3, 15],
    ok: L("SALON_SURGERY_WRINKLE_FREE"),
    fail: L("SALON_SURGERY_YOUR_EXPRESSION_IS_NOW_UNEVEN"),
  },
  {
    id: "eyelid",
    name: L("SALON_SURGERY_EYELID_SURGERY"),
    desc: L("SALON_SURGERY_REVEAL_YOUR_BEAUTIFUL_EYES"),
    price: [2500, 6000],
    gain: [4, 10],
    loss: [10, 35],
    ok: L("SALON_SURGERY_BRIGHT_EYED"),
    fail: L("SALON_SURGERY_YOUR_EYELIDS_HEALED_UNEVENLY"),
  },
  {
    id: "facelift",
    name: L("SALON_SURGERY_FACE_LIFT"),
    desc: L("SALON_SURGERY_LOOK_YEARS_YOUNGER"),
    price: [6000, 18000],
    gain: [8, 20],
    loss: [20, 70],
    ok: L("SALON_SURGERY_FEELING_A_LITTLE_STIFF"),
    fail: L("SALON_SURGERY_YOUR_FEATURES_ARE_UNEVEN_AND"),
  },
  {
    id: "gender",
    name: L("SALON_SURGERY_GENDER_REASSIGNMENT"),
    desc: L("SALON_SURGERY_YOUR_BODY_AND_IDENTITY_BECOME"),
    price: [15000, 40000],
    gain: [0, 4],
    loss: [5, 25],
    ok: L("SALON_SURGERY_A_NEW_YOU"),
    fail: L("SALON_SURGERY_THERE_WERE_COMPLICATIONS_THAT_NEED"),
    identity: true,
  },
  {
    id: "lipo",
    name: FL_I18N.L("SALON_SURGERY_LIPOSUCTION"),
    desc: L("SALON_SURGERY_REMOVE_UNWANTED_BODY_FAT"),
    price: [3500, 10000],
    gain: [4, 12],
    loss: [10, 35],
    ok: L("SALON_SURGERY_SLIMMED_DOWN"),
    fail: L("SALON_SURGERY_IT_LEFT_YOUR_BODY_LUMPY"),
  },
  {
    id: "nose",
    name: L("SALON_SURGERY_NOSE_JOB"),
    desc: L("SALON_SURGERY_REFINE_YOUR_FACIAL_AESTHETIC"),
    price: [4000, 12000],
    gain: [6, 18],
    loss: [15, 60],
    ok: L("SALON_SURGERY_NICE_NOSE"),
    fail: L("SALON_SURGERY_YOUR_NOSE_IS_NOW_NOTICEABLY"),
  },
  {
    id: "penis",
    name: L("SALON_SURGERY_PENIS_ENLARGEMENT_SURGERY"),
    desc: L("SALON_SURGERY_FEEL_BETTER_ABOUT_YOUR_MANHOOD"),
    price: [6000, 14000],
    gain: [0, 8],
    loss: [8, 30],
    ok: L("SALON_SURGERY_FEELING_BIGGER"),
    fail: L("SALON_SURGERY_IT_CAUSED_AN_INJURY_AND"),
    only: "m",
  },
  {
    id: "breast",
    name: L("SALON_SURGERY_BREAST_AUGMENTATION"),
    desc: L("SALON_SURGERY_ENHANCE_YOUR_FIGURE"),
    price: [5000, 12000],
    gain: [5, 15],
    loss: [10, 40],
    ok: L("SALON_SURGERY_LOOKING_FULL"),
    fail: L("SALON_SURGERY_THE_RESULT_IS_NOTICEABLY_UNEVEN"),
    only: "f",
  },
  {
    id: "bbl",
    name: L("SALON_SURGERY_BRAZILIAN_BUTT_LIFT"),
    desc: L("SALON_SURGERY_GET_A_FULLER_FIGURE"),
    price: [7000, 18000],
    gain: [5, 15],
    loss: [15, 45],
    ok: L("SALON_SURGERY_TURNING_HEADS"),
    fail: L("SALON_SURGERY_IT_LEFT_AN_UNEVEN_SHAPE"),
    only: "f",
  },
  {
    id: "tummy",
    name: L("SALON_SURGERY_TUMMY_TUCK"),
    desc: L("SALON_SURGERY_CONTOUR_YOUR_ABDOMEN"),
    price: [6000, 15000],
    gain: [5, 15],
    loss: [15, 45],
    ok: L("SALON_SURGERY_FLAT_STOMACH"),
    fail: L("SALON_SURGERY_IT_LEFT_YOU_UNEVEN_WITH"),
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
  sTitle.textContent = L("SALON_SURGERY_PLASTIC_SURGERY");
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
    return notice(L("JOBS_AND_TOO_YOUNG"), L("SALON_SURGERY_YOU_MUST_BE_AT_LEAST"), null, true);
  }
  if ((state.surgeryRecover ?? -1) >= state.age) {
    return notice(L("SALON_SURGERY_STILL_RECOVERING"), L("SALON_SURGERY_YOU_ARE_STILL_RECOVERING_FROM"), null, true);
  }
  const bans = (state.surgeonBans ||= []);
  const surnames = [...DOC_LAST, FL_I18N.L("SALON_SURGERY_ALEXANDER"), FL_I18N.L("SALON_SURGERY_CAMPBELL"), FL_I18N.L("SALON_SURGERY_VALE"), FL_I18N.L("SALON_SURGERY_FLINT"), FL_I18N.L("SALON_SURGERY_STERLING"), FL_I18N.L("SALON_SURGERY_MONROE")]
    .sort(() => Math.random() - 0.5)
    .filter((surname) => !bans.includes(`Dr. ${surname}`))
    .slice(0, 2)
    .map((surname2) => ({
      name: `Dr. ${surname2}`,
      rep: rint(5, 100),
      quote: localPrice(rint(...surgeon.price)),
    }));
  jCard({
    tag: FL_I18N.L("SALON_SURGERY_SURGERY"),
    iconSrc: "surgery/surgeon.png",
    title: L("JOBS_PLASTIC_SURGEON"),
    close: true,
    lead: L("SALON_SURGERY_WHICH_LOCAL_PLASTIC_SURGEON_WILL", { VALUE: /^[aeiou]/i.test(surgeon.name) ? "an" : "a", SURG_LOW: surgLow(surgeon) }),
    bars: surnames.map((doc) => [FL_I18N.L("SALON_SURGERY_S_REPUTATION", { NAME: doc.name }), doc.rep, doc.rep < 25 ? "#b3261e" : "#2fa03b"]),
    choices: surnames.map((docName) => [
      docName.name,
      () => setTimeout(() => surgeryConfirm(surgeon, docName), 80),
    ]),
  });
}
function surgeryConfirm(surgery, surgeon) {
  const part = surgLow(surgery);
  jCard({
    tag: FL_I18N.L("SALON_SURGERY_SURGERY"),
    iconSrc: `surgery/${surgery.id}.png`,
    title: surgery.name,
    surprise: true,
    lead: L("SALON_SURGERY_HAS_INSPECTED_YOU_CLOSELY_AND", { NAME: surgeon.name, VALUE: /^[aeiou]/i.test(surgery.name) ? "an" : "a", PART: part }),
    rows: [[FL_I18N.L("JOBS_AND_COST"), usd(surgeon.quote)]],
    choices: [
      [
        L("SALON_SURGERY_GET_THE_SURGERY"),
        () => {
          if (state.money < surgeon.quote) {
            return notice(
              L("JOBS_AND_NOT_ENOUGH"),
              L("SALON_SURGERY_YOU_NEED_ANOTHER_TO_AFFORD", { USD: usd(surgeon.quote - state.money) }),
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
        L("SALON_SURGERY_NO_WAY_I_M_DOING"),
        () => {
          say(L("SALON_SURGERY_I_DECIDED_NOT_TO_GET", { VALUE: /^[aeiou]/i.test(surgery.name) ? "an" : "a", PART: part }));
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
    say(L("SALON_SURGERY_I_WENT_IN_FOR_WITH", { VALUE: /^[aeiou]/i.test(surgery.name) ? "an" : "a", PART: part, NAME: surgeon.name }));
    return setTimeout(
      () => die(L("SALON_SURGERY_COMPLICATIONS_FROM", { VALUE: /^[aeiou]/i.test(surgery.name) ? "an" : "a", PART: part })),
      300,
    );
  }
  if (chance(odds.success)) {
    if (surgery.identity) {
      const from = state.gender;
      state.birthGender ||= from;
      state.gender = from === "f" ? "m" : "f";
      state.genderId = FL_I18N.L("SALON_SURGERY_TRANSGENDER", { VALUE: state.gender === "f" ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE") });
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
      L("SALON_SURGERY_I_HAD_DONE_BY_AND", { VALUE: /^[aeiou]/i.test(surgery.name) ? "an" : "a", PART: part, NAME: surgeon.name }),
    );
    return notice(
      surgery.ok,
      L("SALON_SURGERY_YOUR_WAS_SUCCESSFUL", { PART: part }),
      null,
      true,
      `<div class="ev-bars nb"><b>${FL_I18N.L("SALON_SURGERY_RESULTS")}</b><i><u style="width:${rint(70, 100)}%;background:#2fa03b"></u></i></div>`,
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
      L("SALON_SURGERY_I_HAD_DONE_BY_BUT", { VALUE: /^[aeiou]/i.test(surgery.name) ? "an" : "a", PART: part, NAME: surgeon.name }),
    );
    return notice(
      FL_I18N.L("SALON_SURGERY_DISAPPOINTING"),
      L("SALON_SURGERY_YOUR_HEALED_BUT_YOU_DON", { PART: part }),
      () => surgeryFollowUp(surgery, surgeon),
      true,
      `<div class="ev-bars nb"><b>${FL_I18N.L("SALON_SURGERY_RESULTS")}</b><i><u style="width:${rint(25, 50)}%;background:#e8a317"></u></i></div>`,
    );
  }
  if (tier !== "minor") {
    banSurgeon(surgeon);
  }
  say(L("SALON_SURGERY_BOTCHED_MY", { NAME: surgeon.name, PART: part }));
  addSuit({
    name: surgeon.name,
    who: L("JOBS_PLASTIC_SURGEON"),
    reason: L("SALON_SURGERY_BOTCHING_YOUR", { PART: part }),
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
        FL_I18N.L("SALON_SURGERY_BOTCHED", { NAME: surgery.name }),
        `${FL_I18N.L("SALON_SURGERY_BOTCHED_YOUR", { NAME: surgeon.name, PART: part })}<br><br>${surgery.fail}`,
        () => surgeryAftermath(surgery, surgeon),
        true,
        `<div class="ev-bars nb"><b>${FL_I18N.L("ERA_ACTIVITIES_DAMAGE")}</b><i><u style="width:${damageHtml}%;background:#b3261e"></u></i></div><table class="nt">${addRow("looks", FL_I18N.L("LIFE_EVENTS_LOOKS"))}${addRow("health", FL_I18N.L("KID_EVENTS_HEALTH"))}${addRow("happiness", FL_I18N.L("LIFE_EVENTS_HAPPINESS"))}<tr><td><b>${FL_I18N.L("SALON_SURGERY_PROCEDURE_COST")}</b> ${usd(surgeon.quote)}</td></tr></table>`,
      ),
    950,
  );
}
function surgeryFollowUp(surgery, surgeon) {
  const part = surgLow(surgery);
  const cost = Math.round(surgeon.quote / 2);
  jCard({
    tag: FL_I18N.L("SALON_SURGERY_SURGERY"),
    iconSrc: `surgery/${surgery.id}.png`,
    title: L("SALON_SURGERY_NOT_WHAT_YOU_WANTED"),
    lead: `${FL_I18N.L("SALON_SURGERY_YOU_AREN_T_HAPPY_WITH", { PART: part })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    surprise: true,
    choices: [
      [
        L("SALON_SURGERY_GET_A_SECOND_OPINION"),
        () => {
          LifeEvents.applyEffects(state, {
            confidence: 3,
            happiness: 2,
          });
          say(L("SALON_SURGERY_ANOTHER_DOCTOR_TOLD_ME_MY", { PART: part }));
          notice(
            L("SALON_SURGERY_SECOND_OPINION"),
            L("SALON_SURGERY_ANOTHER_DOCTOR_SAID_IT_JUST"),
            null,
            true,
          );
        },
      ],
      [
        L("SALON_SURGERY_ASK_FOR_CORRECTIVE_TREATMENT", { USD: usd(cost) }),
        () => {
          if (state.money < cost) {
            return notice(
              L("JOBS_AND_NOT_ENOUGH"),
              L("SALON_SURGERY_YOU_NEED_ANOTHER_FOR_CORRECTIVE", { USD: usd(cost - state.money) }),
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
            say(L("SALON_SURGERY_FIXED_MY", { NAME: surgeon.name, PART: part }));
            return notice(FL_I18N.L("SALON_SURGERY_FIXED"), L("SALON_SURGERY_CORRECTED_YOUR_MUCH_BETTER", { NAME: surgeon.name, PART: part }), null, true);
          }
          LifeEvents.applyEffects(state, {
            happiness: -4,
            confidence: -3,
          });
          say(L("SALON_SURGERY_CORRECTIVE_TREATMENT_ON_MY_DIDN", { PART: part }));
          notice(L("SALON_SURGERY_NO_CHANGE"), L("SALON_SURGERY_THE_CORRECTIVE_TREATMENT_DIDN_T"), null, true);
        },
      ],
      [
        L("SALON_SURGERY_FILE_A_COMPLAINT"),
        () => {
          if (chance(0.4)) {
            state.money += cost;
            renderStats();
            say(L("SALON_SURGERY_I_GOT_BACK_AFTER_COMPLAINING", { USD: usd(cost), PART: part }));
            return notice(
              L("SALON_SURGERY_PARTIAL_REFUND"),
              L("SALON_SURGERY_S_CLINIC_REFUNDED_YOU", { NAME: surgeon.name, USD: usd(cost) }),
              null,
              true,
            );
          }
          say(L("SALON_SURGERY_I_COMPLAINED_ABOUT_MY_BUT", { PART: part }));
          notice(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), L("SALON_SURGERY_THE_CLINIC_REJECTED_YOUR_COMPLAINT"), null, true);
        },
      ],
      [
        L("MILEV_GENERAL_ACCEPT_IT"),
        () => {
          LifeEvents.applyEffects(state, {
            happiness: -2,
            confidence: -2,
          });
          say(L("SALON_SURGERY_I_LEARNED_TO_LIVE_WITH", { PART: part }));
          notice(FL_I18N.L("SALON_SURGERY_ACCEPTED"), L("SALON_SURGERY_YOU_DECIDED_TO_LIVE_WITH"), null, true);
        },
      ],
    ],
  });
}
function surgeryAftermath(surgery, surgeon) {
  const part = surgLow(surgery);
  const cost = freeCare() ? 0 : localPrice(rint(500, 2000));
  jCard({
    tag: FL_I18N.L("SALON_SURGERY_SURGERY"),
    iconSrc: `surgery/${surgery.id}.png`,
    title: L("SALON_SURGERY_SURGERY_AFTERMATH"),
    lead: L("SALON_SURGERY_WHAT_WOULD_YOU_LIKE_TO"),
    choices: [
      [
        L("SALON_SURGERY_SEEK_FOLLOW_UP_CARE") + (cost ? ` (${usd(cost)})` : ""),
        () => {
          if (state.money < cost) {
            return notice(
              L("JOBS_AND_NOT_ENOUGH"),
              L("SALON_SURGERY_YOU_NEED_ANOTHER_FOR_FOLLOW", { USD: usd(cost - state.money) }),
              null,
              true,
            );
          }
          state.money -= cost;
          LifeEvents.applyEffects(state, {
            health: rint(5, 15),
          });
          say(L("SALON_SURGERY_I_GOT_FOLLOW_UP_CARE", { PART: part }));
          notice(
            L("SALON_SURGERY_FOLLOW_UP_CARE"),
            L("SALON_SURGERY_THE_DOCTORS_TREATED_YOUR_INJURIES"),
            null,
            true,
          );
        },
      ],
      [
        L("SALON_SURGERY_ASK_ABOUT_CORRECTIVE_SURGERY"),
        () => {
          state.surgeryRecover = state.age - 1;
          setTimeout(() => surgeonCard(surgery), 80);
        },
      ],
      [
        L("SALON_SURGERY_SUE_FOR_MALPRACTICE", { NAME: surgeon.name }),
        () => {
          banSurgeon(surgeon);
          if (chance(0.35 + (100 - surgeon.rep) / 250)) {
            const payout = Math.max(surgeon.quote * 2, rint(5, 60) * 1000);
            state.money += payout;
            LifeEvents.applyEffects(state, {
              happiness: 8,
            });
            say(L("SALON_SURGERY_I_SUED_FOR_BOTCHING_MY", { NAME: surgeon.name, PART: part, USD: usd(payout) }));
            return notice(
              L("SALON_SURGERY_LAWSUIT_WON"),
              L("SALON_SURGERY_THE_JURY_AWARDED_YOU_WILL", { USD: usd(payout), NAME: surgeon.name }),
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
          say(L("SALON_SURGERY_I_SUED_OVER_MY_AND", { NAME: surgeon.name, PART: part }));
          notice(
            L("SALON_SURGERY_LAWSUIT_LOST"),
            L("SALON_SURGERY_YOU_LOST_YOUR_LAWSUIT_AGAINST", { NAME: surgeon.name, USD: usd(fee) }),
            null,
            true,
          );
        },
      ],
      [L("SALON_SURGERY_RETURN_TO_MY_LIFE"), () => say(L("SALON_SURGERY_I_DECIDED_TO_LIVE_WITH", { PART: part }))],
    ],
  });
}
const salonPay = (cost, then) => {
  if (state.money < cost) {
    return notice(L("JOBS_AND_NOT_ENOUGH"), L("SALON_SURGERY_YOU_NEED_FOR_THAT", { USD: usd(cost) }), null, true);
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("JOBS_SALON")} &amp; ${FL_I18N.L("SALON_SURGERY_SPA")}</div>
      <h4><img src="${icon}" alt=""><span>${title}</span></h4><div class="lead">${lead}</div>
      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>
      ${nameFor ? '<div class="acc-name" id="accName"></div>' : ""}
      <button class="jm-apply ev-btn" id="accPick">${btn}</button>`;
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
  return `<br><br>${FL_I18N.L("SALON_SURGERY_THE_INTERNET_WENT_CRAZY_OVER", { VALUE: signed ? " a lot" : "" })}`;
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
      title: L("SALON_SURGERY_FACE_TATTOO"),
      lead: L("SALON_SURGERY_PICK_YOUR_INK_TODAY"),
      btn: L("SALON_SURGERY_GET_THIS_TATTOO"),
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
        say(L("SALON_SURGERY_I_GOT_A_TATTOO_ON"));
        if (done) {
          done();
        }
        notice(
          L("SALON_SURGERY_FRESH_INK"),
          L("SALON_SURGERY_YOU_GOT_A_NEW_FACE", { SPLIT: parts.split(": ")[1], FACE_TAT_FAME: faceTatFame() }),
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
      title: PG() === "f" ? L("AVATAR_AND_HAIR_STYLIST") : FL_I18N.L("22B_NIGHTLIFE_BARBER"),
      lead: L("SALON_SURGERY_PICK_A_NEW_HAIRSTYLE_TODAY"),
      btn: L("SALON_SURGERY_SELECT_THIS_STYLE"),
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
        const place = PG() === "f" ? L("SALON_SURGERY_HAIR_SALON") : "barber";
        state.mod.style = index === 0 ? null : index - 1;
        state.mod.xHair = null;
        renderAvatar();
        say(L("SALON_SURGERY_I_GOT_A_NEW_HAIRCUT", { PLACE: place }));
        notice(L("SALON_SURGERY_FRESH_CUT"), L("SALON_SURGERY_YOU_GOT_A_NEW_HAIRCUT", { PLACE: place }), null, true);
      },
    });
  },
  barberx: () => {
    const hairs = hairPackList().map((name) => name[0]);
    salonPreview({
      icon: "salon/scissors.png",
      title: L("SALON_SURGERY_BARBER_EXPANDED"),
      lead: L("SALON_SURGERY_PICK_A_NEW_HAIRSTYLE_TODAY"),
      btn: L("SALON_SURGERY_SELECT_THIS_STYLE"),
      count: hairs.length + 1,
      start: hairs.indexOf(myXHair()) + 1,
      nameFor: (index) =>
        `${index === 0 ? L("SALON_SURGERY_YOUR_NORMAL_HAIR") : packHairName(hairs[index - 1])} (${index + 1} of ${hairs.length + 1})`,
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
        const place = PG() === "f" ? L("SALON_SURGERY_HAIR_SALON") : "barber";
        state.mod.xHair = index === 0 ? null : hairs[index - 1];
        if (index === 0) {
          delete state.look.xHair;
        }
        renderAvatar();
        say(L("SALON_SURGERY_I_GOT_A_NEW_HAIRCUT", { PLACE: place }));
        notice(L("SALON_SURGERY_FRESH_CUT"), L("SALON_SURGERY_YOU_GOT_A_NEW_HAIRCUT", { PLACE: place }), null, true);
      },
    });
  },
  gangtats: () => {
    sTitle.textContent = gangModOn() ? L("SALON_SURGERY_GANG_TATTOOS_2") : L("SALON_SURGERY_TATTOO_PARLOR");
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
            lead: L("SALON_SURGERY_PICK_YOUR_INK_TODAY"),
            btn: L("SALON_SURGERY_GET_THIS_TATTOO"),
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
                  say(L("SALON_SURGERY_I_HAD_ONE_OF_MY"));
                  return notice(
                    L("SALON_SURGERY_TATTOO_REMOVED"),
                    L("SALON_SURGERY_YOU_HAD_ONE_OF_YOUR"),
                    null,
                    true,
                  );
                }
                play("tattoo");
                say(L("SALON_SURGERY_I_GOT_A_GANG_TATTOO"));
                notice(
                  L("SALON_SURGERY_FRESH_INK"),
                  L("SALON_SURGERY_YOU_GOT_A_NEW_TATTOO", { FACE_TAT_FAME: faceTatFame() }),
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
      title: L("SALON_SURGERY_FACE_TATTOOS"),
      lead: L("SALON_SURGERY_PICK_YOUR_INK_TODAY"),
      btn: L("SALON_SURGERY_GET_THIS_TATTOO"),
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
            say(L("SALON_SURGERY_I_HAD_MY_FACE_TATTOO"));
            return notice(L("SALON_SURGERY_TATTOO_REMOVED"), L("SALON_SURGERY_YOU_HAD_YOUR_FACE_TATTOO"), null, true);
          }
          play("tattoo");
          say(L("SALON_SURGERY_I_GOT_A_FACE_TATTOO", { TATS: tats[index][1] }));
          notice(L("SALON_SURGERY_FRESH_INK"), L("SALON_SURGERY_YOU_GOT_A_NEW_FACE_2", { TATS: tats[index][1], FACE_TAT_FAME: faceTatFame() }), null, true);
          gangInkArgument();
        }
      },
    });
  },
  dye: () => {
    const colors = [[null, "natural"], ...SALON_COLORS.map(([entry, index]) => [index, entry])];
    salonPreview({
      icon: "salon/dye.png",
      title: L("22B_NIGHTLIFE_DYE_JOB"),
      lead: L("SALON_SURGERY_PICK_A_NEW_HAIR_COLOR"),
      btn: L("SALON_SURGERY_SELECT_THIS_COLOR"),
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
        say(index === 0 ? L("SALON_SURGERY_I_DYED_MY_HAIR_BACK") : L("SALON_SURGERY_I_DYED_MY_HAIR", { COLOR_NAME: colorName }));
        notice(
          L("SALON_SURGERY_NEW_LOOK"),
          index === 0 ? L("SALON_SURGERY_YOU_DYED_YOUR_HAIR_BACK") : L("SALON_SURGERY_YOU_DYED_YOUR_HAIR", { COLOR_NAME: colorName }),
          null,
          true,
        );
      },
    });
  },
  shave: () => {
    if (state.age < 16) {
      return notice(FL_I18N.L("22B_NIGHTLIFE_SHAVE"), L("SALON_SURGERY_YOU_DON_T_HAVE_ANY"), null, true);
    }
    if (PG() === "f") {
      return notice(FL_I18N.L("22B_NIGHTLIFE_SHAVE"), L("SALON_SURGERY_YOU_DON_T_HAVE_ANY_2"), null, true);
    }
    salonPreview({
      icon: "salon/shave.png",
      title: FL_I18N.L("22B_NIGHTLIFE_SHAVE"),
      lead: L("SALON_SURGERY_PICK_A_NEW_FACIAL_HAIR"),
      btn: L("SALON_SURGERY_SELECT_THIS_STYLE"),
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
        say(beard ? L("SALON_SURGERY_I_GOT_MY_FACIAL_HAIR") : L("SALON_SURGERY_I_SHAVED_OFF_MY_FACIAL"));
        notice(
          FL_I18N.L("CRIME_AND_SMOOTH"),
          beard ? L("SALON_SURGERY_YOU_GOT_YOUR_FACIAL_HAIR") : L("SALON_SURGERY_YOU_SHAVED_OFF_ALL_YOUR"),
          null,
          true,
        );
      },
    });
  },
  massage: () => {
    if (state.age < 16) {
      return notice(FL_I18N.L("22B_NIGHTLIFE_MASSAGE"), L("SALON_SURGERY_YOU_MUST_BE_AT_LEAST_2"), null, true);
    }
    const types = [L("SALON_SURGERY_DEEP_TISSUE"), FL_I18N.L("SALON_SURGERY_SHIATSU"), FL_I18N.L("SALON_SURGERY_SWEDISH"), FL_I18N.L("SALON_SURGERY_THAI")];
    socSelCard({
      tag: `${FL_I18N.L("JOBS_SALON")} &amp; ${FL_I18N.L("SALON_SURGERY_SPA")}`,
      icon: "salon/massage.png",
      title: FL_I18N.L("22B_NIGHTLIFE_MASSAGE"),
      lead: L("SALON_SURGERY_GET_A_MASSAGE_TODAY"),
      rows: [[FL_I18N.L("JOBS_AND_COST"), usd(155)]],
      label: L("SALON_SURGERY_PICK_YOUR_MASSAGE"),
      opts: types,
      btn: L("22B_NIGHTLIFE_GET_A_MASSAGE"),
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
            say(L("SALON_SURGERY_I_GOT_A_MASSAGE_BUT", { KIND: kind }));
            return notice(
              FL_I18N.L("RELATIONSHIPS_AND_OUCH"),
              L("SALON_SURGERY_YOUR_MASSAGE_WENT_WRONG_AND", { KIND: kind }),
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
          say(L("SALON_SURGERY_I_GOT_A_MASSAGE", { KIND: kind }));
          notice(L("SALON_SURGERY_SO_RELAXING"), L("SALON_SURGERY_YOU_GOT_A_MASSAGE_YOU", { KIND: kind }), null, true);
        }),
    });
  },
  nails: () => {
    const options = [
      [FL_I18N.L("SALON_SURGERY_MANICURE"), 35],
      [FL_I18N.L("SALON_SURGERY_PEDICURE"), 60],
      [L("SALON_SURGERY_MANICURE_PEDICURE"), 85],
    ];
    socSelCard({
      tag: `${FL_I18N.L("JOBS_SALON")} &amp; ${FL_I18N.L("SALON_SURGERY_SPA")}`,
      icon: "salon/nails.png",
      title: L("22B_NIGHTLIFE_NAIL_SALON"),
      lead: L("SALON_SURGERY_GET_A_NAIL_TREATMENT_TODAY"),
      rows: options.map(([option, price]) => [option, usd(price)]),
      label: L("SALON_SURGERY_PICK_YOUR_SERVICE"),
      opts: options.map((name) => name[0]),
      btn: L("SALON_SURGERY_VISIT_THE_NAIL_SALON"),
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
          say(L("SALON_SURGERY_I_GOT_A_AT_THE", { NAME: name }));
          notice(L("SALON_SURGERY_NAILED_IT"), L("SALON_SURGERY_YOU_GOT_A_AT_THE", { NAME: name }), null, true);
        }),
    });
  },
  tanning: () => {
    if (state.age < 16) {
      return notice(L("22B_NIGHTLIFE_TANNING_SALON"), L("SALON_SURGERY_YOU_MUST_BE_AT_LEAST_3"), null, true);
    }
    const options = [
      [L("SALON_SURGERY_SPRAY_TAN"), 35],
      [L("SALON_SURGERY_TANNING_BED"), 15],
    ];
    socSelCard({
      tag: `${FL_I18N.L("JOBS_SALON")} &amp; ${FL_I18N.L("SALON_SURGERY_SPA")}`,
      icon: "salon/tanning.png",
      title: L("22B_NIGHTLIFE_TANNING_SALON"),
      lead: L("SALON_SURGERY_GET_A_TANNING_TREATMENT_TODAY"),
      rows: options.map(([option, price]) => [option, usd(price)]),
      label: L("SALON_SURGERY_PICK_YOUR_SERVICE"),
      opts: options.map((name) => name[0]),
      btn: L("SALON_SURGERY_VISIT_THE_TANNING_SALON"),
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
            say(L("SALON_SURGERY_I_GOT_BADLY_BURNED_IN"));
            return notice(FL_I18N.L("RELATIONSHIPS_AND_OUCH"), L("SALON_SURGERY_YOU_FELL_ASLEEP_IN_THE"), null, true);
          }
          fx(
            {
              Looks: +rint(2, 4),
              Happiness: 2,
            },
            "",
          );
          const name = options[index][0].toLowerCase();
          say(L("SALON_SURGERY_I_GOT_A_AT_THE_2", { NAME: name }));
          notice("Sun-kissed", L("SALON_SURGERY_YOU_GOT_A_YOU_RE", { NAME: name }), null, true);
        }),
    });
  },
  waxing: () => {
    if (state.age < 16) {
      return notice(L("SALON_SURGERY_WAXING_STUDIO"), L("SALON_SURGERY_YOU_MUST_BE_AT_LEAST_4"), null, true);
    }
    const options = [
      [L("SALON_SURGERY_FULL_BACK"), 35],
      [L("SALON_SURGERY_CHEST_BACK"), 50],
      [L("SALON_SURGERY_BRO_ZILIAN_PACKAGE"), 55],
      [L("SALON_SURGERY_FACE_WAX"), 40],
    ];
    socSelCard({
      tag: `${FL_I18N.L("JOBS_SALON")} &amp; ${FL_I18N.L("SALON_SURGERY_SPA")}`,
      icon: "salon/waxing.png",
      title: L("SALON_SURGERY_WAXING_STUDIO"),
      lead: L("SALON_SURGERY_GET_A_WAX_TREATMENT_TODAY"),
      rows: options.map(([option, price]) => [option, usd(price)]),
      label: L("SALON_SURGERY_PICK_YOUR_SERVICE"),
      opts: options.map((name) => name[0]),
      btn: L("22B_NIGHTLIFE_GET_WAXED"),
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
            L("SALON_SURGERY_GOT_YOUR_BACK_WAXED"),
            L("SALON_SURGERY_GOT_YOUR_CHEST_AND_BACK"),
            L("SALON_SURGERY_GOT_THE_BRO_ZILIAN_PACKAGE"),
            L("SALON_SURGERY_GOT_YOUR_FACE_WAXED"),
          ][index];
          say(`I ${phrase}.`);
          notice(L("SALON_SURGERY_THAT_STUNG"), L("SALON_SURGERY_YOU_IT_HURT_BUT_YOU", { PHRASE: phrase }), null, true);
        }),
    });
  },
};
// =================================================================================================
// 5. ACCESSORIES
// =================================================================================================
const accModOnly = (kind) => (kind === "scar" || kind === "patch") && !modFlag("allAccessories");
const ACC_CATS = [
  ["eyewear", "1f576-fe0f", FL_I18N.L("SALON_SURGERY_EYEWEAR"), L("SALON_SURGERY_PUT_ON_SOME_EYEWEAR"), L("SALON_SURGERY_PICK_OUT_SOME_EYEWEAR_TODAY")],
  ["scar", "1fa79", FL_I18N.L("SALON_SURGERY_SCARS"), L("SALON_SURGERY_GET_A_SCAR_ON_YOUR"), L("SALON_SURGERY_PICK_OUT_A_SCAR_TODAY")],
  ["patch", "2620-fe0f", L("SALON_SURGERY_EYE_PATCH"), L("SALON_SURGERY_PUT_ON_AN_EYE_PATCH"), L("SALON_SURGERY_PICK_OUT_AN_EYE_PATCH")],
  ["headwear", "1f9e2", FL_I18N.L("SALON_SURGERY_HEADWEAR"), L("SALON_SURGERY_PUT_ON_SOME_HEADWEAR"), L("SALON_SURGERY_PICK_OUT_SOME_HEADWEAR_TODAY")],
  ["mask", "1f383", FL_I18N.L("SALON_SURGERY_MASK"), L("SALON_SURGERY_PUT_ON_A_HALLOWEEN_MASK"), L("SALON_SURGERY_PICK_OUT_A_HALLOWEEN_MASK")],
];
function openAccessories() {
  if (noAccLife() && !isOldEra()) {
    return notice(
      L("CRIME_AND_NOT_AVAILABLE"),
      isOldEra()
        ? L("SALON_SURGERY_ACCESSORIES_AREN_T_AVAILABLE_IN")
        : L("SALON_SURGERY_ACCESSORIES_AREN_T_AVAILABLE_WHILE"),
      null,
      true,
    );
  }
  sTitle.textContent = FL_I18N.L("SALON_SURGERY_ACCESSORIES");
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
      return `<div class="row" data-cat="${catKey}"><img src="emoji/${disabled}.png"><div class="t"><b>${worn}</b><span>${wornItem ? FL_I18N.L("SALON_SURGERY_WEARING") + wornItem.name : hint}</span></div>${DOTS}</div>`;
    }).join("") +
    (mods.modHair || mods.modSkin
      ? `<div class="row" id="accMod"><img src="emoji/${mods.modHair ? "2699-fe0f" : "270b"}.png"><div class="t"><b>${modLooksName()}</b><span>${mods.modHair ? (HAIR_FX.find((pair) => pair[0] === state.mod.effect) || [, FL_I18N.L("AVATAR_AND_NORMAL")])[1] + " · " + (state.mod.style == null ? L("SALON_SURGERY_OWN_HAIR") : "style " + (state.mod.style + 1)) : L("SALON_SURGERY_EYES_SKIN")}</span></div>${CHEV}</div>`
      : "");
  sList.querySelectorAll("[data-cat]").forEach(
    (row) =>
      (row.onclick = () => {
        const [cat, , catName] = ACC_CATS[+row.dataset.cat];
        if (accModOnly(cat)) {
          return notice(
            FL_I18N.L("JOBS_AND_ERROR"),
            L("SALON_SURGERY_ARE_ONLY_AVAILABLE_WITH_THE", { CAT_NAME: catName }),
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
  ev.innerHTML = `
      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag">${FL_I18N.L("WEB_AND_ACCESSORIES")}</div>
      <h4><img src="emoji/${catLabel}.png" alt=""><span>${catLower}</span></h4>
      <div class="lead">${catNote}</div>
      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>
      <div class="acc-name" id="accName"></div>
      <button class="jm-apply ev-btn" id="accPick">${FL_I18N.L("HAIR_AND_SELECT_THIS_LOOK")}</button>`;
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
          `<p>${catId === "scar" ? L("SALON_SURGERY_I_GOT_A_SCAR_ON") : catId === "patch" ? L("SALON_SURGERY_I_STARTED_WEARING_AN_EYE") : L("SALON_SURGERY_I_STARTED_WEARING", { VALUE: catId === "eyewear" ? "" : "a ", TO_LOWER_CASE: items[start].name.toLowerCase() })}</p>`,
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
            ? openSchool()
            : state.expelled
              ? eduCard({
                  icon: "1f97e",
                  title: FL_I18N.L("SALON_SURGERY_EXPELLED"),
                  lead: L("SALON_SURGERY_YOU_WERE_EXPELLED_FROM_YOU", { FROM: state.expelled.from }),
                  rows: [[L("SALON_SURGERY_BACK_AT_SCHOOL"), L("ACCOUNT_MARKET_NEXT_YEAR")]],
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
  panel.innerHTML = `<i></i><span>${FL_I18N.L("WAR_AND_BACK")}</span>`;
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
        state.prison.death ? L("SALON_SURGERY_DEATH_ROW_INMATE") : state.prison.juv ? L("SALON_SURGERY_JUVENILE_DELINQUENT") : FL_I18N.L("CRIME_AND_PRISONER"),
      ]
    : state.royal && !state.royal.abdicated
      ? [ROY_RANKS[state.royal.rank].ico, state.royal.title]
      : state.job && isOldEra() && MIL_RANKS[state.job.c]
        ? [milLogo(state.job.c), state.job.t]
        : state.job && mods.militaryExpanded && MIL_RANKS[state.job.c]
          ? [rankInsignia(state.job), mosRole(state.job) || state.job.t]
          : state.uni
            ? ["emoji/1f393.png", L("SALON_SURGERY_UNIVERSITY_STUDENT")]
            : !state.job && state.retired
              ? ["occ/job-retire.png", FL_I18N.L("FAMILY_EVENTS_RETIRED")]
              : state.job
                ? [state.job.icon || jobIcon(state.job), state.job.t]
                : state.school && state.school.college
                  ? ["school/apple.png", FL_I18N.L("SALON_SURGERY_STUDENT", { LEVEL: state.school.level })]
                  : age < 6
                    ? ["kid/baby-bottle.png", FL_I18N.L("SALON_SURGERY_INFANT")]
                    : age < 18 && !state.school && state.poor && state.poor.noSchool
                      ? [emoji("1f3e0"), L("SALON_SURGERY_NOT_IN_SCHOOL")]
                      : age < 11
                        ? ["school/apple.png", L("SALON_SURGERY_ELEMENTARY_SCHOOL_STUDENT")]
                        : age < 14
                          ? ["school/apple.png", L("SALON_SURGERY_MIDDLE_SCHOOL_STUDENT")]
                          : age < 18
                            ? ["school/apple.png", L("SALON_SURGERY_HIGH_SCHOOL_STUDENT")]
                            : state.money > 1000000
                              ? [emoji("1f4b0"), L("SALON_SURGERY_INDEPENDENTLY_WEALTHY")]
                              : [emoji("1f62c"), FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")];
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
          first: L("SALON_SURGERY_THE_CASTING_DIRECTOR"),
          g: "f",
          rel: 50,
          role: any([L("SALON_SURGERY_A_TV_COMMERCIAL"), L("SALON_SURGERY_THE_SCHOOL_PLAY"), "a movie", L("MONEY_AND_A_MUSIC_VIDEO"), L("SALON_SURGERY_A_STAGE_MUSICAL")]),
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
  happiness: FL_I18N.L("LIFE_EVENTS_HAPPINESS"),
  health: FL_I18N.L("KID_EVENTS_HEALTH"),
  looks: FL_I18N.L("LIFE_EVENTS_LOOKS"),
  smarts: FL_I18N.L("LIFE_EVENTS_SMARTS"),
  confidence: FL_I18N.L("SALON_SURGERY_CONFIDENCE"),
  stress: FL_I18N.L("JOBS_AND_STRESS"),
  relationship: FL_I18N.L("WAR_AND_RELATIONSHIP"),
  perf: L("SALON_SURGERY_JOB_PERFORMANCE"),
  money: FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"),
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
    tag: FL_I18N.L("SALON_SURGERY_LIFE"),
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
    lead: `${event.text(npc)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
      title: FL_I18N.L("SALON_SURGERY_PENSION"),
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
    [L("SALON_SURGERY_ANNUAL_SALARY"), usd(tax.gross)],
    [L("SALON_SURGERY_INCOME_TAX"), `-${usd(tax.incomeTax)}`],
    ...(tax.regionalName
      ? [[tax.usState ? L("SALON_SURGERY_STATE_TAX", { US_STATE: tax.usState }) : tax.regionalName, `-${usd(tax.regionalTax)}`]]
      : []),
    ...tax.payrollLines.filter((entry) => entry.amount).map((item) => [item.name, `-${usd(item.amount)}`]),
    ...(tax.pretax ? [[L("SALON_SURGERY_HEALTH_INSURANCE"), `-${usd(tax.pretax)}`]] : []),
    ...(tax.credits ? [[L("SALON_SURGERY_CHILD_TAX_CREDIT"), `+${usd(tax.credits)}`]] : []),
    [L("SALON_SURGERY_TAKE_HOME_PAY"), `<b>${usd(tax.net)}</b>`],
    [L("SALON_SURGERY_EFFECTIVE_TAX_RATE"), `${(tax.effective * 100).toFixed(1)}%`],
  ];
  jCard({
    tag: FL_I18N.L("GAME_HTML_JOB"),
    iconSrc: "emoji/1f9fe.png",
    title: FL_I18N.L("SPEND_EVENTS_TAXES"),
    close: true,
    lead: L("SALON_SURGERY_YOUR_ESTIMATED_YEARLY_PAYCHECK_AS", { VALUE: /^[aeiou]/i.test(job.t) ? "an" : "a", T: job.t, COUNTRIES: (COUNTRIES[state.country] || [L("WAR_AND_YOUR_COUNTRY")])[0], VALUE_2: history.length ? `<br><br><b>${FL_I18N.L("SALON_SURGERY_PAST_YEARS")}</b><br>${history.map((row) => L("SALON_SURGERY_AGE_EARNED_PAID_KEPT", { AGE: row.age, USD: usd(row.gross), USD_2: usd(row.tax), USD_3: usd(row.net) })).join("<br>")}` : "" }),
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
  const employer = state.job ? state.job.emp || state.job.c || state.job.t : FL_I18N.L("MONEY_AND_EMPLOYER");
  if (txNote !== undefined) {
    txNote = {
      memo: "payroll",
      type: FL_I18N.L("SALON_SURGERY_PAYROLL"),
      desc: L("MONEY_AND_DIRECT_DEP_PAYROLL", { SLICE: String(employer)
        .toUpperCase()
        .replace(/[^A-Z0-9 ]/g, "")
        .slice(0, 18) }),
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
    [FL_I18N.L("WAR_AND_NAME"), who.full],
    [FL_I18N.L("WAR_AND_GENDER_2"), who.g === "m" ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
    [FL_I18N.L("GAME_HTML_AGE"), who.age],
  ],
  bars: [
    [FL_I18N.L("LIFE_EVENTS_LOOKS"), who.looks],
    [FL_I18N.L("LIFE_EVENTS_SMARTS"), who.smarts],
    [FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), who.crazy, "o"],
  ],
});
// =================================================================================================
// 10. EVENT LIST
// =================================================================================================
const EVENTS = [
  {
    min: 2,
    max: 12,
    kind: FL_I18N.L("KID_EVENTS_FRIEND"),
    make() {
      const kid = person(Math.max(2, state.age - 1), state.age + 1);
      return {
        ...personCard(kid),
        icon: "1f917",
        title: L("WAR_AND_NEW_FRIEND"),
        desc: L("SALON_SURGERY_A_LITTLE_NAMED_WANTS_TO", { KID: kid.kid, FIRST: kid.first }),
        choices: [
          [
            L("SALON_SURGERY_BECOME_FRIENDS_WITH", { HIM: kid.him }),
            () => {
              addFriend(kid, rint(55, 80));
              return fx(
                {
                  Happiness: 6,
                },
                L("SALON_SURGERY_I_BECAME_FRIENDS_WITH", { FULL: kid.full }),
              );
            },
          ],
          [
            FL_I18N.L("SALON_SURGERY_REJECT", { HIM: kid.him }),
            () =>
              fx(
                {
                  Happiness: -1,
                },
                L("SALON_SURGERY_I_REJECTED_S_FRIENDSHIP", { FIRST: kid.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 2,
    max: 6,
    kind: FL_I18N.L("SALON_SURGERY_PLAYTIME"),
    make() {
      const child = person(2, 6);
      return {
        who: child.full,
        av: child.av,
        person: child,
        icon: "1f9f8",
        title: L("SALON_SURGERY_TOY_TROUBLE"),
        desc: L("SALON_SURGERY_IS_PLAYING_WITH_A_TOY", { FIRST: child.first }),
        choices: [
          [
            L("SALON_SURGERY_ASK_NICELY_TO_SHARE"),
            () =>
              chance(0.6)
                ? fx(
                    {
                      Happiness: 4,
                    },
                    L("SALON_SURGERY_SHARED_THE_TOY_WITH_ME", { FIRST: child.first }),
                  )
                : fx(
                    {
                      Happiness: -3,
                    },
                    L("SALON_SURGERY_REFUSED_TO_SHARE", { FIRST: child.first }),
                  ),
          ],
          [
            L("SALON_SURGERY_SNATCH_IT"),
            () =>
              fx(
                {
                  Happiness: 2,
                  Looks: -1,
                },
                L("SALON_SURGERY_I_SNATCHED_A_TOY_FROM", { FIRST: child.first, VALUE: child.he[0].toUpperCase() + child.he.slice(1) }),
              ),
          ],
          [
            L("KID_EVENTS_THROW_A_TANTRUM"),
            () =>
              fx(
                {
                  Happiness: -4,
                },
                L("SALON_SURGERY_I_THREW_A_TANTRUM_IN"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 4,
    max: 10,
    kind: FL_I18N.L("FERTILITY_AND_STRANGER"),
    make() {
      person(35, 60);
      return {
        who: FL_I18N.L("FERTILITY_AND_STRANGER"),
        av: "1f9d4",
        icon: "1f36d",
        title: L("SALON_SURGERY_FREE_CANDY"),
        desc: L("SALON_SURGERY_A_CREEPY_STRANGER_IN_A"),
        choices: [
          [
            L("SALON_SURGERY_TAKE_THE_CANDY"),
            () =>
              fx(
                {
                  Health: -6,
                  Happiness: -8,
                },
                L("SALON_SURGERY_I_TOOK_CANDY_FROM_A"),
              ),
          ],
          [
            L("KID_EVENTS_RUN_AWAY"),
            () =>
              fx(
                {
                  Happiness: 2,
                },
                L("SALON_SURGERY_I_RAN_AWAY_FROM_A"),
              ),
          ],
          [
            L("FAMILY_EVENTS_TELL_MY_PARENTS"),
            () =>
              fx(
                {
                  Smarts: 2,
                },
                L("SALON_SURGERY_I_TOLD_MY_PARENTS_ABOUT"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 6,
    max: 15,
    kind: FL_I18N.L("KID_EVENTS_BULLY"),
    make() {
      const stranger = person(state.age, state.age + 2);
      stranger.crazy = rnd(60, 100);
      return {
        ...personCard(stranger),
        iconSrc: "found/hand-fist.png",
        title: FL_I18N.L("KID_EVENTS_BULLY"),
        desc: L("SALON_SURGERY_CORNERED_YOU_AND_DEMANDED_YOUR", { FIRST: stranger.first }),
        choices: [
          [
            L("KID_SOCIAL_HAND_IT_OVER"),
            () =>
              fx(
                {
                  Happiness: -6,
                },
                L("SALON_SURGERY_I_GAVE_MY_LUNCH_MONEY", { FIRST: stranger.first }),
              ),
          ],
          [
            L("KID_EVENTS_FIGHT_BACK"),
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 8,
                    },
                    L("SALON_SURGERY_I_BEAT_UP_THE_BULLY", { FIRST: stranger.first }),
                  )
                : fx(
                    {
                      Health: -10,
                      Looks: -3,
                    },
                    L("SALON_SURGERY_BEAT_ME_UP", { FIRST: stranger.first }),
                  ),
          ],
          [
            L("KID_EVENTS_TELL_A_TEACHER"),
            () =>
              fx(
                {
                  Happiness: 1,
                },
                L("SALON_SURGERY_I_REPORTED_TO_A_TEACHER", { FIRST: stranger.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 5,
    max: 85,
    kind: FL_I18N.L("KID_EVENTS_ANIMAL"),
    make: () => ({
      who: L("SALON_SURGERY_STRAY_PUPPY"),
      av: "1f436",
      icon: "1f436",
      title: L("SALON_SURGERY_LOST_PUPPY"),
      desc: L("SALON_SURGERY_A_SCRUFFY_LOST_PUPPY_IS"),
      choices: [
        [
          L("FAMILY_EVENTS_KEEP_IT"),
          () =>
            fx(
              {
                Happiness: 10,
              },
              L("SALON_SURGERY_I_ADOPTED_A_STRAY_PUPPY"),
            ),
        ],
        [
          L("MILEV_GENERAL_TAKE_IT_TO_A_SHELTER"),
          () =>
            fx(
              {
                Happiness: 3,
              },
              L("SALON_SURGERY_I_BROUGHT_A_LOST_PUPPY"),
            ),
        ],
        [
          L("WORK_EVENTS_SHOO_IT_AWAY"),
          () =>
            fx(
              {
                Happiness: -3,
              },
              L("SALON_SURGERY_I_SHOOED_AWAY_A_LOST"),
            ),
        ],
      ],
    }),
  },
  {
    min: 3,
    max: 10,
    kind: FL_I18N.L("22B_NIGHTLIFE_TREAT"),
    make: () => ({
      who: L("HOUSING_CARS_ICE_CREAM_TRUCK"),
      av: "1f368",
      icon: "1f368",
      title: L("HOUSING_CARS_ICE_CREAM_TRUCK"),
      desc: L("SALON_SURGERY_THE_ICE_CREAM_TRUCK_IS"),
      choices: [
        [
          L("SALON_SURGERY_BEG_FOR_ICE_CREAM"),
          () =>
            chance(0.6)
              ? fx(
                  {
                    Happiness: 6,
                  },
                  L("SALON_SURGERY_MY_PARENTS_BOUGHT_ME_ICE"),
                )
              : fx(
                  {
                    Happiness: -4,
                  },
                  L("SALON_SURGERY_MY_PARENTS_SAID_NO_TO"),
                ),
        ],
        [
          L("SALON_SURGERY_CHASE_THE_TRUCK"),
          () =>
            fx(
              {
                Health: 2,
                Happiness: 2,
              },
              L("SALON_SURGERY_I_CHASED_THE_ICE_CREAM"),
            ),
        ],
      ],
    }),
  },
  {
    min: 7,
    max: 12,
    kind: FL_I18N.L("JOBS_SCHOOL"),
    make: () => ({
      who: L("SALON_SURGERY_YOUR_TEACHER"),
      av: "1f469",
      icon: "1f4da",
      title: L("SCHOOL_EVENTS_SPELLING_BEE"),
      desc: L("SALON_SURGERY_YOUR_SCHOOL_IS_HOLDING_A"),
      choices: [
        [
          FL_I18N.L("KID_SOCIAL_COMPETE"),
          () =>
            state.stats.Smarts > 55 && chance(0.6)
              ? fx(
                  {
                    Happiness: 10,
                    Smarts: 3,
                  },
                  L("SALON_SURGERY_I_WON_THE_SCHOOL_SPELLING"),
                )
              : fx(
                  {
                    Happiness: -5,
                  },
                  L("SALON_SURGERY_I_WAS_ELIMINATED_FROM_THE"),
                ),
        ],
        [L("MILEV_DELTA_SIT_THIS_ONE_OUT"), () => L("SALON_SURGERY_I_SKIPPED_THE_SPELLING_BEE")],
      ],
    }),
  },
  {
    min: 8,
    max: 17,
    kind: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
    make() {
      const peer = person(state.age, state.age);
      return {
        ...personCard(peer),
        icon: "1f4da",
        title: L("SALON_SURGERY_COPY_HOMEWORK"),
        desc: L("SALON_SURGERY_YOUR_CLASSMATE_WANTS_TO_COPY", { FIRST: peer.first }),
        choices: [
          [
            L("SALON_SURGERY_LET_THEM_COPY"),
            () =>
              chance(0.25)
                ? fx(
                    {
                      Happiness: -6,
                    },
                    L("SALON_SURGERY_WE_GOT_CAUGHT_COPYING_HOMEWORK", { FIRST: peer.first }),
                  )
                : fx(
                    {
                      Happiness: 3,
                    },
                    L("SALON_SURGERY_I_LET_COPY_MY_HOMEWORK", { FIRST: peer.first }),
                  ),
          ],
          [
            FL_I18N.L("MILEV_GENERAL_REFUSE"),
            () =>
              fx(
                {
                  Smarts: 1,
                },
                L("SALON_SURGERY_I_REFUSED_TO_LET_COPY", { FIRST: peer.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 12,
    max: 17,
    kind: FL_I18N.L("KID_EVENTS_CRUSH"),
    make() {
      const date = person(state.age, state.age + 1);
      date.looks = rnd(50, 100);
      return {
        ...personCard(date),
        icon: "1f48c",
        title: L("SALON_SURGERY_SECRET_ADMIRER"),
        desc: L("SALON_SURGERY_SLIPPED_A_NOTE_INTO_YOUR", { FIRST: date.first, HE: date.he }),
        choices: [
          [
            L("SALON_SURGERY_ASK_OUT", { HIM: date.him }),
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
                    L("SALON_SURGERY_I_STARTED_DATING", { FULL: date.full }),
                  )
                : fx(
                    {
                      Happiness: -8,
                    },
                    L("SALON_SURGERY_SAID_IT_WAS_A_PRANK", { FIRST: date.first }),
                  ),
          ],
          [L("SALON_SURGERY_IGNORE_THE_NOTE"), () => L("SALON_SURGERY_I_IGNORED_A_LOVE_NOTE")],
        ],
      };
    },
  },
  {
    min: 13,
    max: 30,
    kind: L("SALON_SURGERY_PEER_PRESSURE"),
    make() {
      const stranger = person(state.age, state.age + 3);
      stranger.crazy = rnd(50, 100);
      return {
        ...personCard(stranger),
        icon: "1f6ac",
        title: FL_I18N.L("22B_NIGHTLIFE_CIGARETTE"),
        desc: L("SALON_SURGERY_OFFERS_YOU_A_CIGARETTE", { FIRST: stranger.first, VALUE: state.school && !state.school.college ? L("SALON_SURGERY_BEHIND_THE_GYM") : state.school ? L("SALON_SURGERY_OUTSIDE_THE_CAMPUS_LIBRARY") : state.job ? L("SALON_SURGERY_ON_A_SMOKE_BREAK_AT") : any([L("SALON_SURGERY_OUTSIDE_A_BAR"), L("RELATIONSHIPS_AND_AT_A_PARTY"), L("SALON_SURGERY_AT_THE_BUS_STOP"), L("SALON_SURGERY_IN_A_PARKING_LOT")]) }),
        choices: [
          [
            L("SALON_SURGERY_SMOKE_IT"),
            () =>
              fx(
                {
                  Health: -5,
                  Happiness: 2,
                },
                L("SALON_SURGERY_I_SMOKED_A_CIGARETTE_WITH", { FIRST: stranger.first }),
              ),
          ],
          [
            L("KID_EVENTS_NO_THANKS"),
            () =>
              fx(
                {
                  Health: 1,
                },
                L("SALON_SURGERY_I_TURNED_DOWN_A_CIGARETTE", { FIRST: stranger.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 14,
    max: 25,
    kind: FL_I18N.L("KID_EVENTS_PARTY"),
    make() {
      const pal = person(state.age, state.age + 2);
      return {
        ...personCard(pal),
        icon: "1f389",
        title: L("FAMILY_EVENTS_HOUSE_PARTY"),
        desc: L("SALON_SURGERY_IS_THROWING_A_HUGE_PARTY", { FIRST: pal.first, VALUE: pal.he === "he" ? "his" : "her" }),
        choices: [
          [
            L("SALON_SURGERY_GO_TO_THE_PARTY"),
            () =>
              chance(0.2)
                ? fx(
                    {
                      Happiness: -5,
                    },
                    L("SALON_SURGERY_THE_COPS_BUSTED_THE_PARTY"),
                  )
                : fx(
                    {
                      Happiness: 10,
                    },
                    L("SALON_SURGERY_I_WENT_TO_S_PARTY", { FIRST: pal.first }),
                  ),
          ],
          [
            L("KID_EVENTS_STAY_HOME"),
            () =>
              fx(
                {
                  Smarts: 1,
                },
                L("SALON_SURGERY_I_STAYED_HOME_INSTEAD_OF"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 28,
    kind: L("SALON_SURGERY_PEER_PRESSURE"),
    make() {
      const stranger = person(state.age, state.age + 3);
      return {
        ...personCard(stranger),
        icon: "1f37a",
        title: L("SALON_SURGERY_SHOTGUN_A_BEER"),
        desc: L("SALON_SURGERY_DARES_YOU_TO_SHOTGUN_A", { FIRST: stranger.first }),
        choices: [
          [
            L("SALON_SURGERY_CHUG_IT"),
            () =>
              fx(
                {
                  Health: -3,
                  Happiness: 5,
                },
                L("SALON_SURGERY_I_SHOTGUNNED_A_BEER_ON", { FIRST: stranger.first }),
              ),
          ],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => L("SALON_SURGERY_I_DECLINED_A_BEER")],
        ],
      };
    },
  },
  {
    min: 8,
    max: 95,
    kind: L("SALON_SURGERY_FOUND_ITEM"),
    make() {
      const cash = rnd(20, 400);
      return {
        who: L("SALON_SURGERY_A_WALLET"),
        av: "1f45b",
        icon: "1f45b",
        title: L("SALON_SURGERY_FOUND_WALLET"),
        desc: L("SALON_SURGERY_YOU_FOUND_A_WALLET_ON", { CUR: cur(), CASH: cash }),
        choices: [
          [
            L("SALON_SURGERY_KEEP_THE_CASH"),
            () =>
              fx(
                {
                  money: +cash,
                  Happiness: 3,
                },
                L("SALON_SURGERY_I_KEPT_FROM_A_WALLET", { CUR: cur(), CASH: cash }),
              ),
          ],
          [
            L("SALON_SURGERY_RETURN_IT"),
            () =>
              fx(
                {
                  Happiness: 6,
                },
                L("SALON_SURGERY_I_RETURNED_A_LOST_WALLET"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 60,
    kind: FL_I18N.L("RELATIONSHIPS_AND_ROMANCE"),
    make() {
      const relative = person(Math.max(18, state.age - 5), state.age + 5);
      return {
        ...personCard(relative),
        icon: "1f48c",
        title: L("SALON_SURGERY_DATE_REQUEST"),
        desc: L("SALON_SURGERY_ASKED_FOR_YOUR_NUMBER_AT", { FIRST: relative.first }),
        choices: [
          [
            L("SALON_SURGERY_GIVE_MY_NUMBER"),
            () =>
              chance(0.75)
                ? fx(
                    {
                      Happiness: 10,
                    },
                    L("SALON_SURGERY_I_WENT_ON_A_DATE", { FULL: relative.full }),
                  )
                : fx(
                    {
                      Happiness: -3,
                    },
                    L("SALON_SURGERY_NEVER_CALLED_ME", { FIRST: relative.first }),
                  ),
          ],
          [FL_I18N.L("SALON_SURGERY_REJECT", { HIM: relative.him }), () => FL_I18N.L("SALON_SURGERY_I_REJECTED", { FIRST: relative.first })],
        ],
      };
    },
  },
  {
    min: 18,
    max: 85,
    kind: L("SALON_SURGERY_CAR_TROUBLE"),
    make() {
      const repair = rnd(200, 1500);
      return {
        who: FL_I18N.L("HOUSING_CARS_MECHANIC"),
        av: "1f468",
        icon: "1f697",
        title: FL_I18N.L("SALON_SURGERY_BREAKDOWN"),
        desc: L("SALON_SURGERY_YOUR_CAR_BROKE_DOWN_ON", { CUR: cur(), REPAIR: repair }),
        choices: [
          [
            FL_I18N.L("SALON_SURGERY_PAY", { CUR: cur(), REPAIR: repair }),
            () =>
              state.money >= repair
                ? fx(
                    {
                      money: -repair,
                    },
                    L("SALON_SURGERY_I_PAID_TO_FIX_MY", { CUR: cur(), REPAIR: repair }),
                  )
                : fx(
                    {
                      Happiness: -6,
                    },
                    L("SALON_SURGERY_I_COULDN_T_AFFORD_TO"),
                  ),
          ],
          [
            L("SALON_SURGERY_TRY_FIXING_IT_MYSELF"),
            () =>
              chance(0.4)
                ? fx(
                    {
                      Smarts: 3,
                      Happiness: 5,
                    },
                    L("SALON_SURGERY_I_FIXED_MY_OWN_CAR"),
                  )
                : fx(
                    {
                      Health: -4,
                    },
                    L("SALON_SURGERY_I_HURT_MY_HAND_TRYING"),
                  ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 95,
    kind: FL_I18N.L("TIMBER_METALS_GAMBLE"),
    make: () => ({
      who: L("RELATIONSHIPS_AND_GAS_STATION"),
      av: "1f9d1",
      icon: "1f3b0",
      title: L("SALON_SURGERY_SCRATCH_TICKET"),
      desc: L("SALON_SURGERY_THE_CASHIER_ASKS_IF_YOU"),
      choices: [
        [
          L("SALON_SURGERY_BUY_ONE"),
          () =>
            chance(0.08)
              ? fx(
                  {
                    money: 5000,
                    Happiness: 20,
                  },
                  L("SALON_SURGERY_I_WON_5_000_ON"),
                )
              : fx(
                  {
                    money: -5,
                  },
                  L("SALON_SURGERY_I_LOST_5_ON_A"),
                ),
        ],
        [L("KID_EVENTS_NO_THANKS"), () => L("SALON_SURGERY_I_PASSED_ON_A_LOTTERY")],
      ],
    }),
  },
  {
    min: 18,
    max: 70,
    kind: FL_I18N.L("WAR_AND_WORK"),
    make() {
      const stranger = person(25, 55);
      return {
        ...personCard(stranger),
        icon: "1f494",
        title: L("MILEV_SEALS_CREDIT_THIEF"),
        desc: L("SALON_SURGERY_YOUR_COWORKER_TOOK_CREDIT_FOR", { FIRST: stranger.first }),
        choices: [
          [
            L("SALON_SURGERY_CONFRONT_THEM"),
            () =>
              fx(
                {
                  Happiness: 3,
                },
                L("SALON_SURGERY_I_CONFRONTED_FOR_STEALING_CREDIT", { FIRST: stranger.first }),
              ),
          ],
          [
            L("SALON_SURGERY_REPORT_TO_THE_BOSS"),
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 6,
                    },
                    L("SALON_SURGERY_THE_BOSS_SIDED_WITH_ME", { FIRST: stranger.first }),
                  )
                : fx(
                    {
                      Happiness: -5,
                    },
                    L("SALON_SURGERY_THE_BOSS_IGNORED_MY_COMPLAINT"),
                  ),
          ],
          [
            L("MILEV_GENERAL_LET_IT_GO"),
            () =>
              fx(
                {
                  Happiness: -4,
                },
                L("SALON_SURGERY_I_LET_A_COWORKER_STEAL"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 90,
    kind: FL_I18N.L("KID_EVENTS_NEIGHBOR"),
    make() {
      const stranger = person(20, 80);
      return {
        ...personCard(stranger),
        icon: "1f62d",
        title: L("SALON_SURGERY_NOISY_NEIGHBOR"),
        desc: L("SALON_SURGERY_YOUR_NEIGHBOR_HAS_BEEN_BLASTING", { FIRST: stranger.first }),
        choices: [
          [
            L("SALON_SURGERY_KNOCK_ON_THEIR_DOOR"),
            () =>
              fx(
                {
                  Happiness: 2,
                },
                L("SALON_SURGERY_I_ASKED_TO_TURN_THE", { FIRST: stranger.first }),
              ),
          ],
          [
            L("WORK_EVENTS_CALL_THE_POLICE"),
            () =>
              fx(
                {
                  Happiness: 1,
                },
                L("SALON_SURGERY_I_CALLED_THE_POLICE_ON", { FIRST: stranger.first }),
              ),
          ],
          [
            L("SALON_SURGERY_BANG_ON_THE_WALL"),
            () =>
              fx(
                {
                  Happiness: -2,
                },
                L("SALON_SURGERY_I_BANGED_ON_THE_WALL"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 70,
    kind: FL_I18N.L("RELATIONSHIPS_AND_FITNESS"),
    make: () => ({
      who: L("SALON_SURGERY_GYM_SALESMAN"),
      av: "1f468",
      icon: "1f3cb-fe0f",
      title: L("SALON_SURGERY_GYM_MEMBERSHIP"),
      desc: L("SALON_SURGERY_A_GYM_IS_OFFERING_YOU"),
      choices: [
        [
          L("SALON_SURGERY_SIGN_UP_300"),
          () =>
            state.money >= 300
              ? fx(
                  {
                    money: -300,
                    Health: 8,
                    Looks: 4,
                  },
                  L("SALON_SURGERY_I_SIGNED_UP_FOR_A"),
                )
              : L("SALON_SURGERY_I_COULDN_T_AFFORD_A"),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_PASS"), () => L("SALON_SURGERY_I_PASSED_ON_A_GYM")],
      ],
    }),
  },
  {
    min: 40,
    max: 100,
    kind: FL_I18N.L("KID_EVENTS_HEALTH"),
    make() {
      const cost = rnd(500, 4000);
      return {
        who: L("SALON_SURGERY_YOUR_DOCTOR"),
        av: "1f469",
        icon: "1f912",
        title: L("FAMILY_EVENTS_HEALTH_SCARE"),
        desc: L("SALON_SURGERY_YOUR_DOCTOR_FOUND_SOMETHING_WORRYING", { CUR: cur(), COST: cost }),
        choices: [
          [
            L("SALON_SURGERY_GET_THE_PROCEDURE", { CUR: cur(), COST: cost }),
            () =>
              fx(
                {
                  money: -cost,
                  Health: 15,
                },
                L("SALON_SURGERY_I_HAD_A_MEDICAL_PROCEDURE"),
              ),
          ],
          [
            L("MILEV_GENERAL_IGNORE_IT"),
            () =>
              fx(
                {
                  Health: -12,
                },
                L("SALON_SURGERY_I_IGNORED_MY_DOCTOR_S"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 50,
    max: 100,
    kind: FL_I18N.L("SPEND_EVENTS_SCAM"),
    make: () => ({
      who: L("SALON_SURGERY_UNKNOWN_CALLER"),
      av: "1f4de",
      icon: "1f4f1",
      title: L("SALON_SURGERY_SUSPICIOUS_CALL"),
      desc: L("SALON_SURGERY_SOMEONE_CLAIMING_TO_BE_FROM"),
      choices: [
        [
          L("SALON_SURGERY_GIVE_THEM_THE_PIN"),
          () => {
            const cut = Math.round(state.money * 0.3);
            return fx(
              {
                money: -cut,
                Happiness: -15,
              },
              L("SALON_SURGERY_I_WAS_SCAMMED_OUT_OF", { CUR: cur(), TO_LOCALE_STRING: cut.toLocaleString() }),
            );
          },
        ],
        [
          L("SALON_SURGERY_HANG_UP"),
          () =>
            fx(
              {
                Smarts: 2,
              },
              L("SALON_SURGERY_I_HUNG_UP_ON_A"),
            ),
        ],
      ],
    }),
  },
  {
    min: 20,
    max: 85,
    kind: FL_I18N.L("SALON_SURGERY_INVITATION"),
    make() {
      const stranger = person(20, 40);
      return {
        ...personCard(stranger),
        icon: "1f492",
        title: L("FAMILY_EVENTS_WEDDING_INVITE"),
        desc: L("SALON_SURGERY_YOUR_OLD_FRIEND_INVITED_YOU", { FIRST: stranger.first, VALUE: stranger.he === "he" ? "his" : "her" }),
        choices: [
          [
            FL_I18N.L("SALON_SURGERY_ATTEND"),
            () =>
              fx(
                {
                  Happiness: 7,
                  money: -100,
                },
                L("SALON_SURGERY_I_ATTENDED_S_WEDDING", { FULL: stranger.full }),
              ),
          ],
          [
            L("FAMILY_EVENTS_MAKE_AN_EXCUSE"),
            () =>
              fx(
                {
                  Happiness: -2,
                },
                L("SALON_SURGERY_I_SKIPPED_S_WEDDING", { FIRST: stranger.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 8,
    max: 40,
    kind: FL_I18N.L("SALON_SURGERY_SPOOKY"),
    make() {
      const friend = person(state.age, state.age + 2);
      return {
        ...personCard(friend),
        icon: "1f47b",
        title: L("SALON_SURGERY_HAUNTED_HOUSE"),
        desc: L("SALON_SURGERY_DARES_YOU_TO_SPEND_THE", { FIRST: friend.first }),
        choices: [
          [
            L("SALON_SURGERY_ACCEPT_THE_DARE"),
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 8,
                    },
                    L("SALON_SURGERY_I_SURVIVED_A_NIGHT_IN"),
                  )
                : fx(
                    {
                      Happiness: -10,
                    },
                    L("SALON_SURGERY_I_SAW_A_GHOST_AND"),
                  ),
          ],
          [
            L("KID_SOCIAL_CHICKEN_OUT"),
            () =>
              fx(
                {
                  Happiness: -2,
                },
                L("SALON_SURGERY_I_CHICKENED_OUT_OF_S", { FIRST: friend.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 2,
    max: 6,
    kind: FL_I18N.L("JOBS_BABYSITTER"),
    make() {
      const teen = person(16, 22);
      teen.crazy = rnd(40, 100);
      return {
        ...personCard(teen),
        icon: "1f63f",
        title: L("SALON_SURGERY_MEAN_BABYSITTER"),
        desc: L("SALON_SURGERY_YOUR_BABYSITTER_WON_T_LET", { FIRST: teen.first }),
        choices: [
          [
            FL_I18N.L("KID_EVENTS_CRY"),
            () =>
              fx(
                {
                  Happiness: -3,
                },
                L("SALON_SURGERY_I_CRIED_UNTIL_MY_BABYSITTER"),
              ),
          ],
          [
            L("SALON_SURGERY_BITE_THEM"),
            () =>
              fx(
                {
                  Happiness: 3,
                },
                L("SALON_SURGERY_I_BIT_MY_BABYSITTER", { FIRST: teen.first }),
              ),
          ],
          [
            FL_I18N.L("FAMILY_EVENTS_BEHAVE"),
            () =>
              fx(
                {
                  Smarts: 1,
                },
                L("SALON_SURGERY_I_BEHAVED_FOR_MY_BABYSITTER"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 55,
    max: 100,
    kind: FL_I18N.L("KID_EVENTS_FAMILY"),
    make() {
      const kid = person(5, 12);
      return {
        ...personCard(kid),
        icon: "1f381",
        title: L("SALON_SURGERY_GRANDKID_VISIT"),
        desc: L("SALON_SURGERY_A_NEIGHBORHOOD_ASKS_IF_YOU", { KID: kid.kid, FIRST: kid.first }),
        choices: [
          [
            L("SALON_SURGERY_TELL_A_STORY"),
            () =>
              fx(
                {
                  Happiness: 6,
                },
                L("SALON_SURGERY_I_TOLD_STORIES_ABOUT_MY", { FIRST: kid.first }),
              ),
          ],
          [
            L("SALON_SURGERY_GIVE_THEM_20"),
            () =>
              fx(
                {
                  money: -20,
                  Happiness: 4,
                },
                FL_I18N.L("SALON_SURGERY_I_GAVE_20", { FIRST: kid.first }),
              ),
          ],
          [
            L("SALON_SURGERY_SHOO_THEM_OFF_MY_LAWN"),
            () =>
              fx(
                {
                  Happiness: -1,
                },
                L("SALON_SURGERY_I_YELLED_AT_A_KID"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 45,
    kind: FL_I18N.L("SPEND_EVENTS_STREET"),
    make() {
      const teen = person(18, 35);
      teen.crazy = rnd(70, 100);
      return {
        ...personCard(teen),
        icon: "1f94a",
        title: L("MILEV_GREENBERETS_BAR_FIGHT"),
        desc: L("SALON_SURGERY_BUMPED_INTO_YOU_AT_A", { FIRST: teen.first }),
        choices: [
          [
            FL_I18N.L("TIMBER_METALS_FIGHT"),
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 6,
                    },
                    L("SALON_SURGERY_I_KNOCKED_OUT_IN_A", { FIRST: teen.first }),
                  )
                : fx(
                    {
                      Health: -12,
                      Looks: -5,
                    },
                    L("SALON_SURGERY_BEAT_ME_UP_IN_A", { FIRST: teen.first }),
                  ),
          ],
          [L("MILEV_GREENBERETS_WALK_AWAY"), () => L("SALON_SURGERY_I_WALKED_AWAY_FROM_A")],
          [
            L("SALON_SURGERY_BUY_THEM_A_DRINK"),
            () =>
              fx(
                {
                  money: -10,
                  Happiness: 3,
                },
                L("SALON_SURGERY_I_BOUGHT_A_DRINK_WE", { FIRST: teen.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 17,
    max: 19,
    kind: FL_I18N.L("SPEND_EVENTS_COLLEGE"),
    make: () => ({
      who: FL_I18N.L("SALON_SURGERY_ADMISSIONS"),
      av: "1f393",
      icon: "1f393",
      title: L("FAMILY_EVENTS_COLLEGE_LETTER"),
      desc: L("SALON_SURGERY_A_UNIVERSITY_SENT_YOU_A"),
      choices: [
        [
          FL_I18N.L("MILEV_RANGERS_ACCEPT"),
          () =>
            fx(
              {
                Smarts: 8,
                Happiness: 8,
              },
              L("SALON_SURGERY_I_ACCEPTED_A_UNIVERSITY_SCHOLARSHIP"),
            ),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => L("SALON_SURGERY_I_DECLINED_A_UNIVERSITY_SCHOLARSHIP")],
      ],
    }),
  },
];
const FX_KEYS = {
  h: FL_I18N.L("LIFE_EVENTS_HAPPINESS"),
  he: FL_I18N.L("KID_EVENTS_HEALTH"),
  s: FL_I18N.L("LIFE_EVENTS_SMARTS"),
  l: FL_I18N.L("LIFE_EVENTS_LOOKS"),
  m: "money",
};
const toFx = (src) =>
  Object.fromEntries(
    Object.entries(src || {})
      .filter(([key]) => FX_KEYS[key])
      .map(([key, value]) => [FX_KEYS[key], value]),
  );
