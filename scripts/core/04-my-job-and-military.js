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
  sTitle.textContent = "MILITARY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const branches = mil1800Branches();
  sList.innerHTML = `<div class="sec">${inConfederacy() ? "Confederate States" : "United States"} · ${yearNow()}</div>${branches.map((branch, index) => `<div class="row logo-row" data-m18="${index}"><img src="${branch.ico}" alt=""><div class="t"><b>${branch.name}</b><span>${branch.desc} · from ${usd(branch.en[0][1])} a month</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-m18]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        if (state.job && state.job.mil1800) {
          return notice(
            "Already serving",
            `You're already serving in the ${state.job.mil1800.name}.`,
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
    say(`I was honorably discharged from the ${mil.name}.`);
    state.job = null;
    state.veteran1800 = mil.name;
    state.respect = clamp((state.respect ?? 40) + 3);
    renderStats();
    return notice("Discharged", `You were honorably discharged from the ${mil.name}.`, openOccupation, true);
  }
  jCard({
    tag: "Military",
    iconSrc: job.icon,
    title: "Desert?",
    close: true,
    lead: `Your enlistment has ${left} more year${left === 1 ? "" : "s"} to run. Leaving now is desertion, and deserters can be flogged, branded or thrown in the stockade.`,
    choices: [
      [
        "Desert",
        () => {
          state.job = null;
          screen.classList.remove("open");
          if (chance(0.35)) {
            say(`I tried to desert the ${mil.name}, but I was caught and punished in the stockade.`);
            eraFx({
              Health: -12,
              Happiness: -10,
              Respect: -15,
            });
            return notice(
              "Caught",
              `You were caught deserting and punished. The ${mil.name} dismissed you in disgrace.`,
              null,
              true,
            );
          }
          say(`I deserted the ${mil.name} and slipped away in the night.`);
          eraFx({
            Happiness: -4,
            Respect: -10,
          });
          notice("Deserted", `You deserted the ${mil.name}. Keep your head down.`, null, true);
        },
        "gray",
      ],
      ["Finish my service", () => {}],
    ],
  });
}
function openMilitary() {
  if (isOldEra() && state.country === "us") {
    return openMilitary1800();
  }
  sTitle.textContent = "MILITARY";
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
          tag: "Military",
          iconSrc: milLogo(branch),
          title: branch,
          close: true,
          lead: `Join the ${branch} today!`,
          rows: [
            ["Enlisted Salary", usd(wage(enlisted.pay))],
            ["Officer Salary", usd(wage(officer.pay))],
          ],
          choices: [
            [
              `Enlist in the ${branch}`,
              () =>
                state.age < 18
                  ? show("Too Young", `You must be at least 18 to join the ${branch}.`)
                  : hireJob(enlisted, "military", enlisted.emp),
            ],
            [
              "Apply as an officer",
              () =>
                state.age < 18
                  ? show("Too Young", `You must be at least 18 to join the ${branch}.`)
                  : state.degree
                    ? hireJob(officer, "military", officer.emp)
                    : notice(
                        "Rejected",
                        `Your application to join the ${branch} as an officer has been rejected.`,
                        null,
                        true,
                        '<table class="nt"><tr><td><b>Reason:</b> No College Degree</td></tr></table>',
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
      say(`I began working harder at ${job.emp || "my job"}.`);
    }
    screen.classList.remove("open");
    renderStats();
    notice("Hard worker", `You began working harder at ${job.emp || "your job"}.`, null, true);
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
        tag: "Military",
        iconSrc: job.icon,
        title: "Enlistment Over",
        lead: `Your ${mil.term}-year enlistment in the ${mil.name} is up. Will you re-enlist?`,
        choices: [
          [
            "Re-enlist",
            () => {
              mil.end = state.age + mil.term;
              job.perf = Math.min(100, (job.perf ?? 50) + 5);
              say(`I re-enlisted in the ${mil.name} for another ${mil.term} years.`);
            },
          ],
          ["Take my discharge", () => mil1800Leave()],
        ],
      }),
    );
  }
  if (mil && year === 1898 && !state.war1898 && /army|navy|marines|revenue/.test(mil.k)) {
    state.war1898 = true;
    const lines = {
      army: [
        "Your regiment ships out to Cuba to fight the Spanish.",
        "Charge up the San Juan Heights",
        "Guard the supply lines",
      ],
      navy: [
        "Your ship steams into Manila Bay to attack the Spanish fleet.",
        "Man the guns",
        "Keep the engines running",
      ],
      marines: [
        "Your battalion lands at Guantánamo Bay under Spanish fire.",
        "Take the heights",
        "Hold the beach",
      ],
      revenue: [
        "Your cutter is attached to the navy blockading Cuba.",
        "Tow a crippled torpedo boat under fire",
        "Patrol the blockade",
      ],
    }[mil.k];
    queuePopup(() =>
      jCard({
        tag: "War",
        iconSrc: job.icon,
        title: "War with Spain!",
        lead: `The United States has declared war on Spain. ${lines[0]}<br><br>What will you do?`,
        choices: [
          [
            lines[1],
            () =>
              chance(0.15)
                ? eraResult("War with Spain", job.icon, [
                    1,
                    "I was wounded during the war with Spain.",
                    {
                      Health: -30,
                      Happiness: -8,
                    },
                  ])
                : eraResult("War with Spain", job.icon, [
                    1,
                    "I was commended for bravery in the war with Spain.",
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
                ? eraResult("War with Spain", job.icon, [
                    1,
                    "I caught yellow fever during the war with Spain.",
                    {
                      Health: -20,
                    },
                  ])
                : eraResult("War with Spain", job.icon, [
                    1,
                    "I served steadily through the war with Spain.",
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
      tag: "Military",
      iconSrc: branch.ico,
      title: "Drafted!",
      lead: confed
        ? `The Confederate conscription act has caught up with you. You have been ordered to report for service in the ${branch.name}.`
        : `Your name was drawn in the federal draft. You have been ordered to report for service in the ${branch.name}.`,
      choices: [
        ["Report for duty", () => mil1800Join(branch, false, "Infantry", false, true)],
        ...(!confed && year <= 1864
          ? [
              [
                `Pay the ${usd(300)} commutation fee`,
                () => {
                  if (state.money < 300) {
                    return notice(
                      "Not enough money",
                      `You don't have ${usd(300)}.`,
                      () => mil1800Join(branch, false, "Infantry", false, true),
                      true,
                    );
                  }
                  state.money -= 300;
                  return eraResult("Drafted", branch.ico, [
                    1,
                    `I paid the ${usd(300)} commutation fee to avoid the draft.`,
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
                "Claim an exemption",
                () =>
                  eraResult("Drafted", branch.ico, [
                    1,
                    `I was exempted from the draft because the army needs me as ${/^[AEIOU]/.test(state.job.t) ? "an" : "a"} ${state.job.t.toLowerCase()}.`,
                    {},
                  ]),
              ],
            ]
          : []),
        ...(!confed || year <= 1863
          ? [
              [
                `Hire a substitute (${usd(cost)})`,
                () => {
                  if (state.money < cost) {
                    return notice(
                      "Not enough money",
                      `A substitute wants ${usd(cost)}.`,
                      () => mil1800Join(branch, false, "Infantry", false, true),
                      true,
                    );
                  }
                  state.money -= cost;
                  return eraResult("Drafted", branch.ico, [
                    1,
                    `I paid ${usd(cost)} for a substitute to serve in my place.`,
                    {
                      Respect: -3,
                    },
                  ]);
                },
              ],
            ]
          : []),
        [
          confed ? "Hide from the conscription officers" : "Dodge the draft",
          () => {
            if (chance(0.4)) {
              say("I was caught dodging the draft and marched off to the army.");
              eraFx({
                Respect: -8,
              });
              return mil1800Join(branch, false, "Infantry", false, true);
            }
            return eraResult("Drafted", branch.ico, [
              1,
              "I dodged the draft and kept out of sight.",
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
    say(`I was promoted to ${job.t} in the ${mil.name}.`);
    queuePopup(() =>
      notice(
        "Promoted!",
        `Your commanding officer has promoted you to ${job.t}. You now earn ${usd(next.monthly)} a month.`,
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
      `I was given a battlefield commission as ${/^[AEIOU]/.test(firstStep.t) ? "an" : "a"} ${firstStep.t} for my courage under fire.`,
    );
    queuePopup(() =>
      notice(
        "Battlefield Commission",
        `For your courage under fire, you've been commissioned as ${/^[AEIOU]/.test(firstStep.t) ? "an" : "a"} ${firstStep.t}. You now earn ${usd(firstStep.monthly)} a month.`,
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
  ev.innerHTML = `\n      <div class="jm-x" id="propX">${CARD_X}</div>\n      <div class="jm-tag">Job</div>\n      <h4><img src="${job.icon}" alt=""><span>${job.t}</span></h4>\n      <div class="lead">${job.emp}</div>\n      <table><tbody>\n        <tr><td><b>Salary:</b> ${job.mil1800 ? `${usd(Math.round(job.pay / 12))} a month` : `${usd(job.pay)}/yr`}</td></tr>\n        <tr><td><b>Employer:</b> ${job.emp}</td></tr>\n        ${job.mil1800 ? `<tr><td><b>Enlistment ends:</b> ${job.mil1800.end > state.age ? `age ${job.mil1800.end}` : "This year"}</td></tr>` : ""}\n        <tr><td><b>Years in this role:</b> ${job.yrs}</td></tr>\n        <tr><td><b>Career:</b> Rank ${job.rank + 1} of ${job.ladder.length}</td></tr>\n        <tr><td><b>Next promotion:</b> ${next ? `${next.t} (${job.mil1800 ? `${usd(next.monthly || Math.round(yearlyOf(next) / 12))} a month` : `${usd(yearlyOf(next))}/yr`})` : "Top of the ladder!"}</td></tr>\n      </tbody></table>\n      <div class="ev-bars"><b>Performance</b><i><u class="${job.perf < 50 ? "o" : ""}" style="width:${job.perf}%"></u></i></div>\n      ${next ? `<button class="jm-apply ev-btn" data-w="promo">${job.asked ? "Already asked this year" : "Ask for a Promotion"}</button>` : ""}`;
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
              "<p>I asked for a promotion and was turned down.</p>",
            );
            evWrap.classList.remove("open");
            return show(
              "Promotion Denied",
              job.yrs < 1
                ? "Your boss says you just started. Put in more time first."
                : "Your boss says your performance isn't there yet. Keep working hard!",
            );
          }
        }
        evWrap.classList.remove("open");
        log.lastElementChild.insertAdjacentHTML("beforeend", `<p>I quit my job as a ${job.t}.</p>`);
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
  log.lastElementChild.insertAdjacentHTML("beforeend", `<p>I was promoted to ${job.t}!</p>`);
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
  ev.innerHTML = `\n      <div class="jm-x" id="propX">${CARD_X}</div>\n      <div class="jm-tag">Promotion</div>\n      <h4><img src="emoji/1f389.png" alt=""><span>Promoted!</span></h4>\n      <div class="lead">Your hard work paid off! You are now a <b>${job.t}</b> at ${job.emp}.</div>\n      <table><tbody>\n        <tr><td><b>Old Title:</b> ${info.t}</td></tr>\n        <tr><td><b>New Title:</b> ${job.t}</td></tr>\n        <tr><td><b>Salary:</b> ${usd(info.pay)} → ${usd(job.pay)}</td></tr>\n        <tr><td><b>Rank:</b> ${job.rank + 1} of ${job.ladder.length}</td></tr>\n      </tbody></table>\n      <button class="jm-apply ev-btn" id="promoOk">Awesome!</button>`;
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
  "Purple Heart": ["medal-purpleheart", "Wounded in action"],
  "Bronze Star": ["medal-bronzestar", "Heroic service in a combat zone"],
  "Silver Star": ["medal-silverstar", "Gallantry in action"],
  "Medal of Honor": ["medal-first", "Conspicuous gallantry above and beyond the call of duty"],
  "State Medal": ["sports-medal", "The state award for courage"],
  "Distinguished Service Cross": ["medal-first", "Extraordinary heroism in combat"],
  "Army Commendation Medal": ["medal-army-com", "Sustained meritorious service or acts of courage"],
  "Navy & Marine Achievement Medal": ["medal-navy-ach", "Outstanding achievement or meritorious service"],
  "Air Force Achievement Medal": ["medal-af-ach", "Outstanding achievement or meritorious service"],
  "Good Conduct Medal": ["medal-third", "Exemplary behavior and efficiency"],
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
    branch: state.job ? state.job.c : "Military",
    rank: state.job ? state.job.t : "",
    value: medalValue(name),
    ...options,
  });
  play("achievement");
  return name;
}
state.medals = [];
MEDALS.Veteran = ["medal-military", "Served six or more years and left the military honorably"];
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
      name: "Veteran",
      ico: "medal-military",
      vet: true,
      age: state.age,
      year: state.birthYear + state.age,
      branch: branch,
      rank: "",
      value: 0,
    });
    play("achievement");
    say(`I earned my Veteran badge after ${state.milYears} years of service in the ${branch}.`);
    queuePopup(() =>
      notice(
        "Veteran",
        `You served ${state.milYears} years in the ${branch} and left with honor.<br><br>You earned the Veteran badge. You can find it with your medals in Assets.`,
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
  const terrain = MIL_SEA(state.job.c) ? "Sea" : "Land";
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
  ev.innerHTML = `<div class="jcw mine">\n      <div class="jm-tag" style="margin-top:12px">Military</div>\n      <h4><img src="flags/${result[1]}.png" alt="" style="border-radius:50%"><span>Deployment</span></h4>\n      <div class="lead">Clear the squares that don't have mines and flag the ones that do! The number in a square indicates how many mines that square is touching, including corners.</div>\n      <div class="mine-flags"><img src="mil/FlagNotice.png" alt=""><div><b>Mines flagged: <span id="mfN">0</span>/10</b><span>Long press on a square to flag it</span></div></div>\n      <div class="mine-board" style="background-image:url(mil/Background${terrain}.png)"><div class="mine-grid" id="mineGrid"></div></div>\n      <button class="jm-apply ev-btn gd" id="mDet">Use a metal detector</button>\n      <button class="jm-apply ev-btn" id="mDesert">Desert my post</button></div>`;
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
  "a deadly rebel encampment in",
  "a war-torn outpost inside",
  "a dangerous militant sector of",
  "terrorist-controlled wilderness in",
  "an unstable war zone in",
  "an unstable guerilla-controlled region in",
];
const MIL_SEA_PLACES = ["the waters off", "nasty ocean channels off", "a contested shipping lane off"];
const MIL_COUNTRIES = [
  ["Afghanistan", "af"],
  ["Iraq", "iq"],
  ["Syria", "sy"],
  ["Jordan", "jo"],
  ["China", "cn"],
  ["India", "in"],
  ["Iran", "ir"],
  ["Pakistan", "pk"],
  ["Ukraine", "ua"],
  ["Lebanon", "lb"],
  ["Vietnam", "vn"],
  ["Russia", "ru"],
  ["Egypt", "eg"],
  ["Colombia", "co"],
];
const MIL_ICON = (name) => milLogo(name);
{
  const icons = {
    Army: "Lieutenant General",
    "Air Force": "Lieutenant General",
    Marines: "Lieutenant General",
    Navy: "Vice Admiral",
    "Coast Guard": "Vice Admiral",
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
    tag: "Military",
    iconSrc: MIL_ICON(code),
    title: "Deployment",
    surprise: true,
    lead: `Your commanding officer has ordered you to deploy to ${place} ${country[0]} to clear a minefield.<br><br>How will you react?`,
    choices: [
      [
        pickR(["Sir, yes sir", "Hoo-rah"]),
        () => {
          say(`I eagerly accepted a deployment to ${place} ${country[0]}.`);
          minefieldGame(country, (outcome) => deployResult(outcome, country));
        },
      ],
      [
        "Refuse to go",
        () => {
          say(`I refused to deploy to ${country[0]}.`);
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
              `You were court-martialed for refusing orders and dishonorably discharged from the ${branch}.`,
            );
          }
          job.perf = clamp(job.perf - 20);
          notice(
            "Insubordination",
            "Your commanding officer wrote you up for refusing orders. Your performance took a big hit.",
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
    say(`I deserted my post in ${where[0]}.`);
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
        "Deserter",
        `You deserted your post in ${where[0]} and were dishonorably discharged from the ${branch}!`,
      );
      return setTimeout(() => arrest("desertion"), 600);
    } else {
      return notice(
        "Deserter",
        `You deserted your post in ${where[0]} and were dishonorably discharged from the ${branch}.`,
      );
    }
  }
  if (outcome === "boom") {
    if (chance(0.6)) {
      say(`I stepped on a landmine in ${where[0]} and was blown to smithereens.`);
      return setTimeout(() => die(`stepping on a landmine in ${where[0]}`), 300);
    } else {
      stats.Health = rint(2, 12);
      stats.Happiness = rint(2, 10);
      stats.Looks = Math.round(stats.Looks * 0.25);
      stats.Smarts = Math.round(stats.Smarts * 0.6);
      renderStats();
      job.perf = clamp(job.perf + 5);
      say(
        `I stepped on a landmine in ${where[0]}. I suffered ${pickR(["a seared ear, split lips and a charred nostril", "a fried eyelid and an incinerated cheek, and lost an arm", "a seared kneecap and a mutilated chest", "a severed fist and a shattered jaw"])}.`,
      );
      return notice(
        "Wounded in action",
        `You stepped on a landmine in ${where[0]} and barely survived!`,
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
  say(`I served my country by successfully completing a deployment to ${where[0]}.`);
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
    "Rifleman",
    "x-gun",
    [
      "Rifleman",
      "Automatic Rifleman",
      "Fire Team Leader",
      "Squad Leader",
      "Platoon Sergeant",
      "First Sergeant",
      "Sergeant Major",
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
    "Sniper",
    "x-bullseye",
    [
      "Sniper Candidate (PIG)",
      "Spotter (HOG)",
      "Sniper",
      "Sniper Team Leader",
      "Sniper Section Leader",
      "Sniper Instructor",
      "Master Sniper",
    ],
    {
      Army: "11B-B4",
      Marines: "0322",
      "Air Force": "1Z1",
    },
  ],
  [
    "sapper",
    "Sapper",
    "x-bomb",
    [
      "Combat Engineer",
      "Demolitions Specialist",
      "Breacher",
      "Sapper Team Leader",
      "Sapper Squad Leader",
      "Master Breacher",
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
    "Radioman",
    "x-radio",
    [
      "Radio Operator (RTO)",
      "Senior RTO",
      "Commo Team Leader",
      "Signal Section Chief",
      "Communications Chief",
      "Signal Sergeant Major",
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
    "Tanker",
    "x-combat-helmet",
    [
      "Loader",
      "Driver",
      "Gunner",
      "Tank Commander",
      "Section Leader",
      "Tank Platoon Sergeant",
      "Master Gunner",
    ],
    {
      Army: "19K",
    },
  ],
  [
    "police",
    "Policeman",
    "x-policeman",
    [
      "Patrolman",
      "Desk Sergeant",
      "Team Leader",
      "Squad Leader",
      "Provost NCO",
      "CID Special Agent",
      "Provost Sergeant Major",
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
    "Field Medic",
    "x-stethoscope",
    [
      "Medic Trainee",
      "Line Medic",
      "Senior Line Medic",
      "Platoon Medic",
      "Aid Station NCOIC",
      "Medical Platoon Sergeant",
      "Senior Medical NCO",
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
    "Military Intelligence",
    "x-satellite",
    [
      "Junior Analyst",
      "Analyst",
      "Senior Analyst",
      "Intel Section NCOIC",
      "All-Source Fusion Chief",
      "Intelligence Sergeant Major",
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
    "Cyber Operations",
    "x-laptop",
    [
      "Cyber Operator Trainee",
      "Cyber Operator",
      "Senior Operator",
      "Team Lead",
      "Mission Element Lead",
      "Cyber Protection Team NCOIC",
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
    "Pilot",
    "x-helicopter",
    [
      "Student Pilot",
      "Copilot",
      "Aircraft Commander",
      "Flight Lead",
      "Instructor Pilot",
      "Squadron Commander",
      "Wing Commander",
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="jm-tag" style="margin-top:12px">Military</div>\n      <h4><img src="mil/x-combat-helmet.png" alt=""><span>MOS</span></h4>\n      <div class="lead">${retrain ? "You can request to retrain into a new MOS." + (job.mos ? `<br><br>Your current MOS is ${mosOf(job)[1]} (${mosCode(job)}).` : "") : "You have an opportunity to choose your MOS!"}</div>\n      <label class="hr-lab">Pick your career type:</label>\n      <div class="hr-sel"><select id="mosPick">${options.map((option) => `<option value="${option[0]}"${job.mos && job.mos.key === option[0] ? " selected" : ""}>${option[1]} (${option[4][job.c]})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="mosGo">${retrain ? "Request retraining" : "Choose my MOS"}</button></div>`;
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
        `You are already ${/^[AEIOU]/.test(choice[1]) ? "an" : "a"} ${choice[1].toLowerCase()}.`,
        null,
        true,
      );
    }
    if (retrain && !chance(0.6 + job.perf / 250)) {
      job.mosAsked = state.age;
      say(
        `My request to retrain as ${/^[AEIOU]/.test(choice[1]) ? "an" : "a"} ${choice[1].toLowerCase()} was denied.`,
      );
      return notice("Request denied", "Your commanding officer denied your request to change MOS.");
    }
    if (pick === "sniper" || pick === "pilot") {
      if (!chance((state.stats.Smarts + state.stats.Health) / 260 + 0.15)) {
        say(`I failed ${pick === "sniper" ? "sniper school" : "flight school"}.`);
        return notice(
          pick === "sniper" ? "Washed out" : "Grounded",
          `You washed out of ${pick === "sniper" ? "sniper school" : "flight school"}. You'll keep your current job for now.`,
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
      `I ${retrain ? "retrained" : "was assigned"} as ${/^[AEIOU]/.test(choice[1]) ? "an" : "a"} ${choice[1].toLowerCase()} (MOS ${choice[4][job.c]}).`,
    );
    notice(
      "MOS",
      `You are now ${/^[AEIOU]/.test(choice[3][0]) ? "an" : "a"} ${choice[3][0]}!`,
      null,
      true,
      `<table class="nt"><tr><td><b>MOS:</b> ${choice[1]} (${choice[4][job.c]})</td></tr><tr><td><b>Branch:</b> ${job.c}</td></tr></table>`,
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
    "Green Berets",
    "Army",
    "sf-greenberets",
    "Special Forces Assessment & Selection",
    ["SFAS", "Robin Sage", "Q Course"],
    2,
    0.23,
  ],
  [
    "75th Ranger Regiment",
    "Army",
    "sf-rangers",
    "Ranger Assessment & Selection Program",
    ["RASP Phase 1", "RASP Phase 2", "Ranger School"],
    0,
    0.4,
  ],
  [
    "Delta Force",
    "Army",
    "x-skull-and-bones",
    "Delta Assessment & Selection",
    ["Land navigation", "The Long Walk", "Operator Training Course"],
    3,
    0.1,
  ],
  [
    "Navy SEALs",
    "Navy",
    "sf-seals",
    "BUD/S",
    ["First Phase", "Hell Week", "Dive Phase", "Land Warfare"],
    0,
    0.22,
  ],
  [
    "Marine Raiders",
    "Marines",
    "sf-raiders",
    "Assessment & Selection",
    ["A&S Phase 1", "A&S Phase 2", "Individual Training Course"],
    2,
    0.35,
  ],
  [
    "Pararescue",
    "Air Force",
    "sf-pararescue",
    "Pararescue Indoctrination",
    ["Indoc", "Combat Dive", "Paramedic Course"],
    0,
    0.2,
  ],
  [
    "Rescue Swimmers",
    "Coast Guard",
    "logo-coastguard",
    'AST "A" School',
    ["Pool Phase", "Open Water", "EMT Training"],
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
      `Age ${req.age[0]}–${req.age[1]}`,
      state.age >= req.age[0] && state.age <= req.age[1],
      `you're ${state.age}`,
    ],
    [
      `Rank: ${job.ladder[rankNeeded].t} or higher`,
      job.rank >= rankNeeded,
      `you're ${((ready = job.ladder[job.rank].t), /^[AEIOU]/i.test(ready) ? "an" : "a")} ${job.ladder[job.rank].t}`,
    ],
    ...(req.yrs
      ? [
          [
            `${req.yrs}+ year${req.yrs > 1 ? "s" : ""} in service`,
            Math.max(job.yrs || 0, job.payYears || 0) >= req.yrs,
            `you have ${Math.max(job.yrs || 0, job.payYears || 0)}`,
          ],
        ]
      : []),
    [req.test, stats.Health >= req.health, `fitness ${stats.Health}%, need ${req.health}%`],
    ["Aptitude score", stats.Smarts >= req.smarts, `smarts ${stats.Smarts}%, need ${req.smarts}%`],
    ...(req.prior
      ? [
          [
            `Come from ${req.prior.join(" or ")}`,
            req.prior.includes(job.sf),
            job.sf ? `you're in the ${job.sf}` : "you're regular military",
          ],
        ]
      : []),
    ["Haven't tried out this year", job.sfTry !== state.age, "you already tried this year"],
  ];
  var ready;
  const allOk = checks.every((check) => check[1]);
  jCard({
    tag: "Military",
    iconSrc: `mil/${image}.png`,
    title: title,
    close: true,
    lead: `${special.how}<br><br>About ${Math.round(score * 100)}% of candidates make it through.${allOk ? "" : "<br><br><b>You don't meet all the requirements yet.</b>"}`,
    rows: checks.map(([label, passed, note]) => [
      passed ? "✅" : "❌",
      `${label}${passed ? "" : ` <small>(${note})</small>`}`,
    ]),
    choices: allOk
      ? [
          ["Volunteer for selection", () => sofRun(title, image, name, score, special)],
          ["Not now", () => {}],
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
  say(`I volunteered for ${name} to try out for the ${title}.`);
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
      lead: `${current.d}<br><br>What will you do?`,
      bars: [
        ["Health", stats.Health],
        ["Happiness", stats.Happiness],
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
              say(`I died during ${current.t} in ${name}.`);
              return setTimeout(
                () =>
                  die(water ? `drowning during ${title} training` : `heat stroke during ${title} selection`),
                300,
              );
            }
            if (chance(0.05)) {
              say(`I got injured during ${current.t} and was medically dropped from ${name}.`);
              return setTimeout(
                () =>
                  notice(
                    "Medical drop",
                    `${pickR(["A stress fracture in your shin", "A torn ligament in your knee", "Severe heat exhaustion", "Hypothermia"])} ended your selection during ${current.t}.<br><br>It's not your fault. You can try again next year.`,
                    null,
                    true,
                  ),
                60,
              );
            }
            const passOdds = Math.max(0.05, Math.min(0.97, stageChance + bonus * 0.5 + extra));
            if (chance(passOdds)) {
              if (++stage < sf.stages.length) {
                return setTimeout(() => notice("Still in", msg, () => setTimeout(runStage, 200), true), 60);
              } else {
                job.sf = title;
                job.pay = Math.round(job.pay * 1.25);
                job.perf = clamp(job.perf + 15);
                crimeSnd("BugleSuccess");
                renderStats();
                say(`I made it through ${name} and joined the ${title}.`);
                setTimeout(
                  () =>
                    notice(
                      "Welcome to the team",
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
              say(`I washed out of ${title} selection during ${current.t}.`);
              return setTimeout(
                () =>
                  notice(
                    "Washed out",
                    `${reason}<br><br>You were dropped from ${name}. You can try again next year.`,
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
              say(`I quit ${title} selection during ${item.t}.`);
              setTimeout(
                () =>
                  notice(
                    sf.quit,
                    `You chose to ${sf.quit.toLowerCase()} during ${item.t}. ${title === "Navy SEALs" ? "Three rings of the bell, and it was over." : "Your selection is over."}<br><br>You can try again next year.`,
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
  sTitle.textContent = "MILITARY";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openJobScreen;
  sList.innerHTML = SOF.map(([index, branch, image], desc) => {
    const allowed = branch === job.c;
    return `<div class="row logo-row${allowed ? "" : " dis locked"}" data-sf="${desc}"><img src="mil/${image}.png"><div class="t"><b>${index}</b><span>${job.sf === index ? "Your unit" : allowed ? branch : `${branch} only`}</span></div>${allowed ? DOTS : ""}</div>`;
  }).join("");
  sList.querySelectorAll("[data-sf]").forEach(
    (button) =>
      (button.onclick = () => {
        if (button.classList.contains("dis")) {
          return;
        }
        const [entry, label, image, desc, steps, rankNeeded, pay] = SOF[+button.dataset.sf];
        if (job.sf === entry) {
          return notice(entry, `You are already a member of the ${entry}.`, null, true);
        }
        const sfData = (window.SOF_DATA || {})[entry];
        if (sfData) {
          return sofCard(entry, image, desc, rankNeeded, pay, sfData);
        }
        jCard({
          tag: "Military",
          iconSrc: `mil/${image}.png`,
          title: entry,
          close: true,
          lead: `Try out for the ${entry}! Only the toughest make it through ${desc}.`,
          rows: [
            ["Selection", desc],
            ["Pass Rate", `${Math.round(pay * 100)}%`],
            ["Minimum Rank", job.ladder[rankNeeded].t],
          ],
          bars: [
            ["Your Health", state.stats.Health],
            ["Performance", job.perf],
          ],
          choices: [
            [
              "Try out",
              () => {
                if (job.rank < rankNeeded) {
                  return notice(
                    "Not eligible",
                    `You must be at least ${/^[AEIOU]/.test(job.ladder[rankNeeded].t) ? "an" : "a"} ${job.ladder[rankNeeded].t} to try out for the ${entry}.`,
                    null,
                    true,
                  );
                }
                if (job.sfTry === state.age) {
                  return notice("Not eligible", "You already tried out this year.", null, true);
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
                    tag: "Military",
                    iconSrc: `mil/${image}.png`,
                    title: steps[stage],
                    surprise: true,
                    lead: `${desc}: ${steps[stage]}.<br><br>${pickR(["Your body is screaming at you to stop.", "Half your class has already quit.", "The instructors are trying to break you.", "You haven't slept in days."])}<br><br>What will you do?`,
                    choices: [
                      [
                        "Push through",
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
                              say(`I made it through ${desc} and joined the ${entry}!`);
                              notice(
                                "Welcome to the team",
                                `You made it through ${desc}! You are now a member of the ${entry}.`,
                                null,
                                true,
                                `<img src="mil/${image}.png" alt="" style="width:64px;margin-top:12px">`,
                              );
                              return;
                            }
                          } else {
                            say(`I washed out of ${entry} selection during ${steps[stage]}.`);
                            return notice(
                              "Washed out",
                              `You couldn't make it through ${steps[stage]} and were dropped from ${desc}.`,
                            );
                          }
                        },
                      ],
                      [
                        entry === "Navy SEALs" ? "Ring the bell" : "Quit",
                        () => {
                          say(`I quit ${entry} selection during ${steps[stage]}.`);
                          notice(
                            "Quit",
                            `You ${entry === "Navy SEALs" ? "rang the bell" : "quit"} during ${steps[stage]}.`,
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
  ["Operation Enduring Freedom", "Afghanistan", "af"],
  ["Operation Iraqi Freedom", "Iraq", "iq"],
  ["Operation Inherent Resolve", "Syria", "sy"],
  ["Operation Freedom's Sentinel", "Afghanistan", "af"],
  ["Operation Desert Storm", "Kuwait", "kw"],
  ["Operation Gothic Serpent", "Somalia", "et"],
  ["Operation Iron Vigil", "Ukraine", "ua"],
  ["Operation Desert Lantern", "Jordan", "jo"],
  ["Operation Pacific Trident", "Philippines", "ph"],
].filter((row) => row[2] !== "et");
const BATTLES = {
  sniper: [
    [
      "Overwatch",
      "An enemy commander is 900 meters out and the wind is gusting.",
      ["Take the shot", "Wait for the wind to die", "Call it in to command"],
    ],
  ],
  medic: [
    [
      "Man down!",
      "A soldier in your squad is down in the open and bleeding badly.",
      ["Sprint to him under fire", "Wait for covering fire", "Call for a medevac"],
    ],
  ],
  sapper: [
    [
      "IED",
      "Your convoy has stopped. There is a suspected IED buried in the road ahead.",
      ["Disarm it yourself", "Blow it in place", "Find another route"],
    ],
  ],
  tanker: [
    [
      "Armor ambush",
      "Enemy anti-tank teams are dug in along a ridge.",
      ["Charge the ridge", "Fire from cover", "Pull back and call artillery"],
    ],
  ],
  radioman: [
    [
      "Danger close",
      "Your platoon is pinned down. You can call in an airstrike, but it would be very close.",
      ["Call it in, danger close", "Call in artillery further out", "Relay a retreat order"],
    ],
  ],
  police: [
    [
      "Detainees",
      "You are guarding a compound full of detainees when a riot breaks out.",
      ["Restore order by force", "Negotiate", "Lock it down and wait"],
    ],
  ],
  intel: [
    [
      "Intercept",
      "You intercepted chatter about an ambush on a friendly patrol.",
      ["Warn the patrol", "Track the source", "Report it up the chain"],
    ],
  ],
  cyber: [
    [
      "Network attack",
      "The enemy is jamming your unit's communications.",
      ["Hack back", "Reroute the network", "Shut it all down"],
    ],
  ],
  pilot: [
    [
      "Close air support",
      "Troops in contact are calling for air support under heavy anti-aircraft fire.",
      ["Make a low strafing run", "Drop from high altitude", "Abort and return to base"],
    ],
  ],
  rifleman: [
    [
      "Ambush",
      "Your patrol walks straight into an ambush in a narrow valley.",
      ["Return fire and push forward", "Take cover and hold", "Fall back"],
    ],
  ],
};
BATTLES.generic = BATTLES.rifleman;
const WAR_EVENTS = [
  {
    t: "Mortar Rain",
    d: "Mortar rounds start landing inside the wire at 0300. The bunker is 40 meters away.",
    c: [
      {
        l: "Sprint for the bunker",
        b: 0.5,
        w: "You dove into the bunker as a round hit where you had been standing.",
        f: "You tripped over a tent stake and ate dirt while shrapnel whistled overhead.",
      },
      {
        l: "Drag the new guy with you",
        b: 0.9,
        w: "You hauled the frozen private into the bunker with you. He owes you his life.",
        f: "You both got caught in the open and had to crawl the last 20 meters.",
      },
      {
        l: "Stay flat in your cot",
        b: 0.2,
        w: "You stayed low and the barrage walked past your tent.",
        f: "A round landed close enough to shred your tent and your nerves.",
      },
    ],
  },
  {
    t: "Sniper in the Minaret",
    d: "A sniper has your squad pinned behind a low wall. Rounds keep chipping the stone above your head.",
    c: [
      {
        l: "Throw smoke and rush him",
        b: 1,
        w: "You cleared the stairwell and the shooting stopped for good.",
        f: "The smoke drifted the wrong way and you had to dive back behind the wall.",
      },
      {
        l: "Call in a gun team",
        b: 0.4,
        w: "The machine gun suppressed the window long enough to call it in.",
        f: "The gun team got pinned down too. It took hours to get out.",
      },
      {
        l: "Wait for dark",
        b: 0.1,
        w: "You slipped away after sunset. Everyone made it.",
        f: "Night came slow. The sniper kept everyone pinned until dawn.",
      },
    ],
  },
  {
    t: "Ambush at the Bridge",
    d: "Your convoy is stopped on a narrow bridge when RPG fire hits the lead truck.",
    c: [
      {
        l: "Push through the kill zone",
        b: 0.9,
        w: "Your driver floored it and the convoy punched through.",
        f: "The burning truck blocked the road and the convoy had to fight its way out.",
      },
      {
        l: "Dismount and return fire",
        b: 0.7,
        w: "Your squad flanked the ambush and the enemy scattered.",
        f: "The enemy had the high ground. You traded fire for an hour.",
      },
      {
        l: "Reverse off the bridge",
        b: 0.3,
        w: "You backed out before the second volley hit.",
        f: "The rear truck stalled and you were stuck in the open.",
      },
    ],
  },
  {
    t: "Sandstorm Patrol",
    d: "A sandstorm rolls in during a foot patrol. Visibility drops to five feet and the radio is crackling.",
    c: [
      {
        l: "Keep moving to the objective",
        b: 0.7,
        w: "You navigated by compass and hit the objective on time.",
        f: "You got turned around and walked straight toward enemy territory.",
      },
      {
        l: "Circle up and wait it out",
        b: 0.2,
        w: "The squad huddled together until it passed. Nobody got lost.",
        f: "Two soldiers wandered off and the whole squad had to search for them.",
      },
      {
        l: "Head back to the vehicles",
        b: 0.4,
        w: "You found the trucks by the sound of their idling engines.",
        f: "The vehicles had moved. You spent the night in a ditch.",
      },
    ],
  },
  {
    t: "Village Standoff",
    d: "Armed men block the road into a village. They say they are local militia, not the enemy.",
    c: [
      {
        l: "Talk to their leader",
        b: 0.5,
        w: "You shared tea and learned where the enemy was hiding.",
        f: "The talks broke down and someone fired a warning shot.",
      },
      {
        l: "Demand they disarm",
        b: 0.8,
        w: "They lowered their weapons and let your patrol through.",
        f: "They refused, and a tense standoff lasted for hours.",
      },
      {
        l: "Go around the village",
        b: 0.2,
        w: "You avoided the confrontation entirely.",
        f: "The detour led you straight into a minefield marker. You backed out slowly.",
      },
    ],
  },
  {
    t: "Downed Helicopter",
    d: "A helicopter went down two kilometers away. The crew is alive and enemy fighters are closing in.",
    c: [
      {
        l: "Lead the rescue team",
        b: 1,
        w: "You reached the crash site first and held it until the extraction bird landed.",
        f: "Enemy fire forced your team into a building halfway there.",
      },
      {
        l: "Set up a blocking position",
        b: 0.6,
        w: "Your squad held the road and stopped the enemy from reaching the crash.",
        f: "The enemy found another route. The fight got close.",
      },
      {
        l: "Guide the drone overhead",
        b: 0.2,
        w: "You talked the drone onto the enemy fighters before they got close.",
        f: "The drone lost its link at the worst possible moment.",
      },
    ],
  },
  {
    t: "IED on the Main Road",
    d: "Your lead vehicle spots a suspicious mound of dirt and a wire running into the brush.",
    c: [
      {
        l: "Follow the wire",
        b: 0.9,
        w: "You found the trigger man and he surrendered without a fight.",
        f: "The wire led to a booby trap. You froze just in time.",
      },
      {
        l: "Call EOD and wait",
        b: 0.2,
        w: "EOD blew it in place. The road was clear by noon.",
        f: "The wait took six hours in the sun and the convoy took sniper fire.",
      },
      {
        l: "Detour through the field",
        b: 0.5,
        w: "The detour was clean. You reached the outpost on time.",
        f: "One truck bogged down in the mud and you had to dig it out under fire.",
      },
    ],
  },
  {
    t: "Night Raid",
    d: "Intel says a high-value target is sleeping in a compound tonight. Your team is stacked on the door.",
    c: [
      {
        l: "Be the first through",
        b: 1,
        w: "You cleared the first room in seconds. The target was captured alive.",
        f: "The door was barricaded and you lost the element of surprise.",
      },
      {
        l: "Cover the windows",
        b: 0.5,
        w: "Two fighters tried to flee out the back. You stopped them.",
        f: "Someone slipped out a side window you could not see.",
      },
      {
        l: "Hold the perimeter",
        b: 0.2,
        w: "The perimeter stayed quiet. The raid went off cleanly.",
        f: "A truck full of fighters showed up and your perimeter got lit up.",
      },
    ],
  },
  {
    t: "Friendly Fire",
    d: "A nearby friendly unit mistakes your patrol for the enemy and opens fire.",
    c: [
      {
        l: "Pop a recognition flare",
        b: 0.6,
        w: "The firing stopped instantly. A very embarrassed lieutenant apologized.",
        f: "The flare was a dud. You had to crawl to cover.",
      },
      {
        l: "Scream into the radio",
        b: 0.3,
        w: "Your call got through and the guns went quiet.",
        f: "Everyone was on a different frequency. It took far too long to stop.",
      },
      {
        l: "Run toward them waving",
        b: 1,
        w: "They recognized your uniform. You may have saved several lives.",
        f: "A round snapped past your ear before they figured it out.",
      },
    ],
  },
  {
    t: "Outpost Overrun",
    d: "Dozens of fighters are breaching the walls of your remote outpost.",
    c: [
      {
        l: "Man the heavy machine gun",
        b: 1,
        w: "You held the breach alone until reinforcements arrived.",
        f: "The gun jammed at the worst moment and you fell back to the inner wall.",
      },
      {
        l: "Call danger-close artillery",
        b: 0.7,
        w: "The rounds landed right on the wall. The attack collapsed.",
        f: "The artillery took too long. The fight went hand to hand.",
      },
      {
        l: "Fall back to the keep",
        b: 0.3,
        w: "You consolidated in the strongest building and held.",
        f: "The fall back turned into chaos and two soldiers got separated.",
      },
    ],
  },
  {
    t: "Water Running Out",
    d: "Resupply is three days late. Your platoon has one day of water left in 115-degree heat.",
    c: [
      {
        l: "Raid the enemy well",
        b: 0.9,
        w: "You took the well and filled every canteen.",
        f: "The well was guarded better than you thought.",
      },
      {
        l: "Ration it hard",
        b: 0.2,
        w: "Everyone stayed hydrated enough until the helicopter showed up.",
        f: "Two soldiers collapsed from heat stroke before resupply came.",
      },
      {
        l: "Trade with the locals",
        b: 0.4,
        w: "A farmer traded you water for cigarettes and MREs.",
        f: "The water was contaminated. Half the platoon got sick.",
      },
    ],
  },
  {
    t: "Hostages in the School",
    d: "Insurgents have taken a school full of children. Command wants an assault plan within the hour.",
    c: [
      {
        l: "Volunteer for the breach",
        b: 1,
        w: "You breached through the roof. Every child got out alive.",
        f: "The breach went loud early. The rescue took far longer than planned.",
      },
      {
        l: "Snipe from the water tower",
        b: 0.6,
        w: "You took out the guard at the door at the exact right moment.",
        f: "The angle was wrong. You could not get a clean shot.",
      },
      {
        l: "Help negotiate",
        b: 0.2,
        w: "The negotiator got half the kids released before the assault.",
        f: "The insurgents stopped answering the phone.",
      },
    ],
  },
  {
    t: "Chemical Alarm",
    d: "The chemical alarm screams. Someone shouts GAS GAS GAS. Your mask is in your pack.",
    c: [
      {
        l: "Mask up in 9 seconds",
        b: 0.3,
        w: "You sealed your mask in record time. It was a false alarm.",
        f: "Your mask fogged and you panicked for a few long seconds.",
      },
      {
        l: "Mask a buddy first",
        b: 0.9,
        w: "You got your buddy masked before yourself. Nobody was hurt.",
        f: "You breathed in a whiff of something awful before sealing up.",
      },
      {
        l: "Hold your breath and run",
        b: 0.6,
        w: "You got upwind of the cloud. Smart thinking.",
        f: "You ran straight into the cloud.",
      },
    ],
  },
  {
    t: "Ammo Depot Fire",
    d: "A fire breaks out in the ammunition depot. Rounds are cooking off like popcorn.",
    c: [
      {
        l: "Fight the fire",
        b: 1,
        w: "You got the fire under control before the main stockpile went up.",
        f: "A crate exploded nearby and knocked you off your feet.",
      },
      {
        l: "Evacuate the area",
        b: 0.3,
        w: "You cleared everyone out before the big blast.",
        f: "The evacuation was slow and the blast shattered every window on base.",
      },
      {
        l: "Move the fuel truck",
        b: 0.8,
        w: "You drove the fuel truck away from the fire just in time.",
        f: "The truck stalled halfway. You ran for your life.",
      },
    ],
  },
  {
    t: "Lost Patrol",
    d: "Another squad went silent six hours ago. Their last position was near a cave network.",
    c: [
      {
        l: "Search the caves",
        b: 1,
        w: "You found them trapped by a rockfall and dug them out.",
        f: "The caves were a maze. You barely found your way back out.",
      },
      {
        l: "Search from the air",
        b: 0.3,
        w: "The helicopter spotted their signal mirror.",
        f: "Clouds rolled in and the search was called off for the night.",
      },
      {
        l: "Interrogate a captured fighter",
        b: 0.5,
        w: "He told you where they were. Everyone got home.",
        f: "He lied. You wasted a day in the wrong valley.",
      },
    ],
  },
  {
    t: "Suicide Vehicle",
    d: "A car is speeding toward the checkpoint and ignoring every warning signal.",
    c: [
      {
        l: "Shoot the engine block",
        b: 0.7,
        w: "The car rolled to a stop 50 meters out. It was packed with explosives.",
        f: "Your shots missed the engine. Everyone dove for cover.",
      },
      {
        l: "Lower the barrier spikes",
        b: 0.4,
        w: "The spikes shredded its tires. The driver bailed out.",
        f: "The spikes jammed half-raised.",
      },
      {
        l: "Clear the civilians",
        b: 0.9,
        w: "You pushed the crowd back seconds before the car detonated.",
        f: "The blast threw you into a wall.",
      },
    ],
  },
  {
    t: "Prisoner Escape",
    d: "Three detainees overpowered a guard and are running for the perimeter fence.",
    c: [
      {
        l: "Tackle the leader",
        b: 0.8,
        w: "You brought him down before he reached the fence.",
        f: "He was bigger than you thought. You took an elbow to the face.",
      },
      {
        l: "Fire warning shots",
        b: 0.3,
        w: "They froze and put their hands up.",
        f: "They kept running. One escaped into the night.",
      },
      {
        l: "Sound the alarm",
        b: 0.2,
        w: "The quick reaction force rounded them up in minutes.",
        f: "The alarm was broken. Chaos followed.",
      },
    ],
  },
  {
    t: "Flash Flood",
    d: "A flash flood is roaring down the dry riverbed where your vehicles are parked.",
    c: [
      {
        l: "Drive them out",
        b: 0.8,
        w: "You got every truck up the bank as the water hit.",
        f: "One truck got swept downstream with all your gear.",
      },
      {
        l: "Climb to high ground",
        b: 0.2,
        w: "Everyone made it up the cliff safely.",
        f: "The climb was brutal and someone broke an ankle.",
      },
      {
        l: "Save the radio gear",
        b: 0.6,
        w: "You grabbed the radios just before the water arrived.",
        f: "You got knocked down by the current and lost your rifle.",
      },
    ],
  },
  {
    t: "Drone Strike Request",
    d: "You spot fighters loading weapons into a truck, but there is a house full of people right next to it.",
    c: [
      {
        l: "Call the strike anyway",
        b: 0.7,
        w: "The precision strike hit only the truck. The house was spared.",
        f: "The strike damaged the house. There will be an investigation.",
      },
      {
        l: "Wait for the truck to move",
        b: 0.3,
        w: "The truck drove into the open and the strike was clean.",
        f: "The truck disappeared into the city.",
      },
      {
        l: "Lead a ground team instead",
        b: 1,
        w: "You seized the weapons without firing a shot at the house.",
        f: "The fighters spotted you coming and opened fire.",
      },
    ],
  },
  {
    t: "Wounded Enemy",
    d: "An enemy fighter lies wounded in the road, begging for help. His friends could be watching.",
    c: [
      {
        l: "Treat him",
        b: 0.7,
        w: "You saved his life. He later gave up his whole cell.",
        f: "His friends opened fire while you were treating him.",
      },
      {
        l: "Call the medic up",
        b: 0.4,
        w: "The medic stabilized him and he was taken prisoner.",
        f: "It took too long. He did not make it.",
      },
      {
        l: "Leave him and push on",
        b: 0.2,
        w: "You kept the patrol moving. Nobody else was hurt.",
        f: "It turned out to be bait. The ambush came anyway.",
      },
    ],
  },
  {
    t: "Rooftop Firefight",
    d: "Your squad is on a rooftop when fighters start shooting from three directions at once.",
    c: [
      {
        l: "Throw grenades over the edge",
        b: 0.8,
        w: "The grenades silenced two positions.",
        f: "One grenade bounced back. Everyone hit the deck.",
      },
      {
        l: "Jump to the next roof",
        b: 1,
        w: "You leapt the gap and flanked the third position.",
        f: "You came up short and hung off the ledge.",
      },
      {
        l: "Stay low and call air",
        b: 0.3,
        w: "Helicopters arrived and ended the fight.",
        f: "Air support was tied up somewhere else.",
      },
    ],
  },
  {
    t: "Food Poisoning",
    d: "Half your platoon got food poisoning from local goat meat the night before a big operation.",
    c: [
      {
        l: "Go out anyway",
        b: 0.7,
        w: "You toughed it out and completed the mission. Legendary.",
        f: "You threw up on your own boots during the briefing.",
      },
      {
        l: "Ask to postpone",
        b: 0.2,
        w: "Command agreed. Everyone recovered by morning.",
        f: "Command said no. It was a miserable night.",
      },
      {
        l: "Blame the cook",
        b: 0.4,
        w: "The cook got reassigned. The food got better.",
        f: "It was actually your fault. You bought the goat.",
      },
    ],
  },
  {
    t: "Tank Column",
    d: "An enemy tank column is rolling toward your position. You have two anti-tank missiles left.",
    c: [
      {
        l: "Fire on the lead tank",
        b: 1,
        w: "You knocked out the lead tank and the column stalled.",
        f: "The missile hit a decoy. The column kept coming.",
      },
      {
        l: "Call the jets",
        b: 0.4,
        w: "Jets arrived and turned the column into scrap.",
        f: "The jets were twenty minutes out.",
      },
      {
        l: "Blow the bridge",
        b: 0.7,
        w: "The bridge collapsed and the tanks were stuck on the far side.",
        f: "The charge only cracked the bridge.",
      },
    ],
  },
  {
    t: "Mail Call",
    d: "In the middle of a firefight lull, a helicopter drops off mail. There is a letter from home.",
    c: [
      {
        l: "Read it right now",
        b: 0.5,
        w: "It was good news from home. It got you through the rest of the tour.",
        f: "Bad news. You had to keep fighting with a heavy heart.",
      },
      {
        l: "Save it for later",
        b: 0.2,
        w: "You read it that night. Perfect timing.",
        f: "It got soaked in the rain before you could read it.",
      },
      {
        l: "Read it to the squad",
        b: 0.7,
        w: "Your mom's cookies recipe made everyone laugh.",
        f: "It was a breakup letter. Everyone heard it.",
      },
    ],
  },
  {
    t: "Last Day of the Tour",
    d: "It is your last day before going home. A final patrol is scheduled through the worst part of {country}.",
    c: [
      {
        l: "Lead the patrol",
        b: 0.9,
        w: "You led one last patrol and brought every soldier home.",
        f: "It turned into a firefight on your last day. Of course it did.",
      },
      {
        l: "Volunteer for base duty",
        b: 0.2,
        w: "You spent the day packing. Nobody blamed you.",
        f: "The base got rocketed anyway.",
      },
      {
        l: "Ask the new guys to go",
        b: 0.4,
        w: "The new guys handled it fine.",
        f: "They got lost. You had to go get them.",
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
const warFoe = (war) => (war.enemy && (war.enemy[state.country] || war.enemy.default)) || "enemy forces";
const warIcon = (war) => (war.flag ? `flags/${war.flag}.png` : "mil/x-fire.png");
const warDanger = (level) =>
  level >= 1.3
    ? "Extreme"
    : level >= 1
      ? "High"
      : level >= 0.7
        ? "Moderate"
        : level >= 0.4
          ? "Low"
          : "Very low";
