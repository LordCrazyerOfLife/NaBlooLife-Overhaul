// Running a business (shops, mines and wells, the crew, reports, hiring and strikes, the yearly
// age-up), inventing (ideas, workshop work, patents and lawsuits), and timber (trees, logging trips,
// tools, and the value of logs).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. RUNNING A BUSINESS (line 32)
//  2. BUYING A BUSINESS (line 36)
//  3. BUSINESS DETAILS (line 69)
//  4. CREW NAME DATA (line 165)
//  5. CREW: MOOD AND SCREENS (line 243)
//  6. REPORTS (line 357)
//  7. HIRING AND LAYOFFS (line 507)
//  8. PAY, OVERSIGHT AND INSURANCE (line 533)
//  9. DRILLING, EXPANSION AND SELLING (line 609)
//  10. RUNNING THE BUSINESS EACH YEAR (line 700)
//  11. YEARLY AGE-UP (line 771)
//  12. STRIKES AND FIRES (line 915)
//  13. BUSINESS LIST (line 1070)
//  14. INVENTION DATA (line 1211)
//  15. INVENTING SCREEN AND FAME (line 1242)
//  16. IDEAS AND WORKSHOP WORK (line 1322)
//  17. PATENTS (line 1426)
//  18. PATENT AGE-UP AND LAWSUITS (line 1600)
//  19. TIMBER DATA TABLES (line 1689)
//  20. WOODS AND LOGGING TRIPS (line 1793)
//  21. LOGGING TOOLS (line 1825)
//  22. LOG VALUE AND BUYERS (line 1899)

// =================================================================================================
// 1. RUNNING A BUSINESS
// =================================================================================================

