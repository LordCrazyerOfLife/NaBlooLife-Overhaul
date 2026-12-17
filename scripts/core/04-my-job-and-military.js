// Military screens, my job card, promotions, medals, the minefield mini-game, deployments, rank insignia,
// military occupational specialties (MOS), special forces and the wars data.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. MILITARY SCREENS (line 21)
//  2. WORKING HARDER AND YEARLY MILITARY EVENTS (line 159)
//  3. MY JOB CARD AND PROMOTIONS (line 463)
//  4. MEDALS AND VETERAN STATUS (line 560)
//  5. MINEFIELD GAME (line 652)
//  6. PAY TABLES AND THE MILITARY AGE EVENT (line 866)
//  7. DEPLOYMENTS (line 924)
//  8. RANK INSIGNIA AND PAY LADDERS (line 1050)
//  9. MILITARY OCCUPATIONAL SPECIALTIES (MOS) (line 1133)
//  10. SPECIAL FORCES (line 1417)
//  11. WARS DATA AND WAR EVENTS (line 1781)

// =================================================================================================
// 1. MILITARY SCREENS
// =================================================================================================
function openMilitary1800() {
  sTitle.textContent = FL_I18N.L("AVATAR_AND_MILITARY_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const branches = mil1800Branches();
  sList.innerHTML = `<div class="sec">${inConfederacy() ? L("MY_JOB_CONFEDERATE_STATES") : L("MY_JOB_UNITED_STATES")} · ${yearNow()}</div>${branches.map((branch, index) => `<div class="row logo-row" data-m18="${index}"><img src="${branch.ico}" alt=""><div class="t"><b>${branch.name}</b><span>${FL_I18N.L("MY_JOB_FROM_A_MONTH", { DESC: branch.desc, USD: usd(branch.en[0][1]) })}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-m18]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        if (state.job && state.job.mil1800) {
          return notice(
            L("MY_JOB_ALREADY_SERVING"),
            L("MY_JOB_YOU_RE_ALREADY_SERVING_IN", { NAME: state.job.mil1800.name }),
            null,
            true,
          );
        }
        mil1800Recruit(branches[+button.dataset.m18]);
      }),
  );
  screen.classList.add("open");
}
function mil1800Leave() {
  const job = state.job;
  const mil = job.mil1800;
  const left = mil.end - state.age;
  if (left <= 0) {
    say(L("MY_JOB_I_WAS_HONORABLY_DISCHARGED_FROM", { NAME: mil.name }));
    state.job = null;
    state.veteran1800 = mil.name;
    state.respect = clamp((state.respect ?? 40) + 3);
    renderStats();
    return notice(FL_I18N.L("MY_JOB_DISCHARGED"), L("MY_JOB_YOU_WERE_HONORABLY_DISCHARGED_FROM", { NAME: mil.name }), openOccupation, true);
  }
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: job.icon,
    title: FL_I18N.L("MY_JOB_DESERT"),
    close: true,
    lead: L("MY_JOB_YOUR_ENLISTMENT_HAS_MORE_YEAR", { LEFT: left, VALUE: left === 1 ? "" : "s" }),
    choices: [
      [
        FL_I18N.L("MY_JOB_DESERT_2"),
        () => {
          state.job = null;
          screen.classList.remove("open");
          if (chance(0.35)) {
            say(L("MY_JOB_I_TRIED_TO_DESERT_THE", { NAME: mil.name }));
            eraFx({
              Health: -12,
              Happiness: -10,
              Respect: -15,
            });
            return notice(
              FL_I18N.L("MY_JOB_CAUGHT"),
              L("MY_JOB_YOU_WERE_CAUGHT_DESERTING_AND", { NAME: mil.name }),
              null,
              true,
            );
          }
          say(L("MY_JOB_I_DESERTED_THE_AND_SLIPPED", { NAME: mil.name }));
          eraFx({
            Happiness: -4,
            Respect: -10,
          });
          notice(FL_I18N.L("MY_JOB_DESERTED"), L("MY_JOB_YOU_DESERTED_THE_KEEP_YOUR", { NAME: mil.name }), null, true);
        },
        "gray",
      ],
      [L("MY_JOB_FINISH_MY_SERVICE"), () => {}],
    ],
  });
}
function openMilitary() {
  if (isOldEra() && state.country === "us") {
    return openMilitary1800();
  }
  sTitle.textContent = FL_I18N.L("AVATAR_AND_MILITARY_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  sList.innerHTML = MIL_BRANCHES.filter(([text]) => !isOldEra() || !/Air Force|Space|Coast Guard/.test(text))
    .map(
      ([name, key, desc]) =>
        `<div class="row${mods.militaryExpanded ? " logo-row" : ""}" data-mil="${name}"><img src="${milLogo(name)}"><div class="t"><b>${name}</b><span>${desc}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-mil]").forEach(
    (row) =>
      (row.onclick = () => {
        const branch = row.dataset.mil;
        const [enlisted, officer] = [milLadder(branch, false)[0], milLadder(branch, true)[0]];
        MIL_BRANCHES.find((entry) => entry[0] === branch)[1];
        jCard({
          tag: FL_I18N.L("AVATAR_AND_MILITARY"),
          iconSrc: milLogo(branch),
          title: branch,
          close: true,
          lead: L("MY_JOB_JOIN_THE_TODAY", { BRANCH: branch }),
          rows: [
            [L("MY_JOB_ENLISTED_SALARY"), usd(wage(enlisted.pay))],
            [L("MY_JOB_OFFICER_SALARY"), usd(wage(officer.pay))],
          ],
          choices: [
            [
              L("MY_JOB_ENLIST_IN_THE", { BRANCH: branch }),
              () =>
                state.age < 18
                  ? show(L("JOBS_AND_TOO_YOUNG"), L("MY_JOB_YOU_MUST_BE_AT_LEAST", { BRANCH: branch }))
                  : hireJob(enlisted, "military", enlisted.emp),
            ],
            [
              L("MY_JOB_APPLY_AS_AN_OFFICER"),
              () =>
                state.age < 18
                  ? show(L("JOBS_AND_TOO_YOUNG"), L("MY_JOB_YOU_MUST_BE_AT_LEAST", { BRANCH: branch }))
                  : state.degree
                    ? hireJob(officer, "military", officer.emp)
                    : notice(
                        FL_I18N.L("LIFE_EVENTS_REJECTED"),
                        L("MY_JOB_YOUR_APPLICATION_TO_JOIN_THE", { BRANCH: branch }),
                        null,
                        true,
                        `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${FL_I18N.L("MY_JOB_NO_COLLEGE_DEGREE")}</td></tr></table>`,
                      ),
            ],
          ],
        });
      }),
  );
}
// =================================================================================================
// 2. WORKING HARDER AND YEARLY MILITARY EVENTS
// =================================================================================================
function workHarder() {
  const job = state.job;
  if (job) {
    if (!job.worked) {
      job.worked = true;
      job.perf = Math.min(100, (job.perf ?? 50) + rint(8, 15));
      state.stats.Happiness = Math.max(0, state.stats.Happiness - 2);
      say(L("MY_JOB_I_BEGAN_WORKING_HARDER_AT", { EMP: job.emp || L("MY_JOB_MY_JOB") }));
    }
    screen.classList.remove("open");
    renderStats();
    notice(L("MY_JOB_HARD_WORKER"), L("MY_JOB_YOU_BEGAN_WORKING_HARDER_AT", { EMP: job.emp || L("MY_JOB_YOUR_JOB") }), null, true);
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !isOldEra() || state.country !== "us" || state.prison) {
    return;
  }
  const job = state.job;
  const mil = job && job.mil1800;
  const year = yearNow();
  if (mil && state.age >= mil.end) {
    queuePopup(() =>
      jCard({
        tag: FL_I18N.L("AVATAR_AND_MILITARY"),
        iconSrc: job.icon,
        title: L("MY_JOB_ENLISTMENT_OVER"),
        lead: L("MY_JOB_YOUR_YEAR_ENLISTMENT_IN_THE", { TERM: mil.term, NAME: mil.name }),
        choices: [
          [
            "Re-enlist",
            () => {
              mil.end = state.age + mil.term;
              job.perf = Math.min(100, (job.perf ?? 50) + 5);
              say(L("MY_JOB_I_RE_ENLISTED_IN_THE", { NAME: mil.name, TERM: mil.term }));
            },
          ],
          [L("MY_JOB_TAKE_MY_DISCHARGE"), () => mil1800Leave()],
        ],
      }),
    );
  }
  if (mil && year === 1898 && !state.war1898 && /army|navy|marines|revenue/.test(mil.k)) {
    state.war1898 = true;
    const lines = {
      army: [
        L("MY_JOB_YOUR_REGIMENT_SHIPS_OUT_TO"),
        L("MY_JOB_CHARGE_UP_THE_SAN_JUAN"),
        L("MY_JOB_GUARD_THE_SUPPLY_LINES"),
      ],
      navy: [
        L("MY_JOB_YOUR_SHIP_STEAMS_INTO_MANILA"),
        L("MY_JOB_MAN_THE_GUNS"),
        L("MY_JOB_KEEP_THE_ENGINES_RUNNING"),
      ],
      marines: [
        L("MY_JOB_YOUR_BATTALION_LANDS_AT_GUANTA"),
        L("MY_JOB_TAKE_THE_HEIGHTS"),
        L("MY_JOB_HOLD_THE_BEACH"),
      ],
      revenue: [
        L("MY_JOB_YOUR_CUTTER_IS_ATTACHED_TO"),
        L("MY_JOB_TOW_A_CRIPPLED_TORPEDO_BOAT"),
        L("MY_JOB_PATROL_THE_BLOCKADE"),
      ],
    }[mil.k];
    queuePopup(() =>
      jCard({
        tag: FL_I18N.L("MY_JOB_WAR"),
        iconSrc: job.icon,
        title: L("MY_JOB_WAR_WITH_SPAIN"),
        lead: `${FL_I18N.L("MY_JOB_THE_UNITED_STATES_HAS_DECLARED", { LINES: lines[0] })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            lines[1],
            () =>
              chance(0.15)
                ? eraResult(L("MY_JOB_WAR_WITH_SPAIN_2"), job.icon, [
                    1,
                    L("MY_JOB_I_WAS_WOUNDED_DURING_THE"),
                    {
                      Health: -30,
                      Happiness: -8,
                    },
                  ])
                : eraResult(L("MY_JOB_WAR_WITH_SPAIN_2"), job.icon, [
                    1,
                    L("MY_JOB_I_WAS_COMMENDED_FOR_BRAVERY"),
                    {
                      Respect: 8,
                      Happiness: 6,
                    },
                    () => {
                      job.perf = Math.min(100, (job.perf ?? 50) + 15);
                    },
                  ]),
          ],
          [
            lines[2],
            () =>
              chance(0.2)
                ? eraResult(L("MY_JOB_WAR_WITH_SPAIN_2"), job.icon, [
                    1,
                    L("MY_JOB_I_CAUGHT_YELLOW_FEVER_DURING"),
                    {
                      Health: -20,
                    },
                  ])
                : eraResult(L("MY_JOB_WAR_WITH_SPAIN_2"), job.icon, [
                    1,
                    L("MY_JOB_I_SERVED_STEADILY_THROUGH_THE"),
                    {
                      Respect: 3,
                    },
                  ]),
          ],
        ],
      }),
    );
  }
  if (mil || PG() !== "m") {
    return;
  }
  const confed = inConfederacy();
  const unionDraft = !confed && year >= 1863 && year <= 1865 && state.age >= 20 && state.age <= 45;
  const confDraft =
    confed && year >= 1862 && state.age >= (year >= 1864 ? 17 : 18) && state.age <= (year >= 1864 ? 50 : 35);
  if ((!unionDraft && !confDraft) || state.draftYear === year || !chance(0.35)) {
    return;
  }
  state.draftYear = year;
  const branch = mil1800Branches()[0];
  const cost = rint(400, 1000);
  const isTrade =
    /Blacksmith|Railway|Clergyman|Priest|Doctor|Surgeon|Schoolteacher|Printer|Pharmacist|Midwife|Professor/;
  queuePopup(() =>
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: branch.ico,
      title: FL_I18N.L("MY_JOB_DRAFTED"),
      lead: confed
        ? L("MY_JOB_THE_CONFEDERATE_CONSCRIPTION_ACT_HAS", { NAME: branch.name })
        : L("MY_JOB_YOUR_NAME_WAS_DRAWN_IN", { NAME: branch.name }),
      choices: [
        [L("MY_JOB_REPORT_FOR_DUTY"), () => mil1800Join(branch, false, FL_I18N.L("JOBS_AND_INFANTRY"), false, true)],
        ...(!confed && year <= 1864
          ? [
              [
                L("MY_JOB_PAY_THE_COMMUTATION_FEE", { USD: usd(300) }),
                () => {
                  if (state.money < 300) {
                    return notice(
                      L("MY_JOB_NOT_ENOUGH_MONEY"),
                      L("MY_JOB_YOU_DON_T_HAVE", { USD: usd(300) }),
                      () => mil1800Join(branch, false, FL_I18N.L("JOBS_AND_INFANTRY"), false, true),
                      true,
                    );
                  }
                  state.money -= 300;
                  return eraResult(FL_I18N.L("MY_JOB_DRAFTED_2"), branch.ico, [
                    1,
                    L("MY_JOB_I_PAID_THE_COMMUTATION_FEE", { USD: usd(300) }),
                    {
                      Respect: -2,
                    },
                  ]);
                },
              ],
            ]
          : []),
        ...(confed && state.job && isTrade.test(state.job.t)
          ? [
              [
                L("MY_JOB_CLAIM_AN_EXEMPTION"),
                () =>
                  eraResult(FL_I18N.L("MY_JOB_DRAFTED_2"), branch.ico, [
                    1,
                    L("MY_JOB_I_WAS_EXEMPTED_FROM_THE", { VALUE: /^[AEIOU]/.test(state.job.t) ? "an" : "a", TO_LOWER_CASE: state.job.t.toLowerCase() }),
                    {},
                  ]),
              ],
            ]
          : []),
        ...(!confed || year <= 1863
          ? [
              [
                L("MY_JOB_HIRE_A_SUBSTITUTE", { USD: usd(cost) }),
                () => {
                  if (state.money < cost) {
                    return notice(
                      L("MY_JOB_NOT_ENOUGH_MONEY"),
                      L("MY_JOB_A_SUBSTITUTE_WANTS", { USD: usd(cost) }),
                      () => mil1800Join(branch, false, FL_I18N.L("JOBS_AND_INFANTRY"), false, true),
                      true,
                    );
                  }
                  state.money -= cost;
                  return eraResult(FL_I18N.L("MY_JOB_DRAFTED_2"), branch.ico, [
                    1,
                    L("MY_JOB_I_PAID_FOR_A_SUBSTITUTE", { USD: usd(cost) }),
                    {
                      Respect: -3,
                    },
                  ]);
                },
              ],
            ]
          : []),
        [
          confed ? L("MY_JOB_HIDE_FROM_THE_CONSCRIPTION_OFFICERS") : L("MY_JOB_DODGE_THE_DRAFT"),
          () => {
            if (chance(0.4)) {
              say(L("MY_JOB_I_WAS_CAUGHT_DODGING_THE"));
              eraFx({
                Respect: -8,
              });
              return mil1800Join(branch, false, FL_I18N.L("JOBS_AND_INFANTRY"), false, true);
            }
            return eraResult(FL_I18N.L("MY_JOB_DRAFTED_2"), branch.ico, [
              1,
              L("MY_JOB_I_DODGED_THE_DRAFT_AND"),
              {
                Respect: -6,
                Happiness: -3,
              },
            ]);
          },
        ],
      ],
    }),
  );
});
document.getElementById("ageBtn").addEventListener("click", () => {
  const job = state.job;
  const mil = job && job.mil1800;
  if (state.dead || state.prison || !mil || !job.ladder) {
    return;
  }
  const year = yearNow();
  const war = civilWar() || year === 1898 || (year >= 1846 && year <= 1848) || (year >= 1812 && year <= 1815);
  job.milYrs = (job.milYrs || 0) + 1;
  job.perf = clamp((job.perf ?? 50) + rint(-3, 6) + (war ? 2 : 0));
  const next = job.ladder[(job.rank || 0) + 1];
  const yearsInRank = job.milYrs - (job.lastPromo || 0);
  if (
    next &&
    yearsInRank >= (war ? 1 : 2) &&
    chance(Math.min(0.85, 0.2 + (job.perf - 40) / 120 + (war ? 0.2 : 0) + (state.stats.Smarts || 50) / 1000))
  ) {
    job.rank = (job.rank || 0) + 1;
    job.t = next.t;
    job.pay = eraCash(next.pay);
    job.lastPromo = job.milYrs;
    job.promos = (job.promos || 0) + 1;
    job.perf = Math.max(45, job.perf - 8);
    state.respect = clamp((state.respect ?? 40) + 2);
    renderAvatar();
    renderStats();
    say(L("MY_JOB_I_WAS_PROMOTED_TO_IN", { T: job.t, NAME: mil.name }));
    queuePopup(() =>
      notice(
        FL_I18N.L("MY_JOB_PROMOTED"),
        L("MY_JOB_YOUR_COMMANDING_OFFICER_HAS_PROMOTED", { T: job.t, USD: usd(next.monthly) }),
        null,
        true,
      ),
    );
    return;
  }
  if (!next && !mil.officer && war && job.perf >= 75 && chance(0.2)) {
    const branch = mil1800Branches().find((entry) => entry.k === mil.k);
    if (!branch) {
      return;
    }
    const ladder = mil1800Ladder(branch, true, false, false);
    const firstStep = ladder[0];
    Object.assign(job, {
      t: firstStep.t,
      pay: eraCash(firstStep.pay),
      ladder: ladder,
      rank: 0,
      lastPromo: job.milYrs,
      promos: (job.promos || 0) + 1,
    });
    mil.officer = true;
    state.respect = clamp((state.respect ?? 40) + 6);
    renderAvatar();
    renderStats();
    say(
      L("MY_JOB_I_WAS_GIVEN_A_BATTLEFIELD", { VALUE: /^[AEIOU]/.test(firstStep.t) ? "an" : "a", T: firstStep.t }),
    );
    queuePopup(() =>
      notice(
        L("MY_JOB_BATTLEFIELD_COMMISSION"),
        L("MY_JOB_FOR_YOUR_COURAGE_UNDER_FIRE", { VALUE: /^[AEIOU]/.test(firstStep.t) ? "an" : "a", T: firstStep.t, USD: usd(firstStep.monthly) }),
        null,
        true,
      ),
    );
  }
});
// =================================================================================================
// 3. MY JOB CARD AND PROMOTIONS
// =================================================================================================
jmX.onclick = () => jmWrap.classList.remove("open");
jmWrap.onclick = (event) => {
  if (event.target === jmWrap) {
    jmWrap.classList.remove("open");
  }
};
const CARD_X =
  '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