let bizBack = null;
function openBusiness() {
  bizBack = null;
  sTitle.textContent = "BUSINESS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const year = bizYear();
  const biz = (state.biz ||= []);
  const slump = slumpAt(year);
  const types = bizOpenTypes();
  sList.innerHTML = `<div class="row"><img src="freelife/apple/${slump ? "1f4c9" : "1f4c8"}.png" alt=""><div class="t"><b>${slump ? `Hard Times · ${cap1(slump[2])}` : `Good Times in ${year}`}</b><span>A common laborer earns about ${usd(eraCash(wageIdx(year) * 300))} a year${slump ? " · trade is slow and banks are failing" : " · trade is brisk"}</span></div></div>${biz.length ? '<div class="sec">Your Businesses</div>' + biz.map((shop, index) => `<div class="row" data-biz="${index}"><img src="${bizIco(shop)}" alt=""><div class="t"><b>${shop.name}</b><span>${shop.n} ${bizT(shop).staff}${shop.last ? ` · last year ${shop.last.net >= 0 ? "cleared" : "lost"} ${usd(Math.abs(shop.last.net))}` : " · just opened"}</span></div>${CHEV}</div>`).join("") : ""}<div class="sec">Start or Buy a Business in ${year}</div>${types.map((type) => `<div class="row" data-new="${type.id}"><img src="${type.ico}" alt=""><div class="t"><b>${bizName(type)}</b><span>${usd(eraCash(bizBaseU(type)))} · ${type.desc}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-biz]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        openBizDetail(biz[+el.dataset.biz]);
      }),
  );
  sList.querySelectorAll("[data-new]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        bizBuy(BIZ[el.dataset.new]);
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 2. BUYING A BUSINESS
// =================================================================================================

function bizBuy(type) {
  const year = bizYear();
  const cost = eraCash(bizBaseU(type));
  const biz = (state.biz ||= []);
  jCard({
    tag: "Business",
    iconSrc: type.ico,
    title: bizName(type),
    close: true,
    lead: `${type.desc}. You'll have to hire ${type.staff} before it earns a penny.`,
    rows: [
      ["Price", usd(cost)],
      ["Workers", `up to ${type.max} ${type.staff}`],
      ["Wages", `${usd(eraCash(type.wage * wageIdx(year)))} a year each`],
      ["Fire Risk", type.fire >= 0.05 ? "High" : type.fire >= 0.03 ? "Moderate" : "Low"],
      ["Strikes", type.strike ? (type.strike >= 0.06 ? "Common" : "Occasional") : "Rare"],
      ["Bank Balance", usd(state.money)],
    ],
    choices: [
      [
        `Buy it (${usd(cost)})`,
        () => {
          if (state.age < 18) {
            return notice("Too young", "You must be 18 to own a business.", null, true);
          }
          if (biz.some((entry) => entry.type === type.id)) {
            return notice(
              "Already own one",
              `You already own ${bizA(bizName(type))} ${bizName(type).toLowerCase()}.`,
              null,
              true,
            );
          }
          if (biz.length >= 6) {
            return notice("Too many businesses", "You can only run six businesses at once.", null, true);
          }
          if (state.money < cost) {
            return notice("Not enough money", `That costs ${usd(cost)}.`, null, true);
          }
          state.money = cents(state.money - cost);
          const shop = {
            type: type.id,
            name: `${SURNAME} ${bizName(type)}`,
            n: 0,
            lvl: 1,
            pay: "fair",
            since: year,
            paid: cost,
            ins: false,
          };
          if (type.kind === "vein") {
            shop.reserve = type.id === "gold" ? rint(2, 22) : rint(8, 35);
          }
          if (type.kind === "oil") {
            shop.dry = chance(0.35);
            shop.gusher = !shop.dry && chance(0.12);
            shop.reserve = rint(3, 14);
          }
          biz.push(shop);
          state.respect = clamp((state.respect ?? 40) + (type.cost >= 20000 ? 6 : 2));
          renderStats();
          play(
            /vein|mine|oil/.test(type.kind || "")
              ? "rockBreak"
              : /store|jewel|bakery|tailor|dress|photo/.test(type.id)
                ? "storeBell"
                : "coins",
          );
          say(
            `I bought ${bizA(bizName(type))} ${bizName(type).toLowerCase()} for ${usd(cost)} and named it ${shop.name}.`,
          );
          const message =
            type.kind === "oil"
              ? `${shop.dry ? "The drill came up dry. There is no oil here, unless you drill deeper." : shop.gusher ? "A gusher! Oil sprayed high over the derrick. This well is rich!" : "The drill struck oil. It looks like a steady well."} Hire some ${type.staff} to start pumping.`
              : `${shop.name} is yours. Hire some ${type.staff} to get it running.`;
          notice(
            type.kind === "oil"
              ? shop.dry
                ? "Dry hole"
                : shop.gusher
                  ? "Gusher!"
                  : "Oil!"
              : "You own a business!",
            message,
            () => openBizDetail(shop),
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 3. BUSINESS DETAILS
// =================================================================================================

function openBizDetail(shop) {
  if (!(state.biz || []).includes(shop)) {
    return openBusiness();
  }
  const type = bizT(shop);
  const max = bizMax(shop);
  const wage = eraCash(bizWage(shop));
  const pay = BIZ_PAY[shop.pay];
  const value = bizValue(shop);
  const premium = eraCash(bizPremU(shop));
  sTitle.textContent = shop.name.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = bizBack || openBusiness;
  const drilling = type.kind === "vein" || type.kind === "oil";
  const note = shop.dry
    ? "Dry hole"
    : drilling
      ? shop.reserve > 10
        ? "Still rich"
        : shop.reserve > 4
          ? "Thinning out"
          : shop.reserve >= 0
            ? "Nearly played out"
            : "Played out"
      : "";
  const deepLabel = type.kind === "oil" ? "Drill Deeper" : "Sink a New Shaft";
  sList.innerHTML = `<div class="row"><img src="${bizIco(shop)}" alt=""><div class="t"><b>${shop.name}</b><span>${bizName(type)} · owned since ${shop.since}${note ? ` · ${note}` : ""}</span></div></div>${shop.last ? `<div class="row" data-b="report"><img src="freelife/apple/${shop.last.net >= 0 ? "1f4c8" : "1f4c9"}.png" alt=""><div class="t"><b>Last Year · ${shop.last.year}</b><span>${shop.last.net >= 0 ? `Cleared ${usd(shop.last.net)}` : `Lost ${usd(-shop.last.net)}`} after wages and costs</span></div>${CHEV}</div>` : ""}<div class="sec">Workers · ${shop.n} of ${max}</div>${shop.n ? "" : `<div class="row dis"><img src="freelife/apple/26a0-fe0f.png" alt=""><div class="t"><b>Nobody is working here</b><span>Hire ${type.staff} or the business earns nothing</span></div></div>`}${shop.n ? `<div class="row" data-b="crew"><img src="occ/job-coworkers.png" alt=""><div class="t"><b>Workers</b>${sBar("Relationship", shop.crew && shop.crew.length ? Math.round(shop.crew.reduce((total, member) => total + (member.rel ?? 50), 0) / shop.crew.length) : 50)}</div>${CHEV}</div>` : ""}<div class="row" data-b="hire"><img src="freelife/apple/1f477.png" alt=""><div class="t"><b>Hire ${cap1(type.staff)}</b><span>${usd(wage)} a year each at ${pay[0].toLowerCase()} pay</span></div>${DOTS}</div>${shop.n ? `<div class="row" data-b="let"><img src="freelife/apple/1f6aa.png" alt=""><div class="t"><b>Let Workers Go</b><span>Cut your wage bill</span></div>${DOTS}</div>` : ""}<div class="row" data-b="pay"><img src="freelife/apple/1f4b5.png" alt=""><div class="t"><b>Wages · ${pay[0]} Pay</b><span>${pay[3]}</span></div>${DOTS}</div><div class="sec">Running the Business</div><div class="row" data-b="over"><img src="freelife/apple/1f4cb.png" alt=""><div class="t"><b>Oversee the Business</b><span>${shop.over === state.age ? "You already put in the time this year" : "Spend the year keeping a close eye on things"}</span></div>${shop.over === state.age ? "" : DOTS}</div><div class="row" data-b="ins"><img src="freelife/apple/1f6e1-fe0f.png" alt=""><div class="t"><b>Fire Insurance</b><span>${shop.ins ? `Insured · ${usd(premium)} a year` : `Not insured · ${usd(premium)} a year to be paid ${usd(cents(value * 0.8))} if it burns`}</span></div>${DOTS}</div>${shop.dry || (drilling && shop.reserve < 0) ? `<div class="row" data-b="deep"><img src="${type.kind === "oil" ? "freelife/apple/1f6e2-fe0f.png" : "freelife/apple/26cf-fe0f.png"}" alt=""><div class="t"><b>${deepLabel}</b><span>${usd(eraCash(bizBaseU(type) * 0.35))} · it might strike more, or might not</span></div>${DOTS}</div>` : ""}${shop.lvl < 4 ? `<div class="row" data-b="grow"><img src="freelife/apple/1f3d7-fe0f.png" alt=""><div class="t"><b>Expand the Business</b><span>${usd(eraCash(bizBaseU(type) * (BIZ_LV[shop.lvl] - BIZ_LV[shop.lvl - 1]) * 0.85))} · room for ${Math.round(type.max * BIZ_LV[shop.lvl])} ${type.staff}</span></div>${DOTS}</div>` : ""}<div class="row" data-b="sell"><img src="pets/ui-sell.png" alt=""><div class="t"><b>Sell the Business</b><span>Worth about ${usd(value)}</span></div>${DOTS}</div>`;
  sList.scrollTop = 0;
  const actions = {
    report: () => bizReport(shop),
    crew: () => openBizCrew(shop),
    hire: () => bizHire(shop),
    let: () => bizLetGo(shop),
    pay: () => bizPayCard(shop),
    over: () => bizOversee(shop),
    ins: () => bizInsure(shop),
    deep: () => bizDeeper(shop),
    grow: () => bizExpand(shop),
    sell: () => bizSell(shop),
  };
  sList.querySelectorAll("[data-b]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        actions[el.dataset.b]();
      }),
  );
  screen.classList.add("open");
}
const bizRole = (type, index, count) => {
  if (index === 0 && count >= 10) {
    return "Foreman";
  }
  const roles = type.staff.split(" and ");
  const role = roles[index % roles.length];
  return cap1(
    role === "staff"
      ? "staff member"
      : /men$/.test(role)
        ? role.replace(/men$/, "man")
        : /sses$/.test(role)
          ? role.slice(0, -2)
          : role.replace(/s$/, ""),
  );
};
const bizFem = (type) =>
  type.id === "dress"
    ? 0.95
    : /textile|cigar|tonic/.test(type.id)
      ? 0.55
      : /hotel|eating|bakery|theater/.test(type.id)
        ? 0.3
        : 0.04;
// =================================================================================================
// 4. CREW NAME DATA
// =================================================================================================

const CREW_FIRST = {
  m: [
    "John",
    "William",
    "James",
    "George",
    "Charles",
    "Thomas",
    "Henry",
    "Joseph",
    "Samuel",
    "Patrick",
    "Michael",
    "Frederick",
    "Albert",
    "Abraham",
    "Isaac",
    "Jacob",
    "Daniel",
    "Edward",
    "Hans",
    "Otto",
    "Silas",
    "Amos",
    "Elijah",
    "Josiah",
    "Walter",
    "Horace",
    "Ezra",
    "Moses",
    "Peter",
    "Owen",
  ],
  f: [
    "Mary",
    "Anna",
    "Margaret",
    "Sarah",
    "Elizabeth",
    "Catherine",
    "Bridget",
    "Emma",
    "Martha",
    "Ellen",
    "Nora",
    "Lucy",
    "Hannah",
    "Abigail",
    "Harriet",
    "Agnes",
    "Ida",
    "Bertha",
    "Clara",
    "Rose",
    "Julia",
    "Alice",
    "Edith",
    "Louisa",
  ],
};
const CREW_LAST = [
  "Smith",
  "Johnson",
  "Brown",
  "Miller",
  "Davis",
  "Wilson",
  "Taylor",
  "Clark",
  "Walker",
  "Wright",
  "Baker",
  "Cooper",
  "Turner",
  "Carter",
  "Mitchell",
  "Hughes",
  "Murphy",
  "O'Brien",
  "Kelly",
  "Sullivan",
  "Schmidt",
  "Mueller",
  "Becker",
  "Fischer",
  "Wagner",
  "Hoffman",
  "Olsen",
  "Larsen",
  "Fletcher",
  "Porter",
  "Fuller",
  "Mason",
  "Thatcher",
  "Sawyer",
  "Webb",
  "Barnes",
  "Reed",
  "Morgan",
  "Price",
  "Ward",
  "Doyle",
  "Byrne",
  "Walsh",
  "Lynch",
  "Burke",
  "Evans",
  "Jones",
  "Griffiths",
];
// =================================================================================================
// 5. CREW: MOOD AND SCREENS
// =================================================================================================

function bizCrew(shop) {
  const type = bizT(shop);
  const crew = (shop.crew ||= []);
  const year = bizYear();
  const base = {
    low: 30,
    fair: 45,
    good: 60,
  }[shop.pay];
  while (crew.length > shop.n) {
    crew.splice(rint(0, crew.length - 1), 1);
  }
  while (crew.length < shop.n) {
    const gender = chance(bizFem(type)) ? "f" : "m";
    crew.push({
      first: pickR(CREW_FIRST[gender]),
      last: pickR(CREW_LAST),
      g: gender,
      born: year - rint(/textile|cigar/.test(type.id) ? 12 : 16, 55),
      since: year,
    });
  }
  crew.forEach((person) => {
    person.look ||= randomLook(person.g, year - person.born);
    person.rel ??= clamp(base + rint(-12, 15));
  });
  return crew;
}
const crewMood = (shop) => {
  const crew = shop.crew || [];
  if (!crew.length) {
    return 1;
  }
  const average = crew.reduce((sum, member) => sum + (member.rel ?? 50), 0) / crew.length;
  if (average < 35) {
    return 1.6;
  } else if (average > 65) {
    return 0.5;
  } else {
    return 1;
  }
};
function openBizCrew(shop) {
  if (!shop.n) {
    return openBizDetail(shop);
  }
  const type = bizT(shop);
  const crew = bizCrew(shop);
  const year = bizYear();
  const shown = crew.slice(0, 120);
  sTitle.textContent = shop.name.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openBizDetail(shop);
  sList.innerHTML = `<div class="sec">${crew.length} ${type.staff} · ${BIZ_PAY[shop.pay][0].toLowerCase()} pay</div>${shown.map((person, index) => `<div class="row" data-w="${index}"><i class="face" data-wf="${index}"></i><div class="t"><b>${person.first} ${person.last} <em>(${bizRole(type, index, crew.length)})</em></b>${sBar("Relationship", person.rel)}</div>${CHEV}</div>`).join("")}${crew.length > shown.length ? `<div class="row dis"><img src="occ/job-coworkers.png" alt=""><div class="t"><b>And ${crew.length - shown.length} more</b><span>Too many to know them all by name</span></div></div>` : ""}`;
  sList.querySelectorAll("i.face").forEach((face) => {
    const person = crew[+face.dataset.wf];
    face.replaceWith(npcFace(person.look, person.g, year - person.born, moodOf(person.rel), "face"));
  });
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-w]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        openCrewPerson(shop, +el.dataset.w);
      }),
  );
  screen.classList.add("open");
}
function openCrewPerson(shop, index) {
  const type = bizT(shop);
  const crew = bizCrew(shop);
  const person = crew[index];
  if (!person) {
    return openBizCrew(shop);
  }
  const year = bizYear();
  const age = year - person.born;
  const female = person.g === "f";
  const pronoun = female ? "her" : "him";
  const fullName = `${person.first} ${person.last}`;
  const role = bizRole(type, index, crew.length);
  const again = () => openCrewPerson(shop, index);
  const tip = eraCash(bizWage(shop) * 0.1);
  const info = {
    role: role,
    name: fullName,
    g: person.g,
    age: age,
  };
  sTitle.textContent = "WORKER";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openBizCrew(shop);
  const row = (key, icon, title, sub) =>
    `<div class="row sm" data-a="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${DOTS}</div>`;
  sList.innerHTML = `<div class="row"><i class="face" id="crwFace"></i><div class="t"><b>${fullName} <em>(${role})</em></b>${sBar("Relationship", person.rel)}<span>Age ${age} · ${year > person.since ? `${year - person.since} year${year - person.since > 1 ? "s" : ""} with you` : "new hire"} · ${usd(eraCash(bizWage(shop)))} a year</span></div></div><div class="sec">Interactions</div>${row("compliment", "school/ui-compliment.png", "Compliment", `Praise ${crewHis(female)} work`)}${row("talk", "school/ui-talk.png", "Conversation", `Have a conversation with ${pronoun}`)}${row("gift", "school/ui-gift.png", "Gift", `Give ${pronoun} a gift`)}${row("time", "rel/time.png", "Spend Time", `Spend time with ${pronoun}`)}${row("insult", "school/ui-insult.png", "Insult", `Insult ${pronoun}`)}<div class="sec">Management</div>${row("bonus", "freelife/apple/1f4b5.png", "Give a Bonus", `${usd(tip)} for a job well done`)}${index > 0 && crew.length >= 10 ? row("foreman", "occ/job-coworkers.png", "Make Foreman", `Put ${pronoun} in charge of the other ${type.staff}`) : ""}${row("fire", "freelife/apple/1f6aa.png", "Let Go", `Fire ${pronoun} from ${shop.name}`)}`;
  document
    .getElementById("crwFace")
    .replaceWith(npcFace(person.look, person.g, age, moodOf(person.rel), "face"));
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-a]").forEach(
    (el) =>
      (el.onclick = () => {
        const action = el.dataset.a;
        play("choice");
        if (["compliment", "talk", "gift", "time", "insult"].includes(action)) {
          return parentAction(person, action, again, info);
        } else if (action === "bonus") {
          if (state.money < tip) {
            return notice("Not enough money", `A bonus costs ${usd(tip)}.`, null, true);
          } else {
            state.money = cents(state.money - tip);
            person.rel = clamp(person.rel + rint(8, 15));
            renderStats();
            play("coins");
            say(`I gave ${fullName} at ${shop.name} a bonus of ${usd(tip)}.`);
            return notice("Bonus", `${fullName} couldn't stop thanking you.`, again, true);
          }
        } else if (action === "foreman") {
          crew.splice(index, 1);
          crew.unshift(person);
          person.rel = clamp(person.rel + 10);
          say(`I made ${fullName} the foreman at ${shop.name}.`);
          return notice(
            "New foreman",
            `${fullName} is now the foreman at ${shop.name}.`,
            () => openCrewPerson(shop, 0),
            true,
          );
        } else {
          if (action === "fire") {
            iosConfirm("Let Go", `Fire ${fullName} from ${shop.name}?`, () => {
              crew.splice(index, 1);
              shop.n--;
              say(`I let ${fullName} go from ${shop.name}.`);
              openBizCrew(shop);
            });
          }
          return;
        }
      }),
  );
  screen.classList.add("open");
}
const crewHis = (female) => (female ? "her" : "his");
// =================================================================================================
// 6. REPORTS
// =================================================================================================

function bizReport(shop) {
  const report = shop.last;
  if (report) {
    jCard({
      tag: shop.name,
      iconSrc: bizIco(shop),
      title: `The Books for ${report.year}`,
      close: true,
      lead: report.notes.length ? `${report.notes.join(". ")}.` : "An ordinary year of trade.",
      rows: [
        ["Sales", usd(Math.max(0, report.rev))],
        ...(report.rev < 0 ? [["Claims Paid", `−${usd(-report.rev)}`]] : []),
        ["Materials", `−${usd(report.mat)}`],
        ["Wages", `−${usd(report.wages)}`],
        ["Rent & Upkeep", `−${usd(report.up)}`],
        ...(report.prem ? [["Insurance", `−${usd(report.prem)}`]] : []),
        [report.net >= 0 ? "Cleared" : "Lost", usd(Math.abs(report.net))],
      ],
      ok: () => {},
    });
  }
}
// =================================================================================================
// 7. HIRING AND LAYOFFS
// =================================================================================================

function bizHire(shop) {
  const type = bizT(shop);
  const openSlots = bizMax(shop) - shop.n;
  const year = bizYear();
  if (openSlots <= 0) {
    return notice(
      "No room",
      `${shop.name} has no room for more ${type.staff}. Expand the business first.`,
      null,
      true,
    );
  }
  const civilWar = state.country === "us" && year >= 1861 && year <= 1865;
  const steps = [
    ...new Set(
      [1, 5, 25, 100]
        .filter((count) => count < openSlots)
        .slice(-2)
        .concat(openSlots),
    ),
  ];
  jCard({
    tag: shop.name,
    iconSrc: "freelife/apple/1f477.png",
    title: `Hire ${cap1(type.staff)}`,
    close: true,
    lead: `You post a notice in the window and in the newspaper. Each one costs ${usd(eraCash(bizWage(shop)))} a year at ${BIZ_PAY[shop.pay][0].toLowerCase()} pay, paid at the end of the year.`,
    rows: [
      ["Working Now", shop.n],
      ["Room For", openSlots],
    ],
    choices: steps.map((pick) => [
      pick === openSlots && pick > 1 ? `Fill every place (${pick})` : `Hire ${pick}`,
      () =>
        ((free) => {
          const hired = civilWar ? Math.max(1, Math.round(free * 0.6)) : free;
          shop.n += hired;
          play("coins");
          say(
            `I hired ${hired} ${hired === 1 ? type.staff.replace(/s$/, "").replace(/s and /, " and ") : type.staff} at ${shop.name}.`,
          );
          if (hired < free) {
            return notice(
              "Few answered",
              `With so many men away at the war, only ${hired} answered your notice.`,
              () => openBizDetail(shop),
              true,
            );
          }
          openBizDetail(shop);
        })(pick),
    ]),
  });
}
function bizLetGo(shop) {
  const type = bizT(shop);
  const letGo = (count) => {
    shop.n = Math.max(0, shop.n - count);
    say(`I let ${count} ${type.staff} go at ${shop.name}.`);
    openBizDetail(shop);
  };
  jCard({
    tag: shop.name,
    iconSrc: "freelife/apple/1f6aa.png",
    title: "Let Workers Go",
    close: true,
    lead: `You have ${shop.n} ${type.staff}. How many will you let go?`,
    choices: [...new Set([1, 5, 25].filter((index) => index < shop.n))]
      .map((howMany) => [`Let ${howMany} go`, () => letGo(howMany)])
      .concat([[`Let all ${shop.n} go`, () => letGo(shop.n), "gray"]]),
  });
}
// =================================================================================================
// 8. PAY, OVERSIGHT AND INSURANCE
// =================================================================================================

function bizPayCard(shop) {
  const type = bizT(shop);
  const year = bizYear();
  jCard({
    tag: shop.name,
    iconSrc: "freelife/apple/1f4b5.png",
    title: "Set the Wages",
    close: true,
    lead: "Pay too little and your workers drift away or walk out on strike. Pay well and they stay loyal and work harder.",
    choices: Object.entries(BIZ_PAY).map(([pay, entry]) => [
      `${entry[0]} pay (${usd(eraCash(type.wage * wageIdx(year) * entry[1]))} a year)`,
      () => {
        shop.pay = pay;
        say(`I set ${entry[0].toLowerCase()} wages at ${shop.name}.`);
        openBizDetail(shop);
      },
      pay === shop.pay ? "gray" : undefined,
    ]),
  });
}
function bizOversee(shop) {
  if (shop.over === state.age) {
    return notice("Done for the year", "You already put in the time this year.", null, true);
  }
  const type = bizT(shop);
  const outcome = (good, bad) => {
    shop.over = state.age;
    eraResult(shop.name, bizIco(shop), [1, good, bad]);
  };
  jCard({
    tag: shop.name,
    iconSrc: bizIco(shop),
    title: "Oversee the Business",
    close: true,
    lead: "A business does better when the owner is watching. How will you spend your time?",
    choices: [
      [
        "Work alongside the hands",
        () =>
          outcome(`I rolled up my sleeves and worked alongside my ${type.staff} at ${shop.name}.`, {
            Health: -2,
            Respect: 1,
          }),
      ],
      [
        "Go over the books",
        () =>
          outcome(`I went over the books at ${shop.name} line by line and found where money was leaking.`, {
            Smarts: 2,
          }),
      ],
      [
        "Court new customers",
        () =>
          outcome(`I shook hands all over town and brought new customers to ${shop.name}.`, {
            Respect: 2,
            Happiness: 2,
          }),
      ],
    ],
  });
}
function bizInsure(shop) {
  const value = bizValue(shop);
  const premium = eraCash(bizPremU(shop));
  if (shop.ins) {
    return iosConfirm(
      "Cancel Insurance",
      `Stop paying ${usd(premium)} a year for fire insurance on ${shop.name}?`,
      () => {
        shop.ins = false;
        say(`I canceled the fire insurance on ${shop.name}.`);
        openBizDetail(shop);
      },
    );
  }
  iosConfirm(
    "Fire Insurance",
    `Insure ${shop.name} for ${usd(premium)} a year? If it burns down, you'll be paid ${usd(cents(value * 0.8))}.`,
    () => {
      shop.ins = true;
      play("coins");
      say(`I bought fire insurance for ${shop.name}.`);
      openBizDetail(shop);
    },
  );
}
// =================================================================================================
// 9. DRILLING, EXPANSION AND SELLING
// =================================================================================================