const nextRank = () => state.job && state.job.ladder[state.job.rank + 1];
function openMyJob() {
  const job = state.job;
  const next = nextRank();
  ev.innerHTML = `
      <div class="jm-x" id="propX">${CARD_X}</div>
      <div class="jm-tag">${FL_I18N.L("GAME_HTML_JOB")}</div>
      <h4><img src="${job.icon}" alt=""><span>${job.t}</span></h4>
      <div class="lead">${job.emp}</div>
      <table><tbody>
        <tr><td><b>${FL_I18N.L("JOBS_AND_SALARY")}</b> ${job.mil1800 ? FL_I18N.L("JOBS_AND_A_MONTH", { USD: usd(Math.round(job.pay / 12)) }) : `${usd(job.pay)}/yr`}</td></tr>
        <tr><td><b>${FL_I18N.L("JOBS_AND_EMPLOYER_2")}</b> ${job.emp}</td></tr>
        ${job.mil1800 ? `<tr><td><b>${FL_I18N.L("MY_JOB_ENLISTMENT_ENDS")}</b> ${job.mil1800.end > state.age ? `age ${job.mil1800.end}` : L("MY_JOB_THIS_YEAR")}</td></tr>` : ""}
        <tr><td><b>${FL_I18N.L("MY_JOB_YEARS_IN_THIS_ROLE")}</b> ${job.yrs}</td></tr>
        <tr><td><b>${FL_I18N.L("JOBS_AND_CAREER")}</b> ${FL_I18N.L("JOBS_AND_RANK_OF", { VALUE: job.rank + 1, LENGTH: job.ladder.length })}</td></tr>
        <tr><td><b>${FL_I18N.L("MY_JOB_NEXT_PROMOTION")}</b> ${next ? `${next.t} (${job.mil1800 ? FL_I18N.L("JOBS_AND_A_MONTH", { USD: usd(next.monthly || Math.round(yearlyOf(next) / 12)) }) : `${usd(yearlyOf(next))}/yr`})` : L("MY_JOB_TOP_OF_THE_LADDER")}</td></tr>
      </tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("JOBS_AND_PERFORMANCE")}</b><i><u class="${job.perf < 50 ? "o" : ""}" style="width:${job.perf}%"></u></i></div>
      ${next ? `<button class="jm-apply ev-btn" data-w="promo">${job.asked ? L("MY_JOB_ALREADY_ASKED_THIS_YEAR") : L("MY_JOB_ASK_FOR_A_PROMOTION")}</button>` : ""}`;
  document.getElementById("propX").onclick = () => evWrap.classList.remove("open");
  ev.querySelectorAll("[data-w]").forEach(
    (button) =>
      (button.onclick = () => {
        const action = button.dataset.w;
        if (action === "work") {
          evWrap.classList.remove("open");
          return workHarder();
        }
        if (action === "promo") {
          if (job.asked) {
            return;
          }
          job.asked = true;
          const chance =
            job.yrs < 1 ? 0.05 : job.perf >= 80 ? 0.75 : job.perf >= 65 ? 0.45 : job.perf >= 50 ? 0.2 : 0.05;
          if (Math.random() < chance) {
            evWrap.classList.remove("open");
            return promote();
          } else {
            job.perf = Math.max(0, job.perf - 5);
            log.lastElementChild.insertAdjacentHTML(
              "beforeend",
              `<p>${FL_I18N.L("MY_JOB_I_ASKED_FOR_A_PROMOTION")}</p>`,
            );
            evWrap.classList.remove("open");
            return show(
              L("MY_JOB_PROMOTION_DENIED"),
              job.yrs < 1
                ? L("MY_JOB_YOUR_BOSS_SAYS_YOU_JUST")
                : L("MY_JOB_YOUR_BOSS_SAYS_YOUR_PERFORMANCE"),
            );
          }
        }
        evWrap.classList.remove("open");
        log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${FL_I18N.L("MY_JOB_I_QUIT_MY_JOB_AS", { T: job.t })}</p>`);
        state.job = null;
        renderAvatar();
        openOccupation();
      }),
  );
  evWrap.classList.add("open");
}
function promote() {
  const job = state.job;
  const next = nextRank();
  if (!next) {
    return;
  }
  const info = {
    t: job.t,
    pay: job.pay,
  };
  Object.assign(job, {
    t: next.t,
    pay: yearlyOf(next),
    rank: job.rank + 1,
    yrs: 0,
    perf: Math.max(40, job.perf - 15),
    icon: jobIcon(next),
  });
  log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${FL_I18N.L("MY_JOB_I_WAS_PROMOTED_TO", { T: job.t })}</p>`);
  renderAvatar();
  renderStats();
  const close = () =>
    evWrap.classList.contains("open") ||
    jmWrap.classList.contains("open") ||
    toast.classList.contains("show") ||
    state.dead
      ? setTimeout(close, 500)
      : promotionCard(info);
  close();
}
function promotionCard(info) {
  const job = state.job;
  play("achievement");
  ev.innerHTML = `
      <div class="jm-x" id="propX">${CARD_X}</div>
      <div class="jm-tag">${FL_I18N.L("MY_JOB_PROMOTION")}</div>
      <h4><img src="emoji/1f389.png" alt=""><span>${FL_I18N.L("MY_JOB_PROMOTED")}</span></h4>
      <div class="lead">${FL_I18N.L("MY_JOB_YOUR_HARD_WORK_PAID_OFF")} <b>${job.t}</b> at ${job.emp}.</div>
      <table><tbody>
        <tr><td><b>${FL_I18N.L("MY_JOB_OLD_TITLE")}</b> ${info.t}</td></tr>
        <tr><td><b>${FL_I18N.L("MY_JOB_NEW_TITLE")}</b> ${job.t}</td></tr>
        <tr><td><b>${FL_I18N.L("JOBS_AND_SALARY")}</b> ${usd(info.pay)} → ${usd(job.pay)}</td></tr>
        <tr><td><b>${FL_I18N.L("JOBS_AND_RANK")}</b> ${job.rank + 1} of ${job.ladder.length}</td></tr>
      </tbody></table>
      <button class="jm-apply ev-btn" id="promoOk">${FL_I18N.L("WORK_EVENTS_AWESOME")}</button>`;
  document.getElementById("propX").onclick = document.getElementById("promoOk").onclick = () =>
    evWrap.classList.remove("open");
  evWrap.classList.add("open");
}
// =================================================================================================
// 4. MEDALS AND VETERAN STATUS
// =================================================================================================
const isMil = () => !!state.job && !!MIL_RANKS[state.job.c];
const MIL_SEA = (name) => name === "Navy" || name === "Coast Guard";
const MEDALS = {
  "Purple Heart": ["medal-purpleheart", L("MY_JOB_WOUNDED_IN_ACTION")],
  "Bronze Star": ["medal-bronzestar", L("MY_JOB_HEROIC_SERVICE_IN_A_COMBAT")],
  "Silver Star": ["medal-silverstar", L("MY_JOB_GALLANTRY_IN_ACTION")],
  "Medal of Honor": ["medal-first", L("MY_JOB_CONSPICUOUS_GALLANTRY_ABOVE_AND_BEYOND")],
  "State Medal": ["sports-medal", L("MY_JOB_THE_STATE_AWARD_FOR_COURAGE")],
  "Distinguished Service Cross": ["medal-first", L("MY_JOB_EXTRAORDINARY_HEROISM_IN_COMBAT")],
  "Army Commendation Medal": ["medal-army-com", L("MY_JOB_SUSTAINED_MERITORIOUS_SERVICE_OR_ACTS")],
  "Navy & Marine Achievement Medal": ["medal-navy-ach", L("MY_JOB_OUTSTANDING_ACHIEVEMENT_OR_MERITORIOUS_SERVICE")],
  "Air Force Achievement Medal": ["medal-af-ach", L("MY_JOB_OUTSTANDING_ACHIEVEMENT_OR_MERITORIOUS_SERVICE")],
  "Good Conduct Medal": ["medal-third", L("MY_JOB_EXEMPLARY_BEHAVIOR_AND_EFFICIENCY")],
};
const MEDAL_VALUE = {
  "Purple Heart": [800, 3500],
  "Bronze Star": [500, 2500],
  "Silver Star": [2500, 12000],
  "Medal of Honor": [250000, 1500000],
  "Distinguished Service Cross": [8000, 45000],
  "Army Commendation Medal": [60, 250],
  "Navy & Marine Achievement Medal": [50, 200],
  "Air Force Achievement Medal": [50, 180],
  "State Medal": [150, 900],
  "Good Conduct Medal": [30, 120],
};
const medalValue = (name) => {
  const [low, high] = MEDAL_VALUE[name] || [100, 600];
  const value = rint(low, high);
  if (value >= 10000) {
    return Math.round(value / 1000) * 1000;
  } else {
    return Math.round(value / 10) * 10;
  }
};
function awardMedal(name, options = {}) {
  const [icon] = MEDALS[name];
  state.medals.push({
    name: name,
    ico: icon,
    age: state.age,
    year: state.birthYear + state.age,
    branch: state.job ? state.job.c : FL_I18N.L("AVATAR_AND_MILITARY"),
    rank: state.job ? state.job.t : "",
    value: medalValue(name),
    ...options,
  });
  play("achievement");
  return name;
}
state.medals = [];
MEDALS.Veteran = ["medal-military", L("MY_JOB_SERVED_SIX_OR_MORE_YEARS")];
MEDAL_VALUE.Veteran = [0, 0];
const inService = () => !!state.job && (!!MIL_RANKS[state.job.c] || !!state.job.mil1800);
function vetCheck() {
  if (state.dead || inService() || (state.milYears || 0) < 6 || state.medals.some((person) => person.vet)) {
    return;
  }
  const vet = state.veteran;
  const branch =
    vet && !vet.dishonorable
      ? vet.branch
      : !state.veteran1800 || (vet && vet.dishonorable)
        ? null
        : state.veteran1800;
  if (branch) {
    state.medals.push({
      name: FL_I18N.L("MY_JOB_VETERAN"),
      ico: "medal-military",
      vet: true,
      age: state.age,
      year: state.birthYear + state.age,
      branch: branch,
      rank: "",
      value: 0,
    });
    play("achievement");
    say(L("MY_JOB_I_EARNED_MY_VETERAN_BADGE", { MIL_YEARS: state.milYears, BRANCH: branch }));
    queuePopup(() =>
      notice(
        FL_I18N.L("MY_JOB_VETERAN"),
        `${FL_I18N.L("MY_JOB_YOU_SERVED_YEARS_IN_THE", { MIL_YEARS: state.milYears, BRANCH: branch })}<br><br>${FL_I18N.L("MY_JOB_YOU_EARNED_THE_VETERAN_BADGE")}`,
        null,
        true,
        '<img src="mil/medal-military.png" alt="" style="width:64px;margin-top:12px">',
      ),
    );
  }
}
// =================================================================================================
// 5. MINEFIELD GAME
// =================================================================================================
function minefieldGame(result, tr) {
  const terrain = MIL_SEA(state.job.c) ? FL_I18N.L("MY_JOB_SEA") : FL_I18N.L("MY_JOB_LAND");
  const cells = Array.from(
    {
      length: 64,
    },
    () => ({
      mine: false,
      open: false,
      flag: false,
      n: 0,
    }),
  );
  let done = false;
  let exploded = false;
  let flags = 0;
  let alive = true;
  let pending = false;
  const neighbors = (cell) => {
    const row = Math.floor(cell / 8);
    const col = cell % 8;
    const list = [];
    for (let dRow = -1; dRow <= 1; dRow++) {
      for (let dCol = -1; dCol <= 1; dCol++) {
        const nextRow = row + dRow;
        const nextCol = col + dCol;
        if ((dRow || dCol) && nextRow >= 0 && nextCol >= 0 && nextRow < 8 && nextCol < 8) {
          list.push(nextRow * 8 + nextCol);
        }
      }
    }
    return list;
  };
  const placeMines = (safe) => {
    const skip = new Set([safe, ...neighbors(safe)]);
    let placed = 0;
    while (placed < 10) {
      const spot = rint(0, 63);
      if (!cells[spot].mine && !skip.has(spot)) {
        cells[spot].mine = true;
        placed++;
      }
    }
    cells.forEach((cell, pos) => (cell.n = neighbors(pos).filter((idx) => cells[idx].mine).length));
    done = true;
  };
  ev.innerHTML = `<div class="jcw mine">
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("AVATAR_AND_MILITARY")}</div>
      <h4><img src="flags/${result[1]}.png" alt="" style="border-radius:50%"><span>${FL_I18N.L("MY_JOB_DEPLOYMENT")}</span></h4>
      <div class="lead">${FL_I18N.L("MY_JOB_CLEAR_THE_SQUARES_THAT_DON")}</div>
      <div class="mine-flags"><img src="mil/FlagNotice.png" alt=""><div><b>${FL_I18N.L("MY_JOB_MINES_FLAGGED")} <span id="mfN">0</span>/10</b><span>${FL_I18N.L("MY_JOB_LONG_PRESS_ON_A_SQUARE")}</span></div></div>
      <div class="mine-board" style="background-image:url(mil/Background${terrain}.png)"><div class="mine-grid" id="mineGrid"></div></div>
      <button class="jm-apply ev-btn gd" id="mDet">${FL_I18N.L("MY_JOB_USE_A_METAL_DETECTOR")}</button>
      <button class="jm-apply ev-btn" id="mDesert">${FL_I18N.L("MY_JOB_DESERT_MY_POST")}</button></div>`;
  ev.classList.remove("death18");
  ev.style.overflow = "";
  const grid = document.getElementById("mineGrid");
  grid.innerHTML = cells.map((cell, index) => `<div class="mc" data-i="${index}"></div>`).join("");
  const colors = ["", "#f4e000", "#2ec4f0", "#ff4b4b", "#c86bff", "#ff9a2e", "#2ee0a0", "#fff", "#ccc"];
  const paint = (which = -1) =>
    grid.querySelectorAll(".mc").forEach((div) => {
      const index = +div.dataset.i;
      const cell = cells[index];
      let image = cell.open ? "RevealedSpot" : cell.flag ? "FlaggedSpot" : "CoveredSpot";
      let label = "";
      if (exploded && cell.mine && !cell.flag) {
        image = index === which ? "ExplodedMine" : "RevealedSpot";
        if (index !== which) {
          label = `<img class="mm" src="mil/RevealedMine${terrain}.png">`;
        }
      }
      if (exploded && cell.flag && !cell.mine) {
        image = "RevealedIncorrectlyFlaggedMine";
      }
      if (!pending || exploded || cell.open) {
        div.innerHTML = `<img src="mil/${image}${terrain}.png" alt="">${label}${cell.open && cell.n && !cell.mine ? `<b style="color:${colors[cell.n]}">${cell.n}</b>` : ""}`;
      } else {
        div.innerHTML = `<img src="mil/RevealedSpot${terrain}.png" alt="">${cell.mine ? `<img class="mm" src="mil/RevealedMine${terrain}.png" alt="">` : ""}<img class="xr" src="mil/${image}${terrain}.png" alt="">`;
      }
    });
  const flood = (start) => {
    const stack = [start];
    while (stack.length) {
      const cur = stack.pop();
      const cell = cells[cur];
      if (!cell.open && !cell.flag) {
        cell.open = true;
        if (!cell.n) {
          neighbors(cur).forEach((next) => {
            if (!cells[next].open && !cells[next].mine) {
              stack.push(next);
            }
          });
        }
      }
    }
  };
  const finish = (won, index) => {
    exploded = true;
    paint(index);
    setTimeout(
      () => {
        evWrap.classList.remove("open");
        tr(won ? "cleared" : "boom");
      },
      won ? 600 : 1100,
    );
  };
  const toggleFlag = (index) => {
    if (!exploded && !cells[index].open) {
      cells[index].flag = !cells[index].flag;
      flags += cells[index].flag ? 1 : -1;
      document.getElementById("mfN").textContent = flags;
      paint();
    }
  };
  grid.querySelectorAll(".mc").forEach((event) => {
    const index = +event.dataset.i;
    let timer = null;
    let held = false;
    event.addEventListener("pointerdown", () => {
      held = false;
      timer = setTimeout(() => {
        held = true;
        toggleFlag(index);
      }, 400);
    });
    event.addEventListener("pointerup", () => {
      clearTimeout(timer);
      if (!held) {
        ((at) => {
          if (exploded) {
            return;
          }
          const cell = cells[at];
          if (!cell.flag) {
            if (cell.open) {
              if (!cell.n || neighbors(at).filter((j) => cells[j].flag).length !== cell.n) {
                return;
              }
              const free = neighbors(at).find(
                (other) => !cells[other].flag && !cells[other].open && cells[other].mine,
              );
              if (free != null) {
                crimeSnd("MineExplosion");
                hurt();
                return finish(false, free);
              } else {
                neighbors(at).forEach((from) => {
                  if (!cells[from].flag && !cells[from].open) {
                    flood(from);
                  }
                });
                play("choice");
                paint();
                if (cells.every((k) => k.mine || k.open)) {
                  cells.forEach((k) => {
                    if (k.mine) {
                      k.flag = true;
                    }
                  });
                  finish(true);
                }
                return;
              }
            }
            if (!done) {
              placeMines(at);
            }
            if (cell.mine) {
              crimeSnd("MineExplosion");
              hurt();
              return finish(false, at);
            }
            flood(at);
            play("choice");
            paint();
            if (cells.every((k) => k.mine || k.open)) {
              cells.forEach((k) => {
                if (k.mine) {
                  k.flag = true;
                }
              });
              finish(true);
            }
          }
        })(index);
      }
    });
    event.addEventListener("pointerleave", () => clearTimeout(timer));
    event.addEventListener("contextmenu", (evt) => {
      evt.preventDefault();
      clearTimeout(timer);
      held = true;
      toggleFlag(index);
    });
  });
  document.getElementById("mDet").onclick = () => {
    if (alive && !exploded) {
      if (!done) {
        placeMines(rint(0, 63));
      }
      alive = false;
      pending = true;
      paint();
      document.getElementById("mDet").style.opacity = 0.5;
    }
  };
  document.getElementById("mDesert").onclick = () => {
    if (!exploded) {
      exploded = true;
      evWrap.classList.remove("open");
      tr("desert");
    }
  };
  paint();
  evWrap.classList.add("open");
}
// =================================================================================================
// 6. PAY TABLES AND THE MILITARY AGE EVENT
// =================================================================================================
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead && inService()) {
    state.milYears = (state.milYears || 0) + 1;
  }
  setTimeout(vetCheck, 400);
});
setInterval(vetCheck, 2000);
// Enlisted and officer pay (per month) and the years needed for each rung of the ladder.
const MIL_ENL_PAY = [24200, 27100, 28500, 33800, 38800, 46700, 60000, 70500, 86000];
const MIL_ENL_YRS = [0, 1, 1.5, 2.5, 4.5, 8, 13, 17, 20];
const MIL_OFF_PAY = [45900, 56500, 73000, 96000, 118000, 146000, 176000, 199000, 218000, 221900];
const MIL_OFF_YRS = [0, 2, 4, 10, 16, 22, 26, 29, 31, 33];
const milOfficer = (job) => job.ladder && job.ladder[0] && job.ladder[0].edu === "University";
const MIL_PLACES = [
  L("MY_JOB_A_DEADLY_REBEL_ENCAMPMENT_IN"),
  L("MY_JOB_A_WAR_TORN_OUTPOST_INSIDE"),
  L("MY_JOB_A_DANGEROUS_MILITANT_SECTOR_OF"),
  L("MY_JOB_TERRORIST_CONTROLLED_WILDERNESS_IN"),
  L("MY_JOB_AN_UNSTABLE_WAR_ZONE_IN"),
  L("MY_JOB_AN_UNSTABLE_GUERILLA_CONTROLLED_REGION"),
];
const MIL_SEA_PLACES = [L("MY_JOB_THE_WATERS_OFF"), L("MY_JOB_NASTY_OCEAN_CHANNELS_OFF"), L("MY_JOB_A_CONTESTED_SHIPPING_LANE_OFF")];
const MIL_COUNTRIES = [
  [FL_I18N.L("MY_JOB_AFGHANISTAN"), "af"],
  [FL_I18N.L("MY_JOB_IRAQ"), "iq"],
  [FL_I18N.L("MY_JOB_SYRIA"), "sy"],
  [FL_I18N.L("MY_JOB_JORDAN"), "jo"],
  [FL_I18N.L("MY_JOB_CHINA"), "cn"],
  [FL_I18N.L("MY_JOB_INDIA"), "in"],
  [FL_I18N.L("MY_JOB_IRAN"), "ir"],
  [FL_I18N.L("MY_JOB_PAKISTAN"), "pk"],
  [FL_I18N.L("MY_JOB_UKRAINE"), "ua"],
  [FL_I18N.L("MY_JOB_LEBANON"), "lb"],
  [FL_I18N.L("MY_JOB_VIETNAM"), "vn"],
  [FL_I18N.L("MY_JOB_RUSSIA"), "ru"],
  [FL_I18N.L("MY_JOB_EGYPT"), "eg"],
  [FL_I18N.L("MY_JOB_COLOMBIA"), "co"],
];
const MIL_ICON = (name) => milLogo(name);
{
  const icons = {
    Army: L("JOBS_LIEUTENANT_GENERAL"),
    "Air Force": L("JOBS_LIEUTENANT_GENERAL"),
    Marines: L("JOBS_LIEUTENANT_GENERAL"),
    Navy: L("JOBS_VICE_ADMIRAL"),
    "Coast Guard": L("JOBS_VICE_ADMIRAL"),
  };
  Object.entries(MIL_RANKS).forEach(([name, [, pair]]) => {
    if (!pair.includes(icons[name])) {
      pair.splice(pair.length - 1, 0, icons[name]);
    }
  });
}
// Keeps the original milLadder so the wrapper below can call it.
const _milLadder = milLadder;
// =================================================================================================
// 7. DEPLOYMENTS
// =================================================================================================
function marchSnd() {
  const sound = new Audio("sounds/marching-boots.mp3");
  sound.volume = 0.9;
  sound.play().catch(() => {});
  setTimeout(() => {
    const timer = setInterval(() => {
      sound.volume = Math.max(0, sound.volume - 0.09);
      if (sound.volume <= 0) {
        clearInterval(timer);
        sound.pause();
      }
    }, 80);
  }, 3400);
}
function deployment() {
  const job = state.job;
  const code = job.c;
  const sea = MIL_SEA(code);
  const country = pickR(MIL_COUNTRIES);
  const place = pickR(sea ? MIL_SEA_PLACES : MIL_PLACES);
  marchSnd();
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: MIL_ICON(code),
    title: FL_I18N.L("MY_JOB_DEPLOYMENT"),
    surprise: true,
    lead: `${FL_I18N.L("MY_JOB_YOUR_COMMANDING_OFFICER_HAS_ORDERED", { PLACE: place, COUNTRY: country[0] })}<br><br>${FL_I18N.L("MY_JOB_HOW_WILL_YOU_REACT")}`,
    choices: [
      [
        pickR([L("MY_JOB_SIR_YES_SIR"), "Hoo-rah"]),
        () => {
          say(L("MY_JOB_I_EAGERLY_ACCEPTED_A_DEPLOYMENT", { PLACE: place, COUNTRY: country[0] }));
          minefieldGame(country, (outcome) => deployResult(outcome, country));
        },
      ],
      [
        L("KID_SOCIAL_REFUSE_TO_GO"),
        () => {
          say(L("MY_JOB_I_REFUSED_TO_DEPLOY_TO", { COUNTRY: country[0] }));
          if (chance(0.85)) {
            const branch = code;
            state.job = null;
            state.veteran = {
              ...(state.veteran || {}),
              branch: branch,
              end: state.age,
              dishonorable: true,
            };
            renderAvatar();
            return notice(
              "Court-martialed",
              L("MY_JOB_YOU_WERE_COURT_MARTIALED_FOR", { BRANCH: branch }),
            );
          }
          job.perf = clamp(job.perf - 20);
          notice(
            FL_I18N.L("MY_JOB_INSUBORDINATION"),
            L("MY_JOB_YOUR_COMMANDING_OFFICER_WROTE_YOU"),
          );
        },
      ],
    ],
  });
}
function deployResult(outcome, where) {
  const job = state.job;
  const stats = state.stats;
  const branch = job ? job.c : "military";
  if (outcome === "desert") {
    say(L("MY_JOB_I_DESERTED_MY_POST_IN", { WHERE: where[0] }));
    state.job = null;
    state.veteran = {
      ...(state.veteran || {}),
      branch: branch,
      end: state.age,
      dishonorable: true,
    };
    renderAvatar();
    if (chance(0.35)) {
      notice(
        FL_I18N.L("MY_JOB_DESERTER"),
        L("MY_JOB_YOU_DESERTED_YOUR_POST_IN", { WHERE: where[0], BRANCH: branch }),
      );
      return setTimeout(() => arrest("desertion"), 600);
    } else {
      return notice(
        FL_I18N.L("MY_JOB_DESERTER"),
        L("MY_JOB_YOU_DESERTED_YOUR_POST_IN_2", { WHERE: where[0], BRANCH: branch }),
      );
    }
  }
  if (outcome === "boom") {
    if (chance(0.6)) {
      say(L("MY_JOB_I_STEPPED_ON_A_LANDMINE", { WHERE: where[0] }));
      return setTimeout(() => die(L("MY_JOB_STEPPING_ON_A_LANDMINE_IN", { WHERE: where[0] })), 300);
    } else {
      stats.Health = rint(2, 12);
      stats.Happiness = rint(2, 10);
      stats.Looks = Math.round(stats.Looks * 0.25);
      stats.Smarts = Math.round(stats.Smarts * 0.6);
      renderStats();
      job.perf = clamp(job.perf + 5);
      say(
        L("MY_JOB_I_STEPPED_ON_A_LANDMINE_2", { WHERE: where[0], PICK_R: pickR([L("MY_JOB_A_SEARED_EAR_SPLIT_LIPS"), L("MY_JOB_A_FRIED_EYELID_AND_AN"), L("MY_JOB_A_SEARED_KNEECAP_AND_A"), L("MY_JOB_A_SEVERED_FIST_AND_A")]) }),
      );
      return notice(
        L("MY_JOB_WOUNDED_IN_ACTION"),
        L("MY_JOB_YOU_STEPPED_ON_A_LANDMINE", { WHERE: where[0] }),
        null,
        true,
      );
    }
  }
  crimeSnd("BugleSuccess");
  job.perf = clamp(job.perf + rint(12, 22));
  stats.Happiness = clamp(stats.Happiness + rint(5, 10));
  job.deployed = (job.deployed || 0) + 1;
  renderStats();
  state.minesCleared = (state.minesCleared || 0) + 1;
  const word = pickR(["valor", "heroism", "bravery", "spunk"]);
  say(L("MY_JOB_I_SERVED_MY_COUNTRY_BY", { WHERE: where[0] }));
  stateMedalEvent(word, where[0]);
}
// =================================================================================================
// 8. RANK INSIGNIA AND PAY LADDERS
// =================================================================================================
function rankInsignia(job) {
  if (isOldEra()) {
    return milLogo(job.c);
  }
  const prefix = {
    Army: "army",
    Navy: "navy",
    "Air Force": "af",
    Marines: "marines",
    "Coast Guard": "navy",
  }[job.c];
  if (prefix) {
    const officerFlag = milOfficer(job);
    if (!officerFlag && job.rank === 0) {
      return `mil/${MIL_LOGO[job.c]}.png`;
    }
    const fileName = `${prefix}-${officerFlag ? "o" : "e"}${job.rank + 1}`;
    return `mil/rank/${fileName}.${fileName === "navy-e4" || fileName === "navy-e5" ? "webp" : "png"}`;
  }
  const officer = milOfficer(job);
  const rank = job.rank;
  const sea = MIL_SEA(job.c);
  const svgUri = (s) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${s}</svg>`);
  const gold = "#e7b93c";
  const silver = "#c9ced6";
  const brown = "#6b4f12";
  if (!officer) {
    if (rank === 0) {
      return svgUri(
        `<rect x="14" y="14" width="36" height="36" rx="6" fill="${sea ? "#1d3b6e" : "#3f4a2e"}"/><text x="32" y="39" font-family="Arial" font-weight="900" font-size="12" fill="${gold}" text-anchor="middle">${sea ? "SR" : "PVT"}</text>`,
      );
    }
    const count = Math.min(3, rank === 1 || rank === 2 ? 1 : rank === 3 ? 2 : 3);
    const pips = rank === 2 ? 1 : rank >= 5 ? Math.min(3, rank - 4) : 0;
    let svg = `<rect width="64" height="64" rx="10" fill="${sea ? "#1d3b6e" : "#3f4a2e"}"/>`;
    for (let row = 0; row < count; row++) {
      svg += `<path d="M10 ${22 + row * 8} L32 ${10 + row * 8} L54 ${22 + row * 8}" stroke="${gold}" stroke-width="5.5" fill="none" stroke-linejoin="round"/>`;
    }
    for (let col = 0; col < pips; col++) {
      svg += `<path d="M12 ${40 + col * 7} Q32 ${52 + col * 7} 52 ${40 + col * 7}" stroke="${gold}" stroke-width="5" fill="none"/>`;
    }
    if (rank >= 8) {
      svg += `<path d="M32 27l2.3 4.7 5.2.8-3.8 3.6.9 5.1L32 38.8l-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z" fill="${gold}"/>`;
    }
    return svgUri(svg);
  }
  const bar = (x, height) =>
    `<rect x="${x}" y="14" width="12" height="36" rx="2" fill="${height}" stroke="${brown}" stroke-width="1"/>`;
  const star = (color) =>
    `<path d="M32 8c10 8 16 16 12 28-2 6-7 9-12 12-5-3-10-6-12-12-4-12 2-20 12-28z" fill="${color}" stroke="${brown}" stroke-width="1.2"/><path d="M32 14v40" stroke="${brown}" stroke-width="1.5"/>`;
  const parts = [bar(26, gold), bar(26, silver), bar(17, silver) + bar(35, silver), star(gold), star(silver)];
  if (rank < 5) {
    return svgUri(parts[rank]);
  }
  if (rank === 5) {
    return svgUri(
      `<path d="M6 30c8-4 14-4 18 2l8-14 8 14c4-6 10-6 18-2-6 6-12 10-18 10l-2 12h-12l-2-12c-6 0-12-4-18-10z" fill="${silver}" stroke="#7b818b" stroke-width="1.2"/>`,
    );
  }
  const extra = Math.min(4, rank - 5);
  const scale = 64 / (extra + 0.4);
  return svgUri(
    Array.from(
      {
        length: extra,
      },
      (i, pos) =>
        `<path transform="translate(${scale * (pos + 0.7)} ${32}) scale(${extra > 3 ? 0.95 : extra > 2 ? 1.15 : 1.6})" d="M0-10l2.9 6 6.6.9-4.8 4.6 1.2 6.5L0 4.9l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="${silver}" stroke="#7b818b" stroke-width=".8"/>`,
    ).join(""),
  );
}
milLadder = (branch, officer) => {
  const steps = _milLadder(branch, officer);
  const pays = officer ? MIL_OFF_PAY : MIL_ENL_PAY;
  steps.forEach((step, i) => (step.pay = pays[Math.min(i, pays.length - 1)]));
  return steps;
};
const milX = () => !!mods.militaryExpanded && !!isMil();
// =================================================================================================
// 9. MILITARY OCCUPATIONAL SPECIALTIES (MOS)
// =================================================================================================
// Each row: [key, name, ..., per-branch flags in entry[4] (by branch code), officer-only flag in entry[5]].
const MOS = [
  [
    "rifleman",
    FL_I18N.L("MY_JOB_RIFLEMAN"),
    "x-gun",
    [
      FL_I18N.L("MY_JOB_RIFLEMAN"),
      L("MY_JOB_AUTOMATIC_RIFLEMAN"),
      L("MY_JOB_FIRE_TEAM_LEADER"),
      L("MILEV_RANGERS_SQUAD_LEADER"),
      L("MILEV_RANGERS_PLATOON_SERGEANT"),
      L("MILEV_RANGERS_FIRST_SERGEANT"),
      L("JOBS_SERGEANT_MAJOR"),
    ],
    {
      Army: "11B",
      Marines: "0311",
      Navy: "MA",
      "Air Force": "3P0",
      "Coast Guard": "ME",
    },
  ],
  [
    "sniper",
    FL_I18N.L("MILEV_RAIDERS_SNIPER"),
    "x-bullseye",
    [
      L("MY_JOB_SNIPER_CANDIDATE_PIG"),
      L("MY_JOB_SPOTTER_HOG"),
      FL_I18N.L("MILEV_RAIDERS_SNIPER"),
      L("MY_JOB_SNIPER_TEAM_LEADER"),
      L("MY_JOB_SNIPER_SECTION_LEADER"),
      L("MY_JOB_SNIPER_INSTRUCTOR"),
      L("MY_JOB_MASTER_SNIPER"),
    ],
    {
      Army: "11B-B4",
      Marines: "0322",
      "Air Force": "1Z1",
    },
  ],
  [
    "sapper",
    FL_I18N.L("MY_JOB_SAPPER"),
    "x-bomb",
    [
      L("MY_JOB_COMBAT_ENGINEER"),
      L("MY_JOB_DEMOLITIONS_SPECIALIST"),
      FL_I18N.L("MY_JOB_BREACHER"),
      L("MY_JOB_SAPPER_TEAM_LEADER"),
      L("MY_JOB_SAPPER_SQUAD_LEADER"),
      L("MY_JOB_MASTER_BREACHER"),
    ],
    {
      Army: "12B",
      Marines: "1371",
      Navy: "EOD",
      "Air Force": "3E8",
    },
  ],
  [
    "radioman",
    FL_I18N.L("MY_JOB_RADIOMAN"),
    "x-radio",
    [
      L("MY_JOB_RADIO_OPERATOR_RTO"),
      L("MY_JOB_SENIOR_RTO"),
      L("MY_JOB_COMMO_TEAM_LEADER"),
      L("MY_JOB_SIGNAL_SECTION_CHIEF"),
      L("MY_JOB_COMMUNICATIONS_CHIEF"),
      L("MY_JOB_SIGNAL_SERGEANT_MAJOR"),
    ],
    {
      Army: "25C",
      Marines: "0621",
      Navy: "IT",
      "Air Force": "1D7",
      "Coast Guard": "OS",
    },
  ],
  [
    "tanker",
    FL_I18N.L("MY_JOB_TANKER"),
    "x-combat-helmet",
    [
      FL_I18N.L("MY_JOB_LOADER"),
      FL_I18N.L("JOBS_DRIVER"),
      FL_I18N.L("MY_JOB_GUNNER"),
      L("MY_JOB_TANK_COMMANDER"),
      L("MY_JOB_SECTION_LEADER"),
      L("MY_JOB_TANK_PLATOON_SERGEANT"),
      L("MY_JOB_MASTER_GUNNER"),
    ],
    {
      Army: "19K",
    },
  ],
  [
    "police",
    FL_I18N.L("MY_JOB_POLICEMAN"),
    "x-policeman",
    [
      FL_I18N.L("JOBS_PATROLMAN"),
      L("MY_JOB_DESK_SERGEANT"),
      L("MILEV_PARARESCUE_TEAM_LEADER"),
      L("MILEV_RANGERS_SQUAD_LEADER"),
      L("MY_JOB_PROVOST_NCO"),
      L("MY_JOB_CID_SPECIAL_AGENT"),
      L("MY_JOB_PROVOST_SERGEANT_MAJOR"),
    ],
    {
      Army: "31B",
      Marines: "5811",
      Navy: "MA",
      "Air Force": "3P0",
      "Coast Guard": "ME",
    },
  ],
  [
    "medic",
    L("MY_JOB_FIELD_MEDIC"),
    "x-stethoscope",
    [
      L("MY_JOB_MEDIC_TRAINEE"),
      L("MY_JOB_LINE_MEDIC"),
      L("MY_JOB_SENIOR_LINE_MEDIC"),
      L("MY_JOB_PLATOON_MEDIC"),
      L("MY_JOB_AID_STATION_NCOIC"),
      L("MY_JOB_MEDICAL_PLATOON_SERGEANT"),
      L("MY_JOB_SENIOR_MEDICAL_NCO"),
    ],
    {
      Army: "68W",
      Navy: "HM",
      "Air Force": "4N0",
      "Coast Guard": "HS",
    },
  ],
  [
    "intel",
    L("MY_JOB_MILITARY_INTELLIGENCE"),
    "x-satellite",
    [
      L("MY_JOB_JUNIOR_ANALYST"),
      FL_I18N.L("MY_JOB_ANALYST"),
      L("MY_JOB_SENIOR_ANALYST"),
      L("MY_JOB_INTEL_SECTION_NCOIC"),
      L("MY_JOB_ALL_SOURCE_FUSION_CHIEF"),
      L("MY_JOB_INTELLIGENCE_SERGEANT_MAJOR"),
    ],
    {
      Army: "35F",
      Marines: "0231",
      Navy: "IS",
      "Air Force": "1N0",
      "Coast Guard": "IS",
    },
  ],
  [
    "cyber",
    L("MY_JOB_CYBER_OPERATIONS"),
    "x-laptop",
    [
      L("MY_JOB_CYBER_OPERATOR_TRAINEE"),
      L("MY_JOB_CYBER_OPERATOR"),
      L("MY_JOB_SENIOR_OPERATOR"),
      L("MY_JOB_TEAM_LEAD"),
      L("MY_JOB_MISSION_ELEMENT_LEAD"),
      L("MY_JOB_CYBER_PROTECTION_TEAM_NCOIC"),
    ],
    {
      Army: "17C",
      Marines: "1721",
      Navy: "CTN",
      "Air Force": "1B4",
      "Coast Guard": "CYB",
    },
  ],
  [
    "pilot",
    FL_I18N.L("JOBS_PILOT"),
    "x-helicopter",
    [
      L("MY_JOB_STUDENT_PILOT"),
      FL_I18N.L("MY_JOB_COPILOT"),
      L("MY_JOB_AIRCRAFT_COMMANDER"),
      L("MY_JOB_FLIGHT_LEAD"),
      L("MY_JOB_INSTRUCTOR_PILOT"),
      L("MY_JOB_SQUADRON_COMMANDER"),
      L("MY_JOB_WING_COMMANDER"),
    ],
    {
      Army: "153A",
      Marines: "7565",
      Navy: "1310",
      "Air Force": "11F",
      "Coast Guard": "1500",
    },
    true,
  ],
];
const mosOf = (job) => job.mos && MOS.find((entry) => entry[0] === job.mos.key);
const mosRole = (job) => {
  const entry = mosOf(job);
  if (entry) {
    return entry[3][Math.min(job.mos.step, entry[3].length - 1)];
  } else {
    return null;
  }
};
const mosCode = (job) => {
  const entry = mosOf(job);
  if (entry) {
    return entry[4][job.c];
  } else {
    return "";
  }
};
function mosCard(retrain) {
  const job = state.job;
  const options = MOS.filter(
    (option) => option[4][job.c] && (!option[5] || milOfficer(job) || job.c === "Army"),
  );
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("AVATAR_AND_MILITARY")}</div>
      <h4><img src="mil/x-combat-helmet.png" alt=""><span>MOS</span></h4>
      <div class="lead">${retrain ? L("MY_JOB_YOU_CAN_REQUEST_TO_RETRAIN") + (job.mos ? `<br><br>${FL_I18N.L("MY_JOB_YOUR_CURRENT_MOS_IS", { MOS_OF: mosOf(job)[1], MOS_CODE: mosCode(job) })}` : "") : L("MY_JOB_YOU_HAVE_AN_OPPORTUNITY_TO")}</div>
      <label class="hr-lab">${FL_I18N.L("MY_JOB_PICK_YOUR_CAREER_TYPE")}</label>
      <div class="hr-sel"><select id="mosPick">${options.map((option) => `<option value="${option[0]}"${job.mos && job.mos.key === option[0] ? " selected" : ""}>${option[1]} (${option[4][job.c]})</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="mosGo">${retrain ? L("MY_JOB_REQUEST_RETRAINING") : L("MY_JOB_CHOOSE_MY_MOS")}</button></div>`;
  ev.style.overflow = "visible";
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("mosGo").onclick = () => {
    const pick = document.getElementById("mosPick").value;
    const choice = MOS.find((option) => option[0] === pick);
    closeCard();
    screen.classList.remove("open");
    if (job.mos && job.mos.key === pick) {
      return notice(
        "MOS",
        L("MY_JOB_YOU_ARE_ALREADY", { VALUE: /^[AEIOU]/.test(choice[1]) ? "an" : "a", TO_LOWER_CASE: choice[1].toLowerCase() }),
        null,
        true,
      );
    }
    if (retrain && !chance(0.6 + job.perf / 250)) {
      job.mosAsked = state.age;
      say(
        L("MY_JOB_MY_REQUEST_TO_RETRAIN_AS", { VALUE: /^[AEIOU]/.test(choice[1]) ? "an" : "a", TO_LOWER_CASE: choice[1].toLowerCase() }),
      );
      return notice(L("MY_JOB_REQUEST_DENIED"), L("MY_JOB_YOUR_COMMANDING_OFFICER_DENIED_YOUR"));
    }
    if (pick === "sniper" || pick === "pilot") {
      if (!chance((state.stats.Smarts + state.stats.Health) / 260 + 0.15)) {
        say(FL_I18N.L("MY_JOB_I_FAILED", { L: pick === "sniper" ? L("MY_JOB_SNIPER_SCHOOL") : L("MY_JOB_FLIGHT_SCHOOL") }));
        return notice(
          pick === "sniper" ? L("MY_JOB_WASHED_OUT") : FL_I18N.L("KID_SOCIAL_GROUNDED"),
          L("MY_JOB_YOU_WASHED_OUT_OF_YOU", { VALUE: pick === "sniper" ? L("MY_JOB_SNIPER_SCHOOL") : L("MY_JOB_FLIGHT_SCHOOL") }),
        );
      }
    }
    job.mos = {
      key: pick,
      step: 0,
      gap: rint(2, 3),
      yrs: 0,
    };
    job.mosAsked = state.age;
    renderAvatar();
    say(
      L("MY_JOB_I_AS_MOS", { VALUE: retrain ? "retrained" : L("MY_JOB_WAS_ASSIGNED"), VALUE_2: /^[AEIOU]/.test(choice[1]) ? "an" : "a", TO_LOWER_CASE: choice[1].toLowerCase(), CHOICE: choice[4][job.c] }),
    );
    notice(
      "MOS",
      L("MY_JOB_YOU_ARE_NOW", { VALUE: /^[AEIOU]/.test(choice[3][0]) ? "an" : "a", CHOICE: choice[3][0] }),
      null,
      true,
      `<table class="nt"><tr><td><b>MOS:</b> ${choice[1]} (${choice[4][job.c]})</td></tr><tr><td><b>${FL_I18N.L("MY_JOB_BRANCH")}</b> ${job.c}</td></tr></table>`,
    );
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 10. SPECIAL FORCES
// =================================================================================================
// Special forces units. Each entry has a req object with the entry requirements (age, years, health, smarts).
const SOF = [
  [
    L("MY_JOB_GREEN_BERETS"),
    FL_I18N.L("JOBS_ARMY"),
    "sf-greenberets",
    L("MY_JOB_SPECIAL_FORCES_ASSESSMENT_SELECTION"),
    [FL_I18N.L("MY_JOB_SFAS"), L("MY_JOB_ROBIN_SAGE"), L("MY_JOB_Q_COURSE")],
    2,
    0.23,
  ],
  [
    L("MY_JOB_75TH_RANGER_REGIMENT"),
    FL_I18N.L("JOBS_ARMY"),
    "sf-rangers",
    L("MY_JOB_RANGER_ASSESSMENT_SELECTION_PROGRAM"),
    [L("MY_JOB_RASP_PHASE_1"), L("MY_JOB_RASP_PHASE_2"), L("MY_JOB_RANGER_SCHOOL")],
    0,
    0.4,
  ],
  [
    L("MY_JOB_DELTA_FORCE"),
    FL_I18N.L("JOBS_ARMY"),
    "x-skull-and-bones",
    L("MY_JOB_DELTA_ASSESSMENT_SELECTION"),
    [L("MY_JOB_LAND_NAVIGATION"), L("MY_JOB_THE_LONG_WALK"), L("MY_JOB_OPERATOR_TRAINING_COURSE")],
    3,
    0.1,
  ],
  [
    L("MY_JOB_NAVY_SEALS"),
    FL_I18N.L("JOBS_NAVY"),
    "sf-seals",
    "BUD/S",
    [L("MY_JOB_FIRST_PHASE"), L("MY_JOB_HELL_WEEK"), L("MY_JOB_DIVE_PHASE"), L("MY_JOB_LAND_WARFARE")],
    0,
    0.22,
  ],
  [
    L("MY_JOB_MARINE_RAIDERS"),
    FL_I18N.L("JOBS_MARINES"),
    "sf-raiders",
    L("MY_JOB_ASSESSMENT_SELECTION"),
    [L("MY_JOB_A_S_PHASE_1"), L("MY_JOB_A_S_PHASE_2"), L("MY_JOB_INDIVIDUAL_TRAINING_COURSE")],
    2,
    0.35,
  ],
  [
    FL_I18N.L("MY_JOB_PARARESCUE"),
    L("JOBS_AIR_FORCE"),
    "sf-pararescue",
    L("MY_JOB_PARARESCUE_INDOCTRINATION"),
    [FL_I18N.L("MY_JOB_INDOC"), L("MY_JOB_COMBAT_DIVE"), L("MILEV_PARARESCUE_PARAMEDIC_COURSE")],
    0,
    0.2,
  ],
  [
    L("MY_JOB_RESCUE_SWIMMERS"),
    L("JOBS_COAST_GUARD"),
    "logo-coastguard",
    L("MY_JOB_AST_A_SCHOOL"),
    [L("MY_JOB_POOL_PHASE"), L("MY_JOB_OPEN_WATER"), L("MY_JOB_EMT_TRAINING")],
    0,
    0.3,
  ],
];
function sofCard(title, image, name, rankNeeded, score, special) {
  const job = state.job;
  const req = special.req;
  const stats = state.stats;
  const checks = [
    [
      FL_I18N.L("MY_JOB_AGE", { AGE: req.age[0], AGE_2: req.age[1] }),
      state.age >= req.age[0] && state.age <= req.age[1],
      `you're ${state.age}`,
    ],
    [
      L("MY_JOB_RANK_OR_HIGHER", { T: job.ladder[rankNeeded].t }),
      job.rank >= rankNeeded,
      `you're ${((ready = job.ladder[job.rank].t), /^[AEIOU]/i.test(ready) ? "an" : "a")} ${job.ladder[job.rank].t}`,
    ],
    ...(req.yrs
      ? [
          [
            L("MY_JOB_YEAR_IN_SERVICE", { YRS: req.yrs, VALUE: req.yrs > 1 ? "s" : "" }),
            Math.max(job.yrs || 0, job.payYears || 0) >= req.yrs,
            L("MY_JOB_YOU_HAVE", { MAX: Math.max(job.yrs || 0, job.payYears || 0) }),
          ],
        ]
      : []),
    [req.test, stats.Health >= req.health, L("MY_JOB_FITNESS_NEED", { HEALTH: stats.Health, HEALTH_2: req.health })],
    [L("MY_JOB_APTITUDE_SCORE"), stats.Smarts >= req.smarts, L("MY_JOB_SMARTS_NEED", { SMARTS: stats.Smarts, SMARTS_2: req.smarts })],
    ...(req.prior
      ? [
          [
            L("MY_JOB_COME_FROM", { JOIN: req.prior.join(" or ") }),
            req.prior.includes(job.sf),
            job.sf ? L("MY_JOB_YOU_RE_IN_THE", { SF: job.sf }) : L("MY_JOB_YOU_RE_REGULAR_MILITARY"),
          ],
        ]
      : []),
    [L("MY_JOB_HAVEN_T_TRIED_OUT_THIS"), job.sfTry !== state.age, L("MY_JOB_YOU_ALREADY_TRIED_THIS_YEAR")],
  ];
  var ready;
  const allOk = checks.every((check) => check[1]);
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: `mil/${image}.png`,
    title: title,
    close: true,
    lead: `${special.how}<br><br>${FL_I18N.L("MY_JOB_ABOUT_OF_CANDIDATES_MAKE_IT", { ROUND: Math.round(score * 100), VALUE: allOk ? "" : `<br><br><b>${FL_I18N.L("MY_JOB_YOU_DON_T_MEET_ALL")}</b>` })}`,
    rows: checks.map(([label, passed, note]) => [
      passed ? "✅" : "❌",
      `${label}${passed ? "" : ` <small>(${note})</small>`}`,
    ]),
    choices: allOk
      ? [
          [L("MY_JOB_VOLUNTEER_FOR_SELECTION"), () => sofRun(title, image, name, score, special)],
          [L("SPEND_EVENTS_NOT_NOW"), () => {}],
        ]
      : [["OK", () => {}]],
  });
}
function sofRun(title, image, name, odds, sf) {
  const job = state.job;
  const stats = state.stats;
  const req = sf.req;
  job.sfTry = state.age;
  screen.classList.remove("open");
  say(L("MY_JOB_I_VOLUNTEERED_FOR_TO_TRY", { NAME: name, TITLE: title }));
  const bonus =
    (stats.Health - req.health) / 120 + (stats.Smarts - req.smarts) / 240 + ((job.perf ?? 50) - 50) / 300;
  const stageChance = Math.pow(Math.max(0.05, odds), 1 / sf.stages.length);
  let stage = 0;
  const runStage = () => {
    const current = sf.stages[stage];
    jCard({
      tag: title,
      iconSrc: `mil/${image}.png`,
      title: `${current.t} (${stage + 1}/${sf.stages.length})`,
      surprise: true,
      lead: `${current.d}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      bars: [
        [FL_I18N.L("KID_EVENTS_HEALTH"), stats.Health],
        [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), stats.Happiness],
      ],
      choices: [
        ...current.c.map(([label, extra, msg, reason]) => [
          label,
          () => {
            stats.Health = clamp(stats.Health - rint(3, 9));
            stats.Happiness = clamp(stats.Happiness - rint(0, 4));
            renderStats();
            const water = /pool|surf|indoc|dive|open water|hell week/i.test(current.t);
            const land = /ruck|walk|land nav|forge|crucible/i.test(current.t);
            if ((water || land) && chance((water ? 0.006 : 0.004) * (stats.Health < 40 ? 2.5 : 1))) {
              say(L("MY_JOB_I_DIED_DURING_IN", { T: current.t, NAME: name }));
              return setTimeout(
                () =>
                  die(water ? L("MY_JOB_DROWNING_DURING_TRAINING", { TITLE: title }) : L("MY_JOB_HEAT_STROKE_DURING_SELECTION", { TITLE: title })),
                300,
              );
            }
            if (chance(0.05)) {
              say(L("MY_JOB_I_GOT_INJURED_DURING_AND", { T: current.t, NAME: name }));
              return setTimeout(
                () =>
                  notice(
                    L("MY_JOB_MEDICAL_DROP"),
                    `${FL_I18N.L("MY_JOB_ENDED_YOUR_SELECTION_DURING", { PICK_R: pickR([L("MY_JOB_A_STRESS_FRACTURE_IN_YOUR"), L("MY_JOB_A_TORN_LIGAMENT_IN_YOUR"), L("MY_JOB_SEVERE_HEAT_EXHAUSTION"), "Hypothermia"]), T: current.t })}<br><br>${FL_I18N.L("MY_JOB_IT_S_NOT_YOUR_FAULT")}`,
                    null,
                    true,
                  ),
                60,
              );
            }
            const passOdds = Math.max(0.05, Math.min(0.97, stageChance + bonus * 0.5 + extra));
            if (chance(passOdds)) {
              if (++stage < sf.stages.length) {
                return setTimeout(() => notice(L("MY_JOB_STILL_IN"), msg, () => setTimeout(runStage, 200), true), 60);
              } else {
                job.sf = title;
                job.pay = Math.round(job.pay * 1.25);
                job.perf = clamp(job.perf + 15);
                crimeSnd("BugleSuccess");
                renderStats();
                say(L("MY_JOB_I_MADE_IT_THROUGH_AND", { NAME: name, TITLE: title }));
                setTimeout(
                  () =>
                    notice(
                      L("MY_JOB_WELCOME_TO_THE_TEAM"),
                      `${msg}<br><br>${sf.pass}`,
                      null,
                      true,
                      `<img src="mil/${image}.png" alt="" style="width:64px;margin-top:12px">`,
                    ),
                  60,
                );
                return;
              }
            } else {
              say(L("MY_JOB_I_WASHED_OUT_OF_SELECTION", { TITLE: title, T: current.t }));
              return setTimeout(
                () =>
                  notice(
                    L("MY_JOB_WASHED_OUT"),
                    `${reason}<br><br>${FL_I18N.L("MY_JOB_YOU_WERE_DROPPED_FROM_YOU", { NAME: name })}`,
                    null,
                    true,
                  ),
                60,
              );
            }
          },
        ]),
        [
          sf.quit,
          () =>
            ((item) => {
              stats.Happiness = clamp(stats.Happiness - rint(3, 8));
              renderStats();
              say(L("MY_JOB_I_QUIT_SELECTION_DURING", { TITLE: title, T: item.t }));
              setTimeout(
                () =>
                  notice(
                    sf.quit,
                    `${FL_I18N.L("MY_JOB_YOU_CHOSE_TO_DURING", { TO_LOWER_CASE: sf.quit.toLowerCase(), T: item.t, L: title === "Navy SEALs" ? L("MY_JOB_THREE_RINGS_OF_THE_BELL") : L("MY_JOB_YOUR_SELECTION_IS_OVER") })}<br><br>${FL_I18N.L("MY_JOB_YOU_CAN_TRY_AGAIN_NEXT")}`,
                    null,
                    true,
                  ),
                60,
              );
            })(current),
        ],
      ],
    });
  };
  setTimeout(runStage, 200);
}
function openSpecialForces() {
  const job = state.job;
  sTitle.textContent = FL_I18N.L("AVATAR_AND_MILITARY_2");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openJobScreen;
  sList.innerHTML = SOF.map(([index, branch, image], desc) => {
    const allowed = branch === job.c;
    return `<div class="row logo-row${allowed ? "" : FL_I18N.L("MY_JOB_DIS_LOCKED")}" data-sf="${desc}"><img src="mil/${image}.png"><div class="t"><b>${index}</b><span>${job.sf === index ? L("MY_JOB_YOUR_UNIT") : allowed ? branch : FL_I18N.L("MY_JOB_ONLY", { BRANCH: branch })}</span></div>${allowed ? DOTS : ""}</div>`;
  }).join("");
  sList.querySelectorAll("[data-sf]").forEach(
    (button) =>
      (button.onclick = () => {
        if (button.classList.contains("dis")) {
          return;
        }
        const [entry, label, image, desc, steps, rankNeeded, pay] = SOF[+button.dataset.sf];
        if (job.sf === entry) {
          return notice(entry, L("MY_JOB_YOU_ARE_ALREADY_A_MEMBER", { ENTRY: entry }), null, true);
        }
        const sfData = (window.SOF_DATA || {})[entry];
        if (sfData) {
          return sofCard(entry, image, desc, rankNeeded, pay, sfData);
        }
        jCard({
          tag: FL_I18N.L("AVATAR_AND_MILITARY"),
          iconSrc: `mil/${image}.png`,
          title: entry,
          close: true,
          lead: L("MY_JOB_TRY_OUT_FOR_THE_ONLY", { ENTRY: entry, DESC: desc }),
          rows: [
            [FL_I18N.L("MY_JOB_SELECTION"), desc],
            [L("MY_JOB_PASS_RATE"), `${Math.round(pay * 100)}%`],
            [L("MY_JOB_MINIMUM_RANK"), job.ladder[rankNeeded].t],
          ],
          bars: [
            [L("MY_JOB_YOUR_HEALTH"), state.stats.Health],
            [FL_I18N.L("JOBS_AND_PERFORMANCE"), job.perf],
          ],
          choices: [
            [
              L("MILEV_SEALS_TRY_OUT"),
              () => {
                if (job.rank < rankNeeded) {
                  return notice(
                    L("MY_JOB_NOT_ELIGIBLE"),
                    L("MY_JOB_YOU_MUST_BE_AT_LEAST_2", { VALUE: /^[AEIOU]/.test(job.ladder[rankNeeded].t) ? "an" : "a", T: job.ladder[rankNeeded].t, ENTRY: entry }),
                    null,
                    true,
                  );
                }
                if (job.sfTry === state.age) {
                  return notice(L("MY_JOB_NOT_ELIGIBLE"), L("MY_JOB_YOU_ALREADY_TRIED_OUT_THIS"), null, true);
                }
                job.sfTry = state.age;
                screen.classList.remove("open");
                const passRate = Math.pow(
                  Math.min(0.97, pay * (0.6 + state.stats.Health / 120 + job.perf / 300)),
                  1 / steps.length,
                );
                let stage = 0;
                const next = () =>
                  jCard({
                    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
                    iconSrc: `mil/${image}.png`,
                    title: steps[stage],
                    surprise: true,
                    lead: `${desc}: ${steps[stage]}.<br><br>${pickR([L("MY_JOB_YOUR_BODY_IS_SCREAMING_AT"), L("MY_JOB_HALF_YOUR_CLASS_HAS_ALREADY"), L("MY_JOB_THE_INSTRUCTORS_ARE_TRYING_TO"), L("MY_JOB_YOU_HAVEN_T_SLEPT_IN")])}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                    choices: [
                      [
                        L("MILEV_GREENBERETS_PUSH_THROUGH"),
                        () => {
                          state.stats.Health = clamp(state.stats.Health - rint(2, 8));
                          renderStats();
                          if (chance(passRate)) {
                            if (++stage < steps.length) {
                              return setTimeout(next, 300);
                            } else {
                              job.sf = entry;
                              job.pay = Math.round(job.pay * 1.25);
                              job.perf = clamp(job.perf + 15);
                              crimeSnd("BugleSuccess");
                              renderStats();
                              say(L("MY_JOB_I_MADE_IT_THROUGH_AND_2", { DESC: desc, ENTRY: entry }));
                              notice(
                                L("MY_JOB_WELCOME_TO_THE_TEAM"),
                                L("MY_JOB_YOU_MADE_IT_THROUGH_YOU", { DESC: desc, ENTRY: entry }),
                                null,
                                true,
                                `<img src="mil/${image}.png" alt="" style="width:64px;margin-top:12px">`,
                              );
                              return;
                            }
                          } else {
                            say(L("MY_JOB_I_WASHED_OUT_OF_SELECTION_2", { ENTRY: entry, STEPS: steps[stage] }));
                            return notice(
                              L("MY_JOB_WASHED_OUT"),
                              L("MY_JOB_YOU_COULDN_T_MAKE_IT", { STEPS: steps[stage], DESC: desc }),
                            );
                          }
                        },
                      ],
                      [
                        entry === "Navy SEALs" ? L("MILEV_SEALS_RING_THE_BELL") : FL_I18N.L("MILEV_PARARESCUE_QUIT"),
                        () => {
                          say(L("MY_JOB_I_QUIT_SELECTION_DURING_2", { ENTRY: entry, STEPS: steps[stage] }));
                          notice(
                            FL_I18N.L("MILEV_PARARESCUE_QUIT"),
                            L("MY_JOB_YOU_DURING", { VALUE: entry === "Navy SEALs" ? L("MY_JOB_RANG_THE_BELL") : "quit", STEPS: steps[stage] }),
                          );
                        },
                      ],
                    ],
                  });
                next();
              },
            ],
          ],
        });
      }),
  );
  sList.scrollTop = 0;
}
// =================================================================================================
// 11. WARS DATA AND WAR EVENTS
// =================================================================================================
const WARS = [
  [L("MY_JOB_OPERATION_ENDURING_FREEDOM"), FL_I18N.L("MY_JOB_AFGHANISTAN"), "af"],
  [L("MY_JOB_OPERATION_IRAQI_FREEDOM"), FL_I18N.L("MY_JOB_IRAQ"), "iq"],
  [L("MY_JOB_OPERATION_INHERENT_RESOLVE"), FL_I18N.L("MY_JOB_SYRIA"), "sy"],
  [L("MY_JOB_OPERATION_FREEDOM_S_SENTINEL"), FL_I18N.L("MY_JOB_AFGHANISTAN"), "af"],
  [L("MY_JOB_OPERATION_DESERT_STORM"), FL_I18N.L("MY_JOB_KUWAIT"), "kw"],
  [L("MY_JOB_OPERATION_GOTHIC_SERPENT"), FL_I18N.L("MY_JOB_SOMALIA"), "et"],
  [L("MY_JOB_OPERATION_IRON_VIGIL"), FL_I18N.L("MY_JOB_UKRAINE"), "ua"],
  [L("MY_JOB_OPERATION_DESERT_LANTERN"), FL_I18N.L("MY_JOB_JORDAN"), "jo"],
  [L("MY_JOB_OPERATION_PACIFIC_TRIDENT"), FL_I18N.L("MY_JOB_PHILIPPINES"), "ph"],
].filter((row) => row[2] !== "et");
const BATTLES = {
  sniper: [
    [
      FL_I18N.L("MILEV_GREENBERETS_OVERWATCH"),
      L("MY_JOB_AN_ENEMY_COMMANDER_IS_900"),
      [L("MILEV_GREENBERETS_TAKE_THE_SHOT"), L("MY_JOB_WAIT_FOR_THE_WIND_TO"), L("MY_JOB_CALL_IT_IN_TO_COMMAND")],
    ],
  ],
  medic: [
    [
      L("MY_JOB_MAN_DOWN"),
      L("MY_JOB_A_SOLDIER_IN_YOUR_SQUAD"),
      [L("MY_JOB_SPRINT_TO_HIM_UNDER_FIRE"), L("MY_JOB_WAIT_FOR_COVERING_FIRE"), L("MY_JOB_CALL_FOR_A_MEDEVAC")],
    ],
  ],
  sapper: [
    [
      "IED",
      L("MY_JOB_YOUR_CONVOY_HAS_STOPPED_THERE"),
      [L("MY_JOB_DISARM_IT_YOURSELF"), L("MILEV_GREENBERETS_BLOW_IT_IN_PLACE"), L("MY_JOB_FIND_ANOTHER_ROUTE")],
    ],
  ],
  tanker: [
    [
      L("MY_JOB_ARMOR_AMBUSH"),
      L("MY_JOB_ENEMY_ANTI_TANK_TEAMS_ARE"),
      [L("MY_JOB_CHARGE_THE_RIDGE"), L("MY_JOB_FIRE_FROM_COVER"), L("MY_JOB_PULL_BACK_AND_CALL_ARTILLERY")],
    ],
  ],
  radioman: [
    [
      L("MY_JOB_DANGER_CLOSE"),
      L("MY_JOB_YOUR_PLATOON_IS_PINNED_DOWN"),
      [L("MY_JOB_CALL_IT_IN_DANGER_CLOSE"), L("MY_JOB_CALL_IN_ARTILLERY_FURTHER_OUT"), L("MY_JOB_RELAY_A_RETREAT_ORDER")],
    ],
  ],
  police: [
    [
      FL_I18N.L("MY_JOB_DETAINEES"),
      L("MY_JOB_YOU_ARE_GUARDING_A_COMPOUND"),
      [L("MY_JOB_RESTORE_ORDER_BY_FORCE"), FL_I18N.L("MILEV_GREENBERETS_NEGOTIATE"), L("MY_JOB_LOCK_IT_DOWN_AND_WAIT")],
    ],
  ],
  intel: [
    [
      FL_I18N.L("MY_JOB_INTERCEPT"),
      L("MY_JOB_YOU_INTERCEPTED_CHATTER_ABOUT_AN"),
      [L("MY_JOB_WARN_THE_PATROL"), L("MY_JOB_TRACK_THE_SOURCE"), L("MILEV_DELTA_REPORT_IT_UP_THE_CHAIN")],
    ],
  ],
  cyber: [
    [
      L("MY_JOB_NETWORK_ATTACK"),
      L("MY_JOB_THE_ENEMY_IS_JAMMING_YOUR"),
      [L("MY_JOB_HACK_BACK"), L("MY_JOB_REROUTE_THE_NETWORK"), L("MY_JOB_SHUT_IT_ALL_DOWN")],
    ],
  ],
  pilot: [
    [
      L("MY_JOB_CLOSE_AIR_SUPPORT"),
      L("MY_JOB_TROOPS_IN_CONTACT_ARE_CALLING"),
      [L("MY_JOB_MAKE_A_LOW_STRAFING_RUN"), L("MY_JOB_DROP_FROM_HIGH_ALTITUDE"), L("MY_JOB_ABORT_AND_RETURN_TO_BASE")],
    ],
  ],
  rifleman: [
    [
      FL_I18N.L("MILEV_GENERAL_AMBUSH"),
      L("MY_JOB_YOUR_PATROL_WALKS_STRAIGHT_INTO"),
      [L("MY_JOB_RETURN_FIRE_AND_PUSH_FORWARD"), L("MY_JOB_TAKE_COVER_AND_HOLD"), L("MILEV_RAIDERS_FALL_BACK")],
    ],
  ],
};
BATTLES.generic = BATTLES.rifleman;
const WAR_EVENTS = [
  {
    t: L("MY_JOB_MORTAR_RAIN"),
    d: L("MY_JOB_MORTAR_ROUNDS_START_LANDING_INSIDE"),
    c: [
      {
        l: L("MY_JOB_SPRINT_FOR_THE_BUNKER"),
        b: 0.5,
        w: L("MY_JOB_YOU_DOVE_INTO_THE_BUNKER"),
        f: L("MY_JOB_YOU_TRIPPED_OVER_A_TENT"),
      },
      {
        l: L("MY_JOB_DRAG_THE_NEW_GUY_WITH"),
        b: 0.9,
        w: L("MY_JOB_YOU_HAULED_THE_FROZEN_PRIVATE"),
        f: L("MY_JOB_YOU_BOTH_GOT_CAUGHT_IN"),
      },
      {
        l: L("MY_JOB_STAY_FLAT_IN_YOUR_COT"),
        b: 0.2,
        w: L("MY_JOB_YOU_STAYED_LOW_AND_THE"),
        f: L("MY_JOB_A_ROUND_LANDED_CLOSE_ENOUGH"),
      },
    ],
  },
  {
    t: L("MY_JOB_SNIPER_IN_THE_MINARET"),
    d: L("MY_JOB_A_SNIPER_HAS_YOUR_SQUAD"),
    c: [
      {
        l: L("MY_JOB_THROW_SMOKE_AND_RUSH_HIM"),
        b: 1,
        w: L("MY_JOB_YOU_CLEARED_THE_STAIRWELL_AND"),
        f: L("MY_JOB_THE_SMOKE_DRIFTED_THE_WRONG"),
      },
      {
        l: L("MY_JOB_CALL_IN_A_GUN_TEAM"),
        b: 0.4,
        w: L("MY_JOB_THE_MACHINE_GUN_SUPPRESSED_THE"),
        f: L("MY_JOB_THE_GUN_TEAM_GOT_PINNED"),
      },
      {
        l: L("MY_JOB_WAIT_FOR_DARK"),
        b: 0.1,
        w: L("MY_JOB_YOU_SLIPPED_AWAY_AFTER_SUNSET"),
        f: L("MY_JOB_NIGHT_CAME_SLOW_THE_SNIPER"),
      },
    ],
  },
  {
    t: L("MY_JOB_AMBUSH_AT_THE_BRIDGE"),
    d: L("MY_JOB_YOUR_CONVOY_IS_STOPPED_ON"),
    c: [
      {
        l: L("MY_JOB_PUSH_THROUGH_THE_KILL_ZONE"),
        b: 0.9,
        w: L("MY_JOB_YOUR_DRIVER_FLOORED_IT_AND"),
        f: L("MY_JOB_THE_BURNING_TRUCK_BLOCKED_THE"),
      },
      {
        l: L("MY_JOB_DISMOUNT_AND_RETURN_FIRE"),
        b: 0.7,
        w: L("MY_JOB_YOUR_SQUAD_FLANKED_THE_AMBUSH"),
        f: L("MY_JOB_THE_ENEMY_HAD_THE_HIGH"),
      },
      {
        l: L("MY_JOB_REVERSE_OFF_THE_BRIDGE"),
        b: 0.3,
        w: L("MY_JOB_YOU_BACKED_OUT_BEFORE_THE"),
        f: L("MY_JOB_THE_REAR_TRUCK_STALLED_AND"),
      },
    ],
  },
  {
    t: L("MY_JOB_SANDSTORM_PATROL"),
    d: L("MY_JOB_A_SANDSTORM_ROLLS_IN_DURING"),
    c: [
      {
        l: L("MY_JOB_KEEP_MOVING_TO_THE_OBJECTIVE"),
        b: 0.7,
        w: L("MY_JOB_YOU_NAVIGATED_BY_COMPASS_AND"),
        f: L("MY_JOB_YOU_GOT_TURNED_AROUND_AND"),
      },
      {
        l: L("MY_JOB_CIRCLE_UP_AND_WAIT_IT"),
        b: 0.2,
        w: L("MY_JOB_THE_SQUAD_HUDDLED_TOGETHER_UNTIL"),
        f: L("MY_JOB_TWO_SOLDIERS_WANDERED_OFF_AND"),
      },
      {
        l: L("MY_JOB_HEAD_BACK_TO_THE_VEHICLES"),
        b: 0.4,
        w: L("MY_JOB_YOU_FOUND_THE_TRUCKS_BY"),
        f: L("MY_JOB_THE_VEHICLES_HAD_MOVED_YOU"),
      },
    ],
  },
  {
    t: L("MY_JOB_VILLAGE_STANDOFF"),
    d: L("MY_JOB_ARMED_MEN_BLOCK_THE_ROAD"),
    c: [
      {
        l: L("MY_JOB_TALK_TO_THEIR_LEADER"),
        b: 0.5,
        w: L("MY_JOB_YOU_SHARED_TEA_AND_LEARNED"),
        f: L("MY_JOB_THE_TALKS_BROKE_DOWN_AND"),
      },
      {
        l: L("MY_JOB_DEMAND_THEY_DISARM"),
        b: 0.8,
        w: L("MY_JOB_THEY_LOWERED_THEIR_WEAPONS_AND"),
        f: L("MY_JOB_THEY_REFUSED_AND_A_TENSE"),
      },
      {
        l: L("MY_JOB_GO_AROUND_THE_VILLAGE"),
        b: 0.2,
        w: L("MY_JOB_YOU_AVOIDED_THE_CONFRONTATION_ENTIRELY"),
        f: L("MY_JOB_THE_DETOUR_LED_YOU_STRAIGHT"),
      },
    ],
  },
  {
    t: L("MY_JOB_DOWNED_HELICOPTER"),
    d: L("MY_JOB_A_HELICOPTER_WENT_DOWN_TWO"),
    c: [
      {
        l: L("MY_JOB_LEAD_THE_RESCUE_TEAM"),
        b: 1,
        w: L("MY_JOB_YOU_REACHED_THE_CRASH_SITE"),
        f: L("MY_JOB_ENEMY_FIRE_FORCED_YOUR_TEAM"),
      },
      {
        l: L("MY_JOB_SET_UP_A_BLOCKING_POSITION"),
        b: 0.6,
        w: L("MY_JOB_YOUR_SQUAD_HELD_THE_ROAD"),
        f: L("MY_JOB_THE_ENEMY_FOUND_ANOTHER_ROUTE"),
      },
      {
        l: L("MY_JOB_GUIDE_THE_DRONE_OVERHEAD"),
        b: 0.2,
        w: L("MY_JOB_YOU_TALKED_THE_DRONE_ONTO"),
        f: L("MY_JOB_THE_DRONE_LOST_ITS_LINK"),
      },
    ],
  },
  {
    t: L("MY_JOB_IED_ON_THE_MAIN_ROAD"),
    d: L("MY_JOB_YOUR_LEAD_VEHICLE_SPOTS_A"),
    c: [
      {
        l: L("MY_JOB_FOLLOW_THE_WIRE"),
        b: 0.9,
        w: L("MY_JOB_YOU_FOUND_THE_TRIGGER_MAN"),
        f: L("MY_JOB_THE_WIRE_LED_TO_A"),
      },
      {
        l: L("MILEV_GENERAL_CALL_EOD_AND_WAIT"),
        b: 0.2,
        w: L("MY_JOB_EOD_BLEW_IT_IN_PLACE"),
        f: L("MY_JOB_THE_WAIT_TOOK_SIX_HOURS"),
      },
      {
        l: L("MY_JOB_DETOUR_THROUGH_THE_FIELD"),
        b: 0.5,
        w: L("MY_JOB_THE_DETOUR_WAS_CLEAN_YOU"),
        f: L("MY_JOB_ONE_TRUCK_BOGGED_DOWN_IN"),
      },
    ],
  },
  {
    t: L("MY_JOB_NIGHT_RAID"),
    d: L("MY_JOB_INTEL_SAYS_A_HIGH_VALUE"),
    c: [
      {
        l: L("MY_JOB_BE_THE_FIRST_THROUGH"),
        b: 1,
        w: L("MY_JOB_YOU_CLEARED_THE_FIRST_ROOM"),
        f: L("MY_JOB_THE_DOOR_WAS_BARRICADED_AND"),
      },
      {
        l: L("MY_JOB_COVER_THE_WINDOWS"),
        b: 0.5,
        w: L("MY_JOB_TWO_FIGHTERS_TRIED_TO_FLEE"),
        f: L("MY_JOB_SOMEONE_SLIPPED_OUT_A_SIDE"),
      },
      {
        l: L("MY_JOB_HOLD_THE_PERIMETER"),
        b: 0.2,
        w: L("MY_JOB_THE_PERIMETER_STAYED_QUIET_THE"),
        f: L("MY_JOB_A_TRUCK_FULL_OF_FIGHTERS"),
      },
    ],
  },
  {
    t: L("MILEV_RANGERS_FRIENDLY_FIRE"),
    d: L("MY_JOB_A_NEARBY_FRIENDLY_UNIT_MISTAKES"),
    c: [
      {
        l: L("MY_JOB_POP_A_RECOGNITION_FLARE"),
        b: 0.6,
        w: L("MY_JOB_THE_FIRING_STOPPED_INSTANTLY_A"),
        f: L("MY_JOB_THE_FLARE_WAS_A_DUD"),
      },
      {
        l: L("MY_JOB_SCREAM_INTO_THE_RADIO"),
        b: 0.3,
        w: L("MY_JOB_YOUR_CALL_GOT_THROUGH_AND"),
        f: L("MY_JOB_EVERYONE_WAS_ON_A_DIFFERENT"),
      },
      {
        l: L("MY_JOB_RUN_TOWARD_THEM_WAVING"),
        b: 1,
        w: L("MY_JOB_THEY_RECOGNIZED_YOUR_UNIFORM_YOU"),
        f: L("MY_JOB_A_ROUND_SNAPPED_PAST_YOUR"),
      },
    ],
  },
  {
    t: L("MY_JOB_OUTPOST_OVERRUN"),
    d: L("MY_JOB_DOZENS_OF_FIGHTERS_ARE_BREACHING"),
    c: [
      {
        l: L("MY_JOB_MAN_THE_HEAVY_MACHINE_GUN"),
        b: 1,
        w: L("MY_JOB_YOU_HELD_THE_BREACH_ALONE"),
        f: L("MY_JOB_THE_GUN_JAMMED_AT_THE"),
      },
      {
        l: L("MY_JOB_CALL_DANGER_CLOSE_ARTILLERY"),
        b: 0.7,
        w: L("MY_JOB_THE_ROUNDS_LANDED_RIGHT_ON"),
        f: L("MY_JOB_THE_ARTILLERY_TOOK_TOO_LONG"),
      },
      {
        l: L("MY_JOB_FALL_BACK_TO_THE_KEEP"),
        b: 0.3,
        w: L("MY_JOB_YOU_CONSOLIDATED_IN_THE_STRONGEST"),
        f: L("MY_JOB_THE_FALL_BACK_TURNED_INTO"),
      },
    ],
  },
  {
    t: L("MY_JOB_WATER_RUNNING_OUT"),
    d: L("MY_JOB_RESUPPLY_IS_THREE_DAYS_LATE"),
    c: [
      {
        l: L("MY_JOB_RAID_THE_ENEMY_WELL"),
        b: 0.9,
        w: L("MY_JOB_YOU_TOOK_THE_WELL_AND"),
        f: L("MY_JOB_THE_WELL_WAS_GUARDED_BETTER"),
      },
      {
        l: L("MY_JOB_RATION_IT_HARD"),
        b: 0.2,
        w: L("MY_JOB_EVERYONE_STAYED_HYDRATED_ENOUGH_UNTIL"),
        f: L("MY_JOB_TWO_SOLDIERS_COLLAPSED_FROM_HEAT"),
      },
      {
        l: L("MY_JOB_TRADE_WITH_THE_LOCALS"),
        b: 0.4,
        w: L("MY_JOB_A_FARMER_TRADED_YOU_WATER"),
        f: L("MY_JOB_THE_WATER_WAS_CONTAMINATED_HALF"),
      },
    ],
  },
  {
    t: L("MY_JOB_HOSTAGES_IN_THE_SCHOOL"),
    d: L("MY_JOB_INSURGENTS_HAVE_TAKEN_A_SCHOOL"),
    c: [
      {
        l: L("MY_JOB_VOLUNTEER_FOR_THE_BREACH"),
        b: 1,
        w: L("MY_JOB_YOU_BREACHED_THROUGH_THE_ROOF"),
        f: L("MY_JOB_THE_BREACH_WENT_LOUD_EARLY"),
      },
      {
        l: L("MY_JOB_SNIPE_FROM_THE_WATER_TOWER"),
        b: 0.6,
        w: L("MY_JOB_YOU_TOOK_OUT_THE_GUARD"),
        f: L("MY_JOB_THE_ANGLE_WAS_WRONG_YOU"),
      },
      {
        l: L("MY_JOB_HELP_NEGOTIATE"),
        b: 0.2,
        w: L("MY_JOB_THE_NEGOTIATOR_GOT_HALF_THE"),
        f: L("MY_JOB_THE_INSURGENTS_STOPPED_ANSWERING_THE"),
      },
    ],
  },
  {
    t: L("MY_JOB_CHEMICAL_ALARM"),
    d: L("MY_JOB_THE_CHEMICAL_ALARM_SCREAMS_SOMEONE"),
    c: [
      {
        l: L("MY_JOB_MASK_UP_IN_9_SECONDS"),
        b: 0.3,
        w: L("MY_JOB_YOU_SEALED_YOUR_MASK_IN"),
        f: L("MY_JOB_YOUR_MASK_FOGGED_AND_YOU"),
      },
      {
        l: L("MY_JOB_MASK_A_BUDDY_FIRST"),
        b: 0.9,
        w: L("MY_JOB_YOU_GOT_YOUR_BUDDY_MASKED"),
        f: L("MY_JOB_YOU_BREATHED_IN_A_WHIFF"),
      },
      {
        l: L("MY_JOB_HOLD_YOUR_BREATH_AND_RUN"),
        b: 0.6,
        w: L("MY_JOB_YOU_GOT_UPWIND_OF_THE"),
        f: L("MY_JOB_YOU_RAN_STRAIGHT_INTO_THE"),
      },
    ],
  },
  {
    t: L("MY_JOB_AMMO_DEPOT_FIRE"),
    d: L("MY_JOB_A_FIRE_BREAKS_OUT_IN"),
    c: [
      {
        l: L("MILEV_GREENBERETS_FIGHT_THE_FIRE"),
        b: 1,
        w: L("MY_JOB_YOU_GOT_THE_FIRE_UNDER"),
        f: L("MY_JOB_A_CRATE_EXPLODED_NEARBY_AND"),
      },
      {
        l: L("MY_JOB_EVACUATE_THE_AREA"),
        b: 0.3,
        w: L("MY_JOB_YOU_CLEARED_EVERYONE_OUT_BEFORE"),
        f: L("MY_JOB_THE_EVACUATION_WAS_SLOW_AND"),
      },
      {
        l: L("MY_JOB_MOVE_THE_FUEL_TRUCK"),
        b: 0.8,
        w: L("MY_JOB_YOU_DROVE_THE_FUEL_TRUCK"),
        f: L("MY_JOB_THE_TRUCK_STALLED_HALFWAY_YOU"),
      },
    ],
  },
  {
    t: L("MY_JOB_LOST_PATROL"),
    d: L("MY_JOB_ANOTHER_SQUAD_WENT_SILENT_SIX"),
    c: [
      {
        l: L("MY_JOB_SEARCH_THE_CAVES"),
        b: 1,
        w: L("MY_JOB_YOU_FOUND_THEM_TRAPPED_BY"),
        f: L("MY_JOB_THE_CAVES_WERE_A_MAZE"),
      },
      {
        l: L("MY_JOB_SEARCH_FROM_THE_AIR"),
        b: 0.3,
        w: L("MY_JOB_THE_HELICOPTER_SPOTTED_THEIR_SIGNAL"),
        f: L("MY_JOB_CLOUDS_ROLLED_IN_AND_THE"),
      },
      {
        l: L("MY_JOB_INTERROGATE_A_CAPTURED_FIGHTER"),
        b: 0.5,
        w: L("MY_JOB_HE_TOLD_YOU_WHERE_THEY"),
        f: L("MY_JOB_HE_LIED_YOU_WASTED_A"),
      },
    ],
  },
  {
    t: L("MY_JOB_SUICIDE_VEHICLE"),
    d: L("MY_JOB_A_CAR_IS_SPEEDING_TOWARD"),
    c: [
      {
        l: L("MY_JOB_SHOOT_THE_ENGINE_BLOCK"),
        b: 0.7,
        w: L("MY_JOB_THE_CAR_ROLLED_TO_A"),
        f: L("MY_JOB_YOUR_SHOTS_MISSED_THE_ENGINE"),
      },
      {
        l: L("MY_JOB_LOWER_THE_BARRIER_SPIKES"),
        b: 0.4,
        w: L("MY_JOB_THE_SPIKES_SHREDDED_ITS_TIRES"),
        f: L("MY_JOB_THE_SPIKES_JAMMED_HALF_RAISED"),
      },
      {
        l: L("MY_JOB_CLEAR_THE_CIVILIANS"),
        b: 0.9,
        w: L("MY_JOB_YOU_PUSHED_THE_CROWD_BACK"),
        f: L("MY_JOB_THE_BLAST_THREW_YOU_INTO"),
      },
    ],
  },
  {
    t: L("MY_JOB_PRISONER_ESCAPE"),
    d: L("MY_JOB_THREE_DETAINEES_OVERPOWERED_A_GUARD"),
    c: [
      {
        l: L("MY_JOB_TACKLE_THE_LEADER"),
        b: 0.8,
        w: L("MY_JOB_YOU_BROUGHT_HIM_DOWN_BEFORE"),
        f: L("MY_JOB_HE_WAS_BIGGER_THAN_YOU"),
      },
      {
        l: L("MY_JOB_FIRE_WARNING_SHOTS"),
        b: 0.3,
        w: L("MY_JOB_THEY_FROZE_AND_PUT_THEIR"),
        f: L("MY_JOB_THEY_KEPT_RUNNING_ONE_ESCAPED"),
      },
      {
        l: L("MY_JOB_SOUND_THE_ALARM"),
        b: 0.2,
        w: L("MY_JOB_THE_QUICK_REACTION_FORCE_ROUNDED"),
        f: L("MY_JOB_THE_ALARM_WAS_BROKEN_CHAOS"),
      },
    ],
  },
  {
    t: L("MY_JOB_FLASH_FLOOD"),
    d: L("MY_JOB_A_FLASH_FLOOD_IS_ROARING"),
    c: [
      {
        l: L("MY_JOB_DRIVE_THEM_OUT"),
        b: 0.8,
        w: L("MY_JOB_YOU_GOT_EVERY_TRUCK_UP"),
        f: L("MY_JOB_ONE_TRUCK_GOT_SWEPT_DOWNSTREAM"),
      },
      {
        l: L("MY_JOB_CLIMB_TO_HIGH_GROUND"),
        b: 0.2,
        w: L("MY_JOB_EVERYONE_MADE_IT_UP_THE"),
        f: L("MY_JOB_THE_CLIMB_WAS_BRUTAL_AND"),
      },
      {
        l: L("MY_JOB_SAVE_THE_RADIO_GEAR"),
        b: 0.6,
        w: L("MY_JOB_YOU_GRABBED_THE_RADIOS_JUST"),
        f: L("MY_JOB_YOU_GOT_KNOCKED_DOWN_BY"),
      },
    ],
  },
  {
    t: L("MY_JOB_DRONE_STRIKE_REQUEST"),
    d: L("MY_JOB_YOU_SPOT_FIGHTERS_LOADING_WEAPONS"),
    c: [
      {
        l: L("MY_JOB_CALL_THE_STRIKE_ANYWAY"),
        b: 0.7,
        w: L("MY_JOB_THE_PRECISION_STRIKE_HIT_ONLY"),
        f: L("MY_JOB_THE_STRIKE_DAMAGED_THE_HOUSE"),
      },
      {
        l: L("MY_JOB_WAIT_FOR_THE_TRUCK_TO"),
        b: 0.3,
        w: L("MY_JOB_THE_TRUCK_DROVE_INTO_THE"),
        f: L("MY_JOB_THE_TRUCK_DISAPPEARED_INTO_THE"),
      },
      {
        l: L("MY_JOB_LEAD_A_GROUND_TEAM_INSTEAD"),
        b: 1,
        w: L("MY_JOB_YOU_SEIZED_THE_WEAPONS_WITHOUT"),
        f: L("MY_JOB_THE_FIGHTERS_SPOTTED_YOU_COMING"),
      },
    ],
  },
  {
    t: L("MILEV_RANGERS_WOUNDED_ENEMY"),
    d: L("MY_JOB_AN_ENEMY_FIGHTER_LIES_WOUNDED"),
    c: [
      {
        l: L("MILEV_RANGERS_TREAT_HIM"),
        b: 0.7,
        w: L("MY_JOB_YOU_SAVED_HIS_LIFE_HE"),
        f: L("MY_JOB_HIS_FRIENDS_OPENED_FIRE_WHILE"),
      },
      {
        l: L("MY_JOB_CALL_THE_MEDIC_UP"),
        b: 0.4,
        w: L("MY_JOB_THE_MEDIC_STABILIZED_HIM_AND"),
        f: L("MY_JOB_IT_TOOK_TOO_LONG_HE"),
      },
      {
        l: L("MY_JOB_LEAVE_HIM_AND_PUSH_ON"),
        b: 0.2,
        w: L("MY_JOB_YOU_KEPT_THE_PATROL_MOVING"),
        f: L("MY_JOB_IT_TURNED_OUT_TO_BE"),
      },
    ],
  },
  {
    t: L("MILEV_DELTA_ROOFTOP_FIREFIGHT"),
    d: L("MY_JOB_YOUR_SQUAD_IS_ON_A"),
    c: [
      {
        l: L("MY_JOB_THROW_GRENADES_OVER_THE_EDGE"),
        b: 0.8,
        w: L("MY_JOB_THE_GRENADES_SILENCED_TWO_POSITIONS"),
        f: L("MY_JOB_ONE_GRENADE_BOUNCED_BACK_EVERYONE"),
      },
      {
        l: L("MY_JOB_JUMP_TO_THE_NEXT_ROOF"),
        b: 1,
        w: L("MY_JOB_YOU_LEAPT_THE_GAP_AND"),
        f: L("MY_JOB_YOU_CAME_UP_SHORT_AND"),
      },
      {
        l: L("MY_JOB_STAY_LOW_AND_CALL_AIR"),
        b: 0.3,
        w: L("MY_JOB_HELICOPTERS_ARRIVED_AND_ENDED_THE"),
        f: L("MY_JOB_AIR_SUPPORT_WAS_TIED_UP"),
      },
    ],
  },
  {
    t: L("MY_JOB_FOOD_POISONING"),
    d: L("MY_JOB_HALF_YOUR_PLATOON_GOT_FOOD"),
    c: [
      {
        l: L("MY_JOB_GO_OUT_ANYWAY"),
        b: 0.7,
        w: L("MY_JOB_YOU_TOUGHED_IT_OUT_AND"),
        f: L("MY_JOB_YOU_THREW_UP_ON_YOUR"),
      },
      {
        l: L("MY_JOB_ASK_TO_POSTPONE"),
        b: 0.2,
        w: L("MY_JOB_COMMAND_AGREED_EVERYONE_RECOVERED_BY"),
        f: L("MY_JOB_COMMAND_SAID_NO_IT_WAS"),
      },
      {
        l: L("MY_JOB_BLAME_THE_COOK"),
        b: 0.4,
        w: L("MY_JOB_THE_COOK_GOT_REASSIGNED_THE"),
        f: L("MY_JOB_IT_WAS_ACTUALLY_YOUR_FAULT"),
      },
    ],
  },
  {
    t: L("MY_JOB_TANK_COLUMN"),
    d: L("MY_JOB_AN_ENEMY_TANK_COLUMN_IS"),
    c: [
      {
        l: L("MY_JOB_FIRE_ON_THE_LEAD_TANK"),
        b: 1,
        w: L("MY_JOB_YOU_KNOCKED_OUT_THE_LEAD"),
        f: L("MY_JOB_THE_MISSILE_HIT_A_DECOY"),
      },
      {
        l: L("MY_JOB_CALL_THE_JETS"),
        b: 0.4,
        w: L("MY_JOB_JETS_ARRIVED_AND_TURNED_THE"),
        f: L("MY_JOB_THE_JETS_WERE_TWENTY_MINUTES"),
      },
      {
        l: L("MY_JOB_BLOW_THE_BRIDGE"),
        b: 0.7,
        w: L("MY_JOB_THE_BRIDGE_COLLAPSED_AND_THE"),
        f: L("MY_JOB_THE_CHARGE_ONLY_CRACKED_THE"),
      },
    ],
  },
  {
    t: L("MY_JOB_MAIL_CALL"),
    d: L("MY_JOB_IN_THE_MIDDLE_OF_A"),
    c: [
      {
        l: L("MY_JOB_READ_IT_RIGHT_NOW"),
        b: 0.5,
        w: L("MY_JOB_IT_WAS_GOOD_NEWS_FROM"),
        f: L("MY_JOB_BAD_NEWS_YOU_HAD_TO"),
      },
      {
        l: L("FAMILY_EVENTS_SAVE_IT_FOR_LATER"),
        b: 0.2,
        w: L("MY_JOB_YOU_READ_IT_THAT_NIGHT"),
        f: L("MY_JOB_IT_GOT_SOAKED_IN_THE"),
      },
      {
        l: L("MY_JOB_READ_IT_TO_THE_SQUAD"),
        b: 0.7,
        w: L("MY_JOB_YOUR_MOM_S_COOKIES_RECIPE"),
        f: L("MY_JOB_IT_WAS_A_BREAKUP_LETTER"),
      },
    ],
  },
  {
    t: L("MY_JOB_LAST_DAY_OF_THE_TOUR"),
    d: "It is your last day before going home. A final patrol is scheduled through the worst part of {country}.",
    c: [
      {
        l: L("MY_JOB_LEAD_THE_PATROL"),
        b: 0.9,
        w: L("MY_JOB_YOU_LED_ONE_LAST_PATROL"),
        f: L("MY_JOB_IT_TURNED_INTO_A_FIREFIGHT"),
      },
      {
        l: L("MY_JOB_VOLUNTEER_FOR_BASE_DUTY"),
        b: 0.2,
        w: L("MY_JOB_YOU_SPENT_THE_DAY_PACKING"),
        f: L("MY_JOB_THE_BASE_GOT_ROCKETED_ANYWAY"),
      },
      {
        l: L("MY_JOB_ASK_THE_NEW_GUYS_TO"),
        b: 0.4,
        w: L("MY_JOB_THE_NEW_GUYS_HANDLED_IT"),
        f: L("MY_JOB_THEY_GOT_LOST_YOU_HAD"),
      },
    ],
  },
];
const warYearOf = () => state.birthYear + state.age;
function activeWars() {
  const year = warYearOf();
  const country = state.country;
  return (window.WAR_TIMELINE || []).filter((war) => {
    const years = (war.years && war.years[country]) || [war.from, war.to];
    return (
      !(year < years[0]) &&
      !(year > years[1]) &&
      (war.who === "any" ? !(war.not || []).includes(country) : war.who.includes(country))
    );
  });
}
const warOp = (war) => (war.op && (war.op[state.country] || war.op.default)) || war.name;
const warFoe = (war) => (war.enemy && (war.enemy[state.country] || war.enemy.default)) || L("MY_JOB_ENEMY_FORCES");
const warIcon = (war) => (war.flag ? `flags/${war.flag}.png` : "mil/x-fire.png");
const warDanger = (level) =>
  level >= 1.3
    ? FL_I18N.L("MY_JOB_EXTREME")
    : level >= 1
      ? FL_I18N.L("MY_JOB_HIGH")
      : level >= 0.7
        ? FL_I18N.L("MY_JOB_MODERATE")
        : level >= 0.4
          ? FL_I18N.L("MY_JOB_LOW")
          : L("MY_JOB_VERY_LOW");