function bizDeeper(shop) {
  const type = bizT(shop);
  const cost = eraCash(bizBaseU(type) * 0.35);
  if (state.money < cost) {
    return notice("Not enough money", `That costs ${usd(cost)}.`, null, true);
  }
  iosConfirm(
    type.kind === "oil" ? "Drill Deeper" : "Sink a New Shaft",
    `Spend ${usd(cost)} trying to find more ${type.kind === "oil" ? "oil" : "ore"}?`,
    () => {
      state.money = cents(state.money - cost);
      renderStats();
      play("rockBreak");
      if (chance(0.4)) {
        shop.dry = false;
        shop.reserve = rint(3, 12);
        if (type.kind === "oil") {
          shop.gusher = chance(0.1);
        }
        say(`I spent ${usd(cost)} and struck ${type.kind === "oil" ? "oil" : "a new vein"} at ${shop.name}!`);
        return notice(
          "Struck it!",
          type.kind === "oil"
            ? `The drill hit oil deeper down${shop.gusher ? " and it came up as a gusher" : ""}!`
            : "Your miners broke into a fresh vein of ore!",
          () => openBizDetail(shop),
          true,
        );
      }
      say(`I spent ${usd(cost)} at ${shop.name} and found nothing.`);
      notice("Nothing", "All that money, and nothing but rock.", () => openBizDetail(shop), true);
    },
  );
}
function bizExpand(shop) {
  const type = bizT(shop);
  const cost = eraCash(bizBaseU(type) * (BIZ_LV[shop.lvl] - BIZ_LV[shop.lvl - 1]) * 0.85);
  if (state.money < cost) {
    return notice("Not enough money", `Expanding costs ${usd(cost)}.`, null, true);
  }
  iosConfirm(
    "Expand",
    `Spend ${usd(cost)} to expand ${shop.name}, with room for ${Math.round(type.max * BIZ_LV[shop.lvl])} ${type.staff}?`,
    () => {
      state.money = cents(state.money - cost);
      shop.lvl++;
      state.respect = clamp((state.respect ?? 40) + 2);
      renderStats();
      play("rockBreak");
      say(`I spent ${usd(cost)} expanding ${shop.name}.`);
      openBizDetail(shop);
    },
  );
}
function bizSell(shop) {
  const price = cents(
    bizValue(shop) * (shop.last ? 0.85 + Math.random() * 0.25 : 0.65 + Math.random() * 0.2),
  );
  iosConfirm("Sell the Business", `A buyer offers ${usd(price)} for ${shop.name}. Sell?`, () => {
    state.biz.splice(state.biz.indexOf(shop), 1);
    state.money = cents(state.money + price);
    renderStats();
    play("coins");
    say(`I sold ${shop.name} for ${usd(price)}.`);
    notice("Business sold", `You sold ${shop.name} for ${usd(price)}.`, bizBack || openBusiness, true);
  });
}
// =================================================================================================
// 10. RUNNING THE BUSINESS EACH YEAR
// =================================================================================================

function bizRun(shop, year) {
  const type = bizT(shop);
  const pay = BIZ_PAY[shop.pay];
  const notes = [];
  const kind = type.kind;
  let demand =
    demandAt(year) *
    pay[2] *
    (1 + Math.min(0.1, (year - shop.since) * 0.004)) *
    (0.97 + (state.stats.Smarts || 50) / 1500) *
    (1 + (Math.random() * 2 - 1) * type.vol * 0.5);
  if (shop.over === state.age - 1) {
    demand *= 1.1;
  }
  if (shop.lockout) {
    demand *= 0.6;
    notes.push("The lockout cut production");
    shop.lockout = false;
  }
  if (kind === "vein") {
    shop.reserve--;
    if (shop.reserve < 0) {
      demand *= 0.15;
      notes.push("The vein is played out");
    } else if (chance(0.05)) {
      demand *= 2;
      notes.push("Your miners struck a rich pocket of ore");
    }
  }
  if (kind === "oil") {
    if (shop.dry) {
      demand = 0;
      notes.push("The well is a dry hole");
    } else {
      demand *=
        (year < 1861
          ? 2.5
          : year <= 1862
            ? 0.35
            : year <= 1865
              ? 1.6
              : year <= 1873
                ? 1
                : year <= 1880
                  ? 0.8
                  : 0.9) * (shop.gusher ? 3 : 1);
      if (year >= 1861 && year <= 1862) {
        notes.push("So many wells came in that the price of oil collapsed");
      }
      shop.reserve--;
      if (shop.reserve < 0) {
        demand *= 0.25;
        notes.push("The well is running dry");
      }
    }
  }
  if (kind === "ranch") {
    if (year === 1886 || year === 1887) {
      demand *= 0.3;
      notes.push("The terrible winter killed most of the herd");
    } else if (chance(0.08)) {
      demand *= 0.6;
      notes.push("A hard winter killed part of the herd");
    }
  }
  if (kind === "stage" && (state.country === "us" ? year >= 1869 : year >= 1845)) {
    demand *= 0.65;
    notes.push("The railroad is taking your passengers");
  }
  if (kind === "rail" && slumpAt(year)) {
    demand *= 0.7;
  }
  if ((kind === "boat" || kind === "ship") && !!chance(0.05)) {
    demand *= 0.55;
    notes.push(
      kind === "ship" ? "One of your ships went down in a storm" : "A boat was lost at sea with all hands",
    );
  }
  if (kind === "ins") {
    const claim = (
      state.country === "us"
        ? {
            1835: "the Great Fire of New York",
            1845: "the Great Fire of New York",
            1871: "the Great Chicago Fire",
            1872: "the Great Boston Fire",
            1889: "the Great Seattle Fire",
            1906: "the San Francisco earthquake and fire",
          }
        : {
            1861: "the Tooley Street fire",
            1897: "the Cripplegate fire",
          }
    )[year];
    if (claim) {
      demand = -2.5;
      notes.push(`The claims from ${claim} were enormous`);
    } else if (chance(0.08)) {
      demand *= 0.3;
      notes.push("A string of fires brought in heavy claims");
    }
  }
  if (kind === "inv") {
    if (!((state.invent || {}).patents || []).find((other) => other.id === shop.inv)) {
      demand *= 0.6;
      notes.push("Without a patent, rivals copy your product");
    }
  }
  if (type.id === "tonic" && state.country === "us" && year >= 1906) {
    demand *= 0.5;
    notes.push("The Pure Food and Drug Act hurt sales");
  }
  if (bizDry(year) && /saloon|brewery|still/.test(type.id)) {
    demand = 0;
    notes.push("Prohibition shut you down");
  }
  if (slumpAt(year)) {
    notes.push(`${cap1(slumpAt(year)[2])} hurt trade, so you cut wages and hours`);
  }
  if (!shop.n) {
    notes.push(`You had no ${type.staff} working`);
  }
  const revenue = shop.n * bizRevPer(type) * revIdx(year) * demand;
  const materials = Math.max(0, revenue) * type.mat;
  const wages = shop.n * bizWage(shop, year) * (slumpAt(year) ? 0.92 : 1);
  const upkeep = type.cost * 0.04 * revIdx(year) * BIZ_LV[shop.lvl - 1];
  const insurance = shop.ins ? bizPremU(shop) : 0;
  const net = revenue - materials - wages - upkeep - insurance;
  return {
    year: year,
    rev: eraCash(revenue),
    mat: eraCash(materials),
    wages: eraCash(wages),
    up: eraCash(upkeep),
    prem: eraCash(insurance),
    net: eraCash(net),
    u: net,
    notes: notes,
  };
}
// =================================================================================================
// 11. YEARLY AGE-UP
// =================================================================================================

function bizAgeUp() {
  const year = bizYear() - 1;
  const closing = [];
  const rows = [];
  const remove = (shop) => state.biz.splice(state.biz.indexOf(shop), 1);
  let balance = 0;
  for (const shop of [...state.biz]) {
    const type = bizT(shop);
    const result = bizRun(shop, year);
    shop.last = result;
    if (state.money + result.net < 0) {
      remove(shop);
      state.money = 0;
      state.respect = clamp((state.respect ?? 40) - 8);
      say(`I couldn't pay the debts of ${shop.name}. My creditors seized it and I went bankrupt.`);
      closing.push(() =>
        jCard({
          tag: shop.name,
          iconSrc: bizIco(shop),
          title: "Bankrupt!",
          lead: `${shop.name} lost ${usd(-result.net)} this year and you couldn't cover it. Your creditors seized the business and everything in it.`,
          ok: () => {},
        }),
      );
      continue;
    }
    state.money = cents(state.money + result.net);
    balance += result.net;
    rows.push([shop.name, `${result.net >= 0 ? "Cleared" : "Lost"} ${usd(Math.abs(result.net))}`]);
    shop.losses = result.net < 0 ? (shop.losses || 0) + 1 : 0;
    const slump = slumpAt(year);
    const slumping = slump && slump[0] === year;
    const closeOut = (title, text, after, salvage) => {
      const salvaged = cents(bizValue(shop) * salvage);
      remove(shop);
      state.money = cents(state.money + salvaged);
      state.respect = clamp((state.respect ?? 40) - 5);
      say(after);
      closing.push(() =>
        jCard({
          tag: shop.name,
          iconSrc: bizIco(shop),
          title: title,
          lead: `${text}${salvaged ? ` You salvaged ${usd(salvaged)}.` : ""}`,
          ok: () => {},
        }),
      );
    };
    if (shop.losses >= 3 && chance(0.35)) {
      closeOut(
        "Out of Business",
        `${shop.name} lost money ${shop.losses} years running. Your creditors called in their loans and the doors closed for good.`,
        `${shop.name} failed after losing money year after year.`,
        0.25,
      );
      continue;
    }
    if (type.kind === "bank" && slumping && chance(0.3)) {
      closeOut(
        "Run on the Bank!",
        `When ${slump[2]} struck, depositors lined up around the block demanding their money. ${shop.name} ran out of cash and closed its doors.`,
        `${slump[2]} caused a run on ${shop.name} and it collapsed.`,
        0.1,
      );
      continue;
    }
    if (type.kind === "rail" && slumping && chance(0.2)) {
      closeOut(
        "Receivership",
        `${cap1(slump[2])} left ${shop.name} unable to pay its bondholders. A court handed the railroad to a receiver.`,
        `${shop.name} went into receivership during ${slump[2]}.`,
        0.3,
      );
      continue;
    }
    if (shop.pay === "low" && shop.n > 2 && chance(0.5)) {
      const quitters = Math.max(1, Math.round(shop.n * (0.1 + Math.random() * 0.15)));
      shop.n -= quitters;
      result.notes.push(`${quitters} ${type.staff} quit over the low pay`);
    }
    if (shop.crew && shop.crew.length) {
      const retired = shop.crew.filter((member) => year - member.born >= 65 && chance(0.35));
      if (retired.length) {
        shop.crew = shop.crew.filter((person) => !retired.includes(person));
        shop.n = Math.max(0, shop.n - retired.length);
        result.notes.push(
          (retired.length === 1
            ? `${retired[0].first} ${retired[0].last}`
            : `${retired.length} ${type.staff}`) + " retired",
        );
      }
    }
    if ((type.kind === "mine" || type.kind === "vein") && shop.n >= 5 && chance(0.04)) {
      const dead = rint(1, Math.max(2, Math.round(shop.n * 0.08)));
      shop.n -= dead;
      state.respect = clamp((state.respect ?? 40) - 3);
      result.notes.push(`${dead} ${dead === 1 ? "miner" : "miners"} died in an accident`);
      closing.push(() => {
        crimeSnd("MineExplosion");
        notice(
          "Mine Disaster",
          `${type.kind === "mine" ? "A firedamp explosion" : "A cave-in"} at ${shop.name} killed ${dead} ${dead === 1 ? "miner" : "miners"}. Their widows are waiting at your door.`,
          null,
          true,
        );
      });
    }
    const strikeOdds =
      shop.n >= 5 && type.strike
        ? Math.min(
            0.6,
            type.strike *
              {
                low: 3,
                fair: 1,
                good: 0.25,
              }[shop.pay] *
              (year >= 1870 ? 1.6 : 1) *
              (slump ? 1.5 : 1) *
              crewMood(shop),
          )
        : 0;
    if (chance(strikeOdds)) {
      closing.push(() => bizStrike(shop));
    }
    if (chance(type.fire * (state.country === "us" && year === 1871 ? 3 : 1))) {
      remove(shop);
      closing.push(() => bizFire(shop, year));
    }
  }
  renderStats();
  if (rows.length) {
    say(
      `My business${rows.length > 1 ? "es" : ""} ${balance >= 0 ? "cleared" : "lost"} ${usd(Math.abs(balance))} this year.`,
    );
    const slumpNow = slumpAt(year);
    queuePopup(() =>
      jCard({
        tag: `Business in ${year}`,
        iconSrc: "freelife/apple/1f4bc.png",
        title: "Year-End Books",
        lead: slumpNow
          ? `Hard times. ${cap1(slumpNow[2])} hurt trade everywhere.`
          : "Trade was steady this year.",
        rows: rows,
        ok: () => {},
      }),
    );
  }
  closing.forEach((popup) => queuePopup(popup));
}
// =================================================================================================
// 12. STRIKES AND FIRES
// =================================================================================================

function bizStrike(shop) {
  if (!state.biz.includes(shop) || !shop.n) {
    return;
  }
  const type = bizT(shop);
  const cost = eraCash(shop.n * bizWage(shop) * 0.2);
  play("crowdJeer");
  const outcome = (good, bad) => eraResult(shop.name, bizIco(shop), [1, good, bad]);
  jCard({
    tag: shop.name,
    iconSrc: bizIco(shop),
    title: "Strike!",
    lead: `Your ${type.staff} at ${shop.name} have walked off the job${shop.pay === "low" ? ". They say they cannot feed their families on what you pay" : " and are demanding higher wages"}. The place stands silent.`,
    rows: [
      ["Workers Out", shop.n],
      ["Their Pay", BIZ_PAY[shop.pay][0]],
    ],
    choices: [
      [
        "Give them a raise",
        () => {
          shop.pay = shop.pay === "low" ? "fair" : "good";
          outcome(`I gave my ${type.staff} at ${shop.name} a raise and they went back to work.`, {
            Respect: 3,
          });
        },
      ],
      [
        `Hire strikebreakers (${usd(cost)})`,
        () => {
          if (state.money < cost) {
            return notice(
              "Not enough money",
              `Strikebreakers cost ${usd(cost)}.`,
              () => bizStrike(shop),
              true,
            );
          }
          state.money = cents(state.money - cost);
          if (chance(0.35)) {
            play("riot");
            shop.n = Math.round(shop.n * 0.7);
            return outcome(
              `I brought in strikebreakers at ${shop.name}. A riot broke out at the gates and men were hurt on both sides.`,
              {
                Respect: -7,
                Happiness: -5,
              },
            );
          }
          outcome(`I brought in strikebreakers and broke the strike at ${shop.name}.`, {
            Respect: -3,
          });
          return;
        },
      ],
      [
        "Lock them out",
        () => {
          shop.lockout = true;
          outcome(`I locked my striking ${type.staff} out of ${shop.name} until they come crawling back.`, {
            Respect: -2,
          });
        },
      ],
      [
        "Fire them all",
        () => {
          shop.n = 0;
          outcome(`I fired every striking worker at ${shop.name}. I'll have to hire all new ${type.staff}.`, {
            Respect: -4,
          });
        },
        "gray",
      ],
    ],
  });
}
function bizFire(shop, year) {
  const type = bizT(shop);
  const value = bizValue(shop);
  const payout = shop.ins ? cents(value * 0.8) : 0;
  const subject =
    state.country === "us" && year === 1871
      ? "The Great Chicago Fire swept through the city."
      : pickR([
          "A lamp tipped over in the night.",
          "Sparks from the boiler caught the roof.",
          "A careless worker dropped a lit match.",
          "Lightning struck the roof during a storm.",
          "Someone set the place alight in the night.",
        ]);
  play("fireCrackle");
  if (payout) {
    state.money = cents(state.money + payout);
  }
  state.stats.Happiness = clamp(state.stats.Happiness - 10);
  renderStats();
  say(
    `${subject} ${shop.name} burned to the ground${payout ? `. My insurance paid ${usd(payout)}` : ", and I had no insurance"}.`,
  );
  jCard({
    tag: shop.name,
    iconSrc: "freelife/apple/1f525.png",
    title: "Fire!",
    lead: `${subject} ${shop.name} burned to the ground. ${payout ? `Your insurance company paid you ${usd(payout)}.` : "You had no insurance. Everything is lost."}`,
    choices: [
      [
        `Rebuild it (${usd(value)})`,
        () => {
          if (state.money < value) {
            return notice("Not enough money", `Rebuilding costs ${usd(value)}.`, null, true);
          }
          state.money = cents(state.money - value);
          state.biz.push({
            ...shop,
            last: null,
            n: 0,
            losses: 0,
            lockout: false,
            crew: [],
          });
          renderStats();
          play("coins");
          say(`I rebuilt ${shop.name} from the ashes.`);
          notice(
            "Rebuilt",
            `${shop.name} rises from the ashes. You'll need to hire your ${type.staff} again.`,
            null,
            true,
          );
        },
      ],
      ["Walk away", () => {}, "gray"],
    ],
  });
}
// =================================================================================================
// 13. BUSINESS LIST
// =================================================================================================

function bizRows() {
  const shops = state.biz || [];
  const patents = (state.invent || {}).patents || [];
  if (shops.length || patents.length) {
    return (
      (shops.length
        ? '<div class="sec">Businesses</div>' +
          shops
            .map(
              (shop, index) =>
                `<div class="row" data-bizrow="${index}"><img src="${bizIco(shop)}" alt=""><div class="t"><b>${shop.name}</b><span>Worth about ${usd(bizValue(shop))}${shop.last ? ` · last year ${shop.last.net >= 0 ? "cleared" : "lost"} ${usd(Math.abs(shop.last.net))}` : ""}</span></div>${CHEV}</div>`,
            )
            .join("")
        : "") +
      (patents.length
        ? `<div class="sec">Patents</div><div class="row" data-patrow="1"><img src="freelife/apple/1f4dc.png" alt=""><div class="t"><b>${patents.length} Patent${patents.length > 1 ? "s" : ""}</b><span>${patents.map((patent) => INVENTIONS.find((entry) => entry.id === patent.id).name).join(", ")}</span></div>${CHEV}</div>`
        : "")
    );
  } else {
    return "";
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead && (state.biz || []).length) {
    bizAgeUp();
  }
});
// =================================================================================================
// 14. INVENTION DATA
// =================================================================================================

const INV_EMOJI = {
  steamboat: "1f6a2",
  matches: "1f525",
  locomotive: "1f682",
  mower: "1f33f",
  reaper: "1f33e",
  revolver: "1f52b",
  plow: "1f331",
  telegraph: "1f4e8",
  rubber: "1f97e",
  sewing: "1f9f5",
  elevator: "1f6d7",
  kerosene: "1fa94",
  watch: "1f570-fe0f",
  dynamite: "1f9e8",
  typewriter: "2328-fe0f",
  barbed: "1f517",
  telephone: "260e-fe0f",
  phonograph: "1f3b6",
  refrig: "1f9ca",
  bulb: "1f4a1",
  cashreg: "1f4b5",
  pen: "1f58b-fe0f",
  bicycle: "1f6b2",
  dishwasher: "1f37d-fe0f",
  camera: "1f4f7",
  tire: "1f6de",
  motor: "2699-fe0f",
  movie: "1f3a5",
  zipper: "1f456",
  wireless: "1f4fb",
  aircon: "2744-fe0f",
  airplane: "2708-fe0f",
};
const INVENTIONS = [
  ["steamboat", "Steamboat", "biz/shipping.png", 1807, 8000, 40],
  ["matches", "Friction Match", "freelife/apple/1f525.png", 1826, 2000, 3, 0.08],
  ["locomotive", "Steam Locomotive", "biz/train.png", 1829, 12000, 60, 0.06],
  ["mower", "Lawn Mower", "biz/gears.png", 1830, 1500, 10],
  ["reaper", "Mechanical Reaper", "jobev/wheat.png", 1831, 6000, 15],
  ["revolver", "Revolving Pistol", "biz/gunsmith.png", 1836, 5000, 20],
  ["plow", "Steel Plow", "biz/plow.png", 1837, 3000, 8],
  ["telegraph", "Electric Telegraph", "freelife/apple/1f50c.png", 1837, 8000, 25],
  ["rubber", "Vulcanized Rubber", "biz/boot.png", 1844, 5000, 10],
  ["sewing", "Sewing Machine", "biz/sewing.png", 1846, 10000, 25],
  ["elevator", "Safety Elevator", "biz/gears.png", 1852, 4000, 30],
  ["kerosene", "Kerosene Lamp", "biz/lamp.png", 1853, 3000, 6],
  ["watch", "Machine-Made Watch", "biz/watch.png", 1854, 3000, 18],
  ["dynamite", "Dynamite", "mining/dynamite.png", 1867, 9000, 20, 0.15],
  ["typewriter", "Typewriter", "freelife/apple/1f4cb.png", 1868, 4000, 22],
  ["barbed", "Barbed Wire", "biz/ranch.png", 1874, 6000, 5],
  ["telephone", "Telephone", "freelife/apple/260e-fe0f.png", 1876, 20000, 25],
  ["phonograph", "Phonograph", "biz/phonograph.png", 1877, 6000, 20],
  ["refrig", "Refrigerated Railcar", "biz/train.png", 1878, 5000, 40],
  ["bulb", "Electric Light Bulb", "freelife/apple/1f4a1.png", 1879, 15000, 30, 0.06],
  ["cashreg", "Cash Register", "biz/store.png", 1879, 5000, 20],
  ["pen", "Fountain Pen", "freelife/apple/1f58b-fe0f.png", 1884, 3000, 6],
  ["bicycle", "Safety Bicycle", "freelife/apple/1f6b2.png", 1885, 6000, 18],
  ["dishwasher", "Dishwasher", "freelife/apple/1f37d-fe0f.png", 1886, 3000, 20],
  ["camera", "Roll-Film Camera", "biz/camera.png", 1888, 8000, 15],
  ["tire", "Pneumatic Tire", "freelife/apple/1f6de.png", 1888, 7000, 12],
  ["motor", "Electric Motor", "biz/gears.png", 1888, 12000, 30, 0.06],
  ["movie", "Motion Picture Camera", "freelife/apple/1f3a5.png", 1891, 9000, 35],
  ["zipper", "Zipper", "biz/tailor.png", 1893, 4000, 8],
  ["wireless", "Wireless Telegraph", "freelife/apple/1f50c.png", 1896, 15000, 40, 0.06],
  ["aircon", "Air Conditioner", "freelife/apple/2744-fe0f.png", 1902, 8000, 35],
  ["airplane", "Flying Machine", "freelife/apple/2708-fe0f.png", 1903, 15000, 60, 0.15],
].map(([id, name, icon, year, royalty, materials, danger]) => ({
  id: id,
  name: name,
  ico: `freelife/apple/${INV_EMOJI[id]}.png`,
  y: year,
  roy: royalty,
  mat: materials,
  danger: danger || 0.04,
}));
// =================================================================================================
// 15. INVENTING SCREEN AND FAME
// =================================================================================================

const invSt = () =>
  (state.invent ||= {
    shop: false,
    fame: 0,
    work: {},
    patents: [],
    done: [],
  });
const invTries = () => {
  const tries = invSt();
  if (!tries.tries || tries.tries.age !== state.age) {
    tries.tries = {
      age: state.age,
      n: 0,
    };
  }
  return 4 - tries.tries.n;
};
const invIdeas = () => {
  const year = bizYear();
  const done = invSt();
  return INVENTIONS.filter(
    (idea) => year >= idea.y - 12 && year <= idea.y + 3 && !done.done.includes(idea.id),
  );
};
const fameWord = (fame) =>
  fame >= 80
    ? "World-Famous Inventor"
    : fame >= 50
      ? "Famous Inventor"
      : fame >= 25
        ? "Known Inventor"
        : fame > 0
          ? "Local Tinkerer"
          : "Unknown Tinkerer";
const patentFee = (year) =>
  eraCash(state.country === "us" ? (year >= 1861 ? 35 : 30) : year >= 1852 ? 122 : 487);
function openInventing() {
  const invent = invSt();
  const year = bizYear();
  const ideas = invIdeas();
  const cost = eraCash(lvlAt(year) * 40);
  sTitle.textContent = "INVENTING";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  if (!invent.shop) {
    sList.innerHTML = `<div class="row" data-i="shop"><img src="freelife/apple/1f9ea.png" alt=""><div class="t"><b>Set Up a Workshop</b><span>${usd(cost)} for a bench, tools, wire and chemicals. Every inventor needs one</span></div>${DOTS}</div><div class="row dis"><img src="freelife/apple/1f4dc.png" alt=""><div class="t"><b>How it works</b><span>Tinker on ideas whose time is coming, patent them before your rivals do, and earn royalties for years</span></div></div>`;
    sList.querySelector("[data-i]").onclick = () => {
      play("choice");
      if (state.money < cost) {
        return notice("Not enough money", `A workshop costs ${usd(cost)}.`, null, true);
      }
      state.money = cents(state.money - cost);
      invent.shop = true;
      renderStats();
      play("anvilHammer");
      say("I set up an inventor's workshop in the shed.");
      openInventing();
    };
    return screen.classList.add("open");
  }
  const sessions = invTries();
  sList.innerHTML = `<div class="row"><img src="freelife/apple/1f9ea.png" alt=""><div class="t"><b>${fameWord(invent.fame)}</b><div class="rel">Fame <i><u style="width:${Math.max(invent.fame, 2)}%;background:#c9a227"></u></i></div></div></div><div class="sec">Ideas in ${year} · ${sessions > 0 ? `${sessions} workshop session${sessions > 1 ? "s" : ""} left this year` : "no time left this year"}</div>${
    ideas.length
      ? ideas
          .map((idea) => {
            const progress = invent.work[idea.id] || 0;
            return `<div class="row" data-idea="${idea.id}"><img src="${idea.ico}" alt=""><div class="t"><b>${idea.name}</b>${progress ? `<div class="rel">Progress <i><u style="width:${progress}%;background:#2fa03b"></u></i></div>` : `<span>${year < idea.y ? "Ahead of its time. Hard, but you could beat history" : "Rival inventors are racing you to the patent office"}</span>`}</div>${DOTS}</div>`;
          })
          .join("")
      : '<div class="row dis"><img src="freelife/apple/1f4a1.png" alt=""><div class="t"><b>No new ideas right now</b><span>Keep reading the papers. New ideas come with the times</span></div></div>'
  }${
    invent.patents.length
      ? '<div class="sec">Your Patents</div>' +
        invent.patents
          .map((patent, index) => {
            const invention = INVENTIONS.find((item) => item.id === patent.id);
            return `<div class="row" data-pat="${index}"><img src="${invention.ico}" alt=""><div class="t"><b>${invention.name}</b><span>Patented ${patent.y} · expires ${patent.exp} · earned ${usd(patent.earned || 0)}</span></div>${DOTS}</div>`;
          })
          .join("")
      : ""
  }`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-idea]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        ideaCard(INVENTIONS.find((item) => item.id === el.dataset.idea));
      }),
  );
  sList.querySelectorAll("[data-pat]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        patentCard(invent.patents[+el.dataset.pat]);
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 16. IDEAS AND WORKSHOP WORK
// =================================================================================================

function ideaCard(idea) {
  const work = invSt();
  const year = bizYear();
  const cost = eraCash(idea.mat * lvlAt(year));
  jCard({
    tag: "Workshop",
    iconSrc: idea.ico,
    title: idea.name,
    close: true,
    lead:
      year < idea.y
        ? `Nobody has built a working ${idea.name.toLowerCase()} yet. If you crack it first, your name could go down in history.`
        : `Other inventors are working on a ${idea.name.toLowerCase()} right now. Whoever reaches the patent office first wins.`,
    rows: [
      ["Materials", `${usd(cost)} a session`],
      ["Sessions Left", `${Math.max(0, invTries())} this year`],
    ],
    choices: [
      ["Tinker with it", () => invWork(idea)],
      ...(work.work[idea.id]
        ? [
            [
              "Give up on it",
              () => {
                delete work.work[idea.id];
                say(`I gave up on my ${idea.name.toLowerCase()}.`);
                openInventing();
              },
              "gray",
            ],
          ]
        : []),
    ],
  });
}
function invWork(idea) {
  const invent = invSt();
  const year = bizYear();
  const cost = eraCash(idea.mat * lvlAt(year));
  if (invTries() <= 0) {
    return notice(
      "Worn out",
      "You have spent all your time in the workshop this year. Age up to keep working.",
      null,
      true,
    );
  }
  if (state.money < cost) {
    return notice("Not enough money", `The materials cost ${usd(cost)}.`, null, true);
  }
  state.money = cents(state.money - cost);
  invent.tries.n++;
  renderStats();
  play("anvilHammer");
  if (chance(idea.danger)) {
    if (idea.id === "dynamite") {
      crimeSnd("MineExplosion");
    } else {
      play("fireCrackle");
    }
    return eraResult("Workshop Accident", idea.ico, [
      1,
      idea.id === "dynamite"
        ? "The nitroglycerin went off in my workshop. I was lucky to survive."
        : idea.id === "airplane"
          ? "My flying machine crashed on its test flight and I was thrown into a field."
          : "A fire broke out in my workshop while I was tinkering. I got burned putting it out.",
      {
        Health: -rint(8, 25),
        Happiness: -5,
      },
    ]);
  }
  const gain = Math.max(
    2,
    rint(5, 12) + Math.round((state.stats.Smarts || 50) / 10) - Math.round(Math.max(0, idea.y - year) * 0.6),
  );
  invent.work[idea.id] = Math.min(100, (invent.work[idea.id] || 0) + gain);
  if (invent.work[idea.id] >= 100) {
    return eureka(idea);
  }
  const line = pickR([
    `I worked late into the night on my ${idea.name.toLowerCase()}. It is starting to come together.`,
    `My ${idea.name.toLowerCase()} failed again, but I learned something.`,
    `I redrew the plans for my ${idea.name.toLowerCase()} from scratch.`,
    `I built a new model of my ${idea.name.toLowerCase()}. It almost works.`,
  ]);
  say(line);
  notice("Workshop", line, openInventing, true);
}
function invFame(points) {
  const invent = invSt();
  const fame = invent.fame;
  invent.fame = Math.min(100, invent.fame + points);
  return fame < 50 && invent.fame >= 50;
}
function eureka(idea) {
  const invent = invSt();
  const year = bizYear();
  const fee = patentFee(year);
  const early = year < idea.y;
  const bonus = eraCash(idea.roy * 1.5 * revIdx(year) * (early ? 1.3 : 1));
  const after = () =>
    notice(
      "Famous Inventor!",
      `Newspapers everywhere are writing about ${state.first} ${SURNAME}, inventor of the ${idea.name.toLowerCase()}. You're famous!`,
      openInventing,
      true,
    );
  jCard({
    tag: "Eureka!",
    iconSrc: idea.ico,
    title: idea.name,
    lead: `It works! Your ${idea.name.toLowerCase()} is finished${early ? ", years before anyone else thought of it" : ""}. Patent it and earn royalties for years, or sell the idea outright.`,
    rows: [
      ["Patent Fee", usd(fee)],
      ["A Manufacturer Offers", usd(bonus)],
    ],
    choices: [
      [
        `Patent it (${usd(fee)})`,
        () => {
          if (state.money < fee) {
            return notice("Not enough money", `The patent fee is ${usd(fee)}.`, () => eureka(idea), true);
          }
          state.money = cents(state.money - fee);
          invent.done.push(idea.id);
          delete invent.work[idea.id];
          const expires = year + (state.country === "us" && year >= 1861 ? 17 : 14);
          invent.patents.push({
            id: idea.id,
            y: year,
            exp: expires,
            early: early,
            earned: 0,
          });
          const bigFame = invFame(early ? 30 : 18);
          state.respect = clamp((state.respect ?? 40) + (early ? 8 : 5));
          renderStats();
          play("coins");
          say(`I was granted a patent for my ${idea.name.toLowerCase()}!`);
          notice(
            "Patent granted",
            `The patent office granted you a patent on the ${idea.name.toLowerCase()}. You'll earn royalties every year until ${expires}.`,
            bigFame ? after : openInventing,
            true,
          );
        },
      ],
      [
        `Sell the idea (${usd(bonus)})`,
        () => {
          invent.done.push(idea.id);
          delete invent.work[idea.id];
          state.money = cents(state.money + bonus);
          const smallFame = invFame(8);
          renderStats();
          play("coins");
          say(`I sold my ${idea.name.toLowerCase()} to a manufacturer for ${usd(bonus)}.`);
          notice(
            "Idea sold",
            `A manufacturer paid you ${usd(bonus)} for the rights to your ${idea.name.toLowerCase()}.`,
            smallFame ? after : openInventing,
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 17. PATENTS
// =================================================================================================

function patentCard(patent) {
  const invent = invSt();
  const invention = INVENTIONS.find((item) => item.id === patent.id);
  const year = bizYear();
  const hasShop = (state.biz || []).some((shop) => shop.type === "inv" && shop.inv === patent.id);
  const shopType = BIZ.inv;
  const cost = eraCash(bizBaseU(shopType));
  const value = eraCash(invention.roy * revIdx(year) * Math.max(1, patent.exp - year) * 0.5);
  jCard({
    tag: "Patent",
    iconSrc: "freelife/apple/1f4dc.png",
    title: invention.name,
    close: true,
    lead: `Your patent on the ${invention.name.toLowerCase()} pays royalties every year until it expires in ${patent.exp}.`,
    rows: [
      ["Patented", patent.y],
      ["Expires", patent.exp],
      ["Earned So Far", usd(patent.earned || 0)],
    ],
    choices: [
      ...(hasShop
        ? []
        : [
            [
              `Build a factory (${usd(cost)})`,
              () => {
                if (state.age < 18) {
                  return notice("Too young", "You must be 18 to own a business.", null, true);
                }
                if ((state.biz ||= []).length >= 6) {
                  return notice(
                    "Too many businesses",
                    "You can only run six businesses at once.",
                    null,
                    true,
                  );
                }
                if (state.money < cost) {
                  return notice("Not enough money", `A factory costs ${usd(cost)}.`, null, true);
                }
                state.money = cents(state.money - cost);
                const shop = {
                  type: "inv",
                  inv: invention.id,
                  ico: invention.ico,
                  name: `${SURNAME} ${invention.name} Company`,
                  n: 0,
                  lvl: 1,
                  pay: "fair",
                  since: year,
                  paid: cost,
                  ins: false,
                };
                state.biz.push(shop);
                state.respect = clamp((state.respect ?? 40) + 5);
                renderStats();
                play("coins");
                say(
                  `I built a factory to make my ${invention.name.toLowerCase()} and named it ${shop.name}.`,
                );
                bizBack = openInventing;
                notice(
                  "Factory built",
                  `${shop.name} is ready. Hire factory hands to start making your ${invention.name.toLowerCase()}.`,
                  () => openBizDetail(shop),
                  true,
                );
              },
            ],
          ]),
      [
        `Sell the patent (${usd(value)})`,
        () => {
          invent.patents.splice(invent.patents.indexOf(patent), 1);
          state.money = cents(state.money + value);
          renderStats();
          play("coins");
          say(`I sold my patent on the ${invention.name.toLowerCase()} for ${usd(value)}.`);
          notice("Patent sold", `You sold the patent for ${usd(value)}.`, openInventing, true);
        },
        "gray",
      ],
    ],
  });
}
// =================================================================================================
// 18. PATENT AGE-UP AND LAWSUITS
// =================================================================================================

function invAgeUp() {
  const patents = state.invent;
  const year = bizYear() - 1;
  let total = 0;
  for (const patent of [...patents.patents]) {
    const invention = INVENTIONS.find((item) => item.id === patent.id);
    if (year > patent.exp) {
      patents.patents.splice(patents.patents.indexOf(patent), 1);
      say(`My patent on the ${invention.name.toLowerCase()} expired. Anyone can make it now.`);
      continue;
    }
    const age = year - patent.y;
    const royalty = eraCash(
      invention.roy *
        revIdx(year) *
        Math.min(1, (age + 1) / 4) *
        (patent.early ? 1.3 : 1) *
        (patent.cut || 1) *
        (0.7 + Math.random() * 0.6) *
        (slumpAt(year) ? 0.75 : 1),
    );
    patent.earned = cents((patent.earned || 0) + royalty);
    total += royalty;
    if (age >= 1 && chance(0.08)) {
      queuePopup(() => suitCard(patent, invention));
    }
  }
  if (total) {
    state.money = cents(state.money + total);
    renderStats();
    say(`My patents earned ${usd(total)} in royalties this year.`);
  }
}
function suitCard(patent, invention) {
  const year = bizYear();
  const fee = eraCash(lvlAt(year) * 250);
  const royalty = eraCash(invention.roy * revIdx(year));
  jCard({
    tag: "Patent Infringement",
    iconSrc: "freelife/apple/1f4dc.png",
    title: "Stolen Invention",
    lead: `${pickR(["A rival manufacturer", "A big company back East", "A former partner of yours", "A crafty inventor"])} is selling copies of your ${invention.name.toLowerCase()} without paying you a cent.`,
    choices: [
      [
        `Sue them (${usd(fee)})`,
        () => {
          if (state.money < fee) {
            return notice(
              "Not enough money",
              `The lawyers want ${usd(fee)}.`,
              () => suitCard(patent, invention),
              true,
            );
          }
          state.money = cents(state.money - fee);
          crimeSnd("Stamp");
          if (chance(0.55 + (state.stats.Smarts || 50) / 400)) {
            state.money = cents(state.money + royalty);
            return eraResult("Court", "freelife/apple/1f4dc.png", [
              1,
              `I won my patent lawsuit over the ${invention.name.toLowerCase()}. The court awarded me ${usd(royalty)} in damages.`,
              {
                Happiness: 6,
                Respect: 3,
              },
            ]);
          }
          eraResult("Court", "freelife/apple/1f4dc.png", [
            1,
            `I lost my patent lawsuit over the ${invention.name.toLowerCase()}. The judge sided with the copycats.`,
            {
              Happiness: -6,
            },
          ]);
          return;
        },
      ],
      [
        "Let it go",
        () => {
          patent.cut = (patent.cut || 1) * 0.75;
          eraResult("Patent", "freelife/apple/1f4dc.png", [
            1,
            `I let the copycats sell my ${invention.name.toLowerCase()}. My royalties will suffer.`,
            {
              Happiness: -3,
            },
          ]);
        },
        "gray",
      ],
    ],
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  const patents = state.invent;
  if (!state.dead && patents && patents.patents.length) {
    invAgeUp();
  }
});
// =================================================================================================
// 19. TIMBER DATA TABLES
// =================================================================================================

const TREES = Object.fromEntries(
  [
    ["pine", "White Pine", "pine", "log-brown", 4, 0.6, [12, 30], 48],
    ["spruce", "Spruce", "spruce", "log-brown", 4, 0.55, [10, 24], 40],
    ["oak", "White Oak", "oak", "log-dark", 8, 1, [16, 36], 32],
    ["maple", "Sugar Maple", "maple", "log-brown", 7, 0.9, [12, 28], 32],
    ["birch", "Birch", "birch", "log-birch", 5, 0.75, [8, 18], 24],
    ["hickory", "Hickory", "hickory", "log-dark", 9, 1.15, [12, 26], 32],
    ["cherry", "Black Cherry", "cherry", "log-red", 15, 0.85, [10, 22], 24],
    ["walnut", "Black Walnut", "walnut", "log-dark", 35, 0.9, [14, 32], 32],
    ["redwood", "Redwood", "redwood", "log-red", 6, 0.5, [30, 80], 80],
    ["willow", "Willow", "willow", "log-brown", 2, 0.5, [12, 30], 16],
    ["aspen", "Aspen", "aspen", "log-birch", 3, 0.5, [8, 16], 24],
    ["dead", "Dead Tree", "dead", "firewood", 0, 0.4, [10, 24], 16],
  ].map(([id, name, icon, stumpIcon, price, hard, dia, len]) => [
    id,
    {
      id: id,
      name: name,
      img: `timber/${icon}.png`,
      log: `timber/${stumpIcon}.png`,
      price: price,
      hard: hard,
      dia: dia,
      len: len,
    },
  ]),
);
// =================================================================================================
// 20. WOODS AND LOGGING TRIPS
// =================================================================================================

const WOODS = () =>
  [
    {
      k: "lot",
      name: state.country === "us" ? "Home Woodlot" : "Village Copse",
      far: false,
      from: 1800,
      mix: [
        ["pine", 30],
        ["oak", 25],
        ["maple", 15],
        ["birch", 10],
        ["hickory", 10],
        ["dead", 10],
      ],
    },
    {
      k: "hard",
      name: "Hardwood Forest",
      far: false,
      from: 1800,
      mix: [
        ["oak", 30],
        ["hickory", 20],
        ["walnut", 12],
        ["cherry", 12],
        ["maple", 16],
        ["dead", 10],
      ],
    },
    {
      k: "river",
      name: "River Bottoms",
      far: false,
      from: 1800,
      mix: [
        ["willow", 35],
        ["walnut", 12],
        ["aspen", 20],
        ["oak", 23],
        ["dead", 10],
      ],
    },
    {
      k: "north",
      name: state.country === "us" ? "Northern Pinery" : "Highland Pinewood",
      far: true,
      from: 1800,
      mix: [
        ["pine", 55],
        ["spruce", 30],
        ["birch", 15],
      ],
    },
    ...(state.country === "us"
      ? [
          {
            k: "coast",
            name: "Redwood Coast, California",
            far: true,
            from: 1850,
            mix: [
              ["redwood", 70],
              ["spruce", 20],
              ["dead", 10],
            ],
          },
        ]
      : []),
  ].filter((era) => state.birthYear + state.age >= era.from);
// =================================================================================================
// 21. LOGGING TOOLS
// =================================================================================================

const WOOD_TOOLS = [
  {
    id: "axe1",
    name: "Felling Axe",
    ico: "timber/axe-felling.png",
    price: 1.25,
    power: 1,
    axe: true,
    desc: "A plain single-bit axe for felling trees",
  },
  {
    id: "axe2",
    name: "Kelly Axe",
    ico: "timber/axe-kelly.png",
    price: 1.75,
    power: 1.25,
    axe: true,
    desc: "A sharper, better-balanced axe that bites deeper",
  },
  {
    id: "axe3",
    name: "Double-Bit Axe",
    ico: "timber/axe-double.png",
    price: 3,
    power: 1.6,
    axe: true,
    desc: "Two edges, twice as long between sharpenings. The logger's favorite",
  },
  {
    id: "broad",
    name: "Broad Axe",
    ico: "timber/axe-broad.png",
    price: 2.5,
    desc: "Hew logs into square timber. Sawmills and shipyards pay more for hewn logs",
  },
  {
    id: "bucksaw",
    name: "Bucksaw",
    ico: "timber/bucksaw.png",
    price: 1,
    desc: "Cut fallen trees into firewood lengths",
  },
  {
    id: "maul",
    name: "Splitting Maul",
    ico: "timber/maul.png",
    price: 1.5,
    desc: "Split firewood faster, so each tree makes more of it",
  },
  {
    id: "saw",
    name: "Crosscut Saw",
    ico: "timber/crosssaw.png",
    price: 5,
    desc: "Saw through big trunks far faster than any axe",
  },
  {
    id: "rope",
    name: "Felling Rope",
    ico: "timber/rope.png",
    price: 0.75,
    desc: "Pull trees down where you want them. Far fewer accidents",
  },
  {
    id: "cart",
    name: "Log Cart",
    ico: "timber/cart.png",
    price: 15,
    desc: "Haul far more timber home. Needs a horse to pull it",
  },
];
const WOOD_TRIPS = 6;
const CORD_BF = 500;
const firewoodPrice = 2.5;
const woodSt = () =>
  (state.wood ||= {
    tools: [],
    skill: 0,
  });
const hasWT = (id) => woodSt().tools.includes(id);
const bestAxe = () =>
  WOOD_TOOLS.filter((axe) => axe.axe && hasWT(axe.id)).sort(
    (first, second) => second.power - first.power,
  )[0] || null;
const woodIdx = () => Math.max(0.6, Math.pow(1.015, state.birthYear + state.age - 1860));
const woodCash = (amount) => (isOldEra() ? eraCash(amount * woodIdx()) : Math.round(amount * woodIdx() * 60));
const isLogger = () => isOldEra() && state.job && state.job.t === "Lumberjack";
const woodTripsLeft = () => {
  const wood = woodSt();
  if (!wood.trip || wood.trip.age !== state.age) {
    wood.trip = {
      age: state.age,
      n: 0,
    };
  }
  return 6 + (isLogger() ? 6 : 0) - wood.trip.n;
};
const haulCap = () => (hasHorse() ? (hasWT("cart") ? 4000 : 1500) : 400);
// =================================================================================================
// 22. LOG VALUE AND BUYERS
// =================================================================================================
// Board feet in a log, using the Doyle rule: (diameter - 4)^2 / 16 per foot of length.
const boardFeet = (diameter, length) =>
  Math.max(10, Math.round((((diameter - 4) * (diameter - 4)) / 16) * length));
const logValue = (load, rate = 1) =>
  load.kind === "firewood"
    ? woodCash(load.cords * 2.5 * rate)
    : woodCash(((TREES[load.sp].price * load.bf) / 1000) * (load.hewn ? 1.25 : 1) * rate);
const LOG_BUYERS = (load) => {
  if (load.kind === "firewood") {
    return [
      ["Firewood Dealer", 1],
      ["Village Market", 0.7],
    ];
  }
  const tree = TREES[load.sp];
  const buyers = [["Sawmill", 1]];
  if (/walnut|cherry|maple|oak|birch|hickory/.test(tree.id)) {
    buyers.push(["Furniture Maker", tree.id === "walnut" || tree.id === "cherry" ? 1.45 : 1.25]);
  }
  if (/oak|pine|spruce|redwood/.test(tree.id) && load.dia >= 22) {
    buyers.push(["Shipyard", 1.6]);
  }
  if (tree.id === "hickory") {
    buyers.push(["Wagon Maker", 1.4]);
  }
  buyers.push(["Firewood Dealer", -1]);
  return buyers;
};
const buyerPay = (load, rate) => (rate < 0 ? woodCash(((load.bf * 2.5) / 500) * 0.8) : logValue(load, rate));
