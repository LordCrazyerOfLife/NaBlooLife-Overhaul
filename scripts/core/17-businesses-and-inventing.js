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
  sTitle.textContent = FL_I18N.L("BUSINESSES_AND_BUSINESS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const year = bizYear();
  const biz = (state.biz ||= []);
  const slump = slumpAt(year);
  const types = bizOpenTypes();
  sList.innerHTML = `<div class="row"><img src="freelife/apple/${slump ? "1f4c9" : "1f4c8"}.png" alt=""><div class="t"><b>${slump ? L("BUSINESSES_AND_HARD_TIMES", { CAP1: cap1(slump[2]) }) : L("BUSINESSES_AND_GOOD_TIMES_IN", { YEAR: year })}</b><span>${FL_I18N.L("BUSINESSES_AND_A_COMMON_LABORER_EARNS_ABOUT", { USD: usd(eraCash(wageIdx(year) * 300)), VALUE: slump ? FL_I18N.L("BUSINESSES_AND_TRADE_IS_SLOW_AND_BANKS") : FL_I18N.L("BUSINESSES_AND_TRADE_IS_BRISK") })}</span></div></div>${biz.length ? `<div class="sec">${FL_I18N.L("BUSINESSES_AND_YOUR_BUSINESSES")}</div>` + biz.map((shop, index) => `<div class="row" data-biz="${index}"><img src="${bizIco(shop)}" alt=""><div class="t"><b>${shop.name}</b><span>${shop.n} ${bizT(shop).staff}${shop.last ? FL_I18N.L("BUSINESSES_AND_LAST_YEAR", { VALUE: shop.last.net >= 0 ? "cleared" : "lost", USD: usd(Math.abs(shop.last.net)) }) : FL_I18N.L("BUSINESSES_AND_JUST_OPENED")}</span></div>${CHEV}</div>`).join("") : ""}<div class="sec">${FL_I18N.L("BUSINESSES_AND_START_OR_BUY_A_BUSINESS", { YEAR: year })}</div>${types.map((type) => `<div class="row" data-new="${type.id}"><img src="${type.ico}" alt=""><div class="t"><b>${bizName(type)}</b><span>${usd(eraCash(bizBaseU(type)))} · ${type.desc}</span></div>${DOTS}</div>`).join("")}`;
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
    tag: FL_I18N.L("KID_EVENTS_BUSINESS"),
    iconSrc: type.ico,
    title: bizName(type),
    close: true,
    lead: L("BUSINESSES_AND_YOU_LL_HAVE_TO_HIRE", { DESC: type.desc, STAFF: type.staff }),
    rows: [
      [FL_I18N.L("HOUSING_CARS_PRICE"), usd(cost)],
      [FL_I18N.L("MINING_AND_WORKERS"), L("BUSINESSES_AND_UP_TO", { MAX: type.max, STAFF: type.staff })],
      [FL_I18N.L("BUSINESSES_AND_WAGES"), L("MINING_AND_A_YEAR_EACH", { USD: usd(eraCash(type.wage * wageIdx(year))) })],
      [L("BUSINESSES_AND_FIRE_RISK"), type.fire >= 0.05 ? FL_I18N.L("MY_JOB_HIGH") : type.fire >= 0.03 ? FL_I18N.L("MY_JOB_MODERATE") : FL_I18N.L("MY_JOB_LOW")],
      [FL_I18N.L("BUSINESSES_AND_STRIKES"), type.strike ? (type.strike >= 0.06 ? FL_I18N.L("ACCOUNT_SECURITY_COMMON") : FL_I18N.L("BUSINESSES_AND_OCCASIONAL")) : FL_I18N.L("BUSINESSES_AND_RARE")],
      [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
    ],
    choices: [
      [
        L("BUSINESSES_AND_BUY_IT", { USD: usd(cost) }),
        () => {
          if (state.age < 18) {
            return notice(L("JOBS_AND_TOO_YOUNG_2"), L("BUSINESSES_AND_YOU_MUST_BE_18_TO"), null, true);
          }
          if (biz.some((entry) => entry.type === type.id)) {
            return notice(
              L("BUSINESSES_AND_ALREADY_OWN_ONE"),
              L("BUSINESSES_AND_YOU_ALREADY_OWN", { BIZ_A: bizA(bizName(type)), TO_LOWER_CASE: bizName(type).toLowerCase() }),
              null,
              true,
            );
          }
          if (biz.length >= 6) {
            return notice(L("BUSINESSES_AND_TOO_MANY_BUSINESSES"), L("BUSINESSES_AND_YOU_CAN_ONLY_RUN_SIX"), null, true);
          }
          if (state.money < cost) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cost) }), null, true);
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
            L("BUSINESSES_AND_I_BOUGHT_FOR_AND_NAMED", { BIZ_A: bizA(bizName(type)), TO_LOWER_CASE: bizName(type).toLowerCase(), USD: usd(cost), NAME: shop.name }),
          );
          const message =
            type.kind === "oil"
              ? L("BUSINESSES_AND_HIRE_SOME_TO_START_PUMPING", { VALUE: shop.dry ? L("BUSINESSES_AND_THE_DRILL_CAME_UP_DRY") : shop.gusher ? L("BUSINESSES_AND_A_GUSHER_OIL_SPRAYED_HIGH") : L("BUSINESSES_AND_THE_DRILL_STRUCK_OIL_IT"), STAFF: type.staff })
              : L("BUSINESSES_AND_IS_YOURS_HIRE_SOME_TO", { NAME: shop.name, STAFF: type.staff });
          notice(
            type.kind === "oil"
              ? shop.dry
                ? L("BUSINESSES_AND_DRY_HOLE")
                : shop.gusher
                  ? FL_I18N.L("BUSINESSES_AND_GUSHER")
                  : FL_I18N.L("BUSINESSES_AND_OIL")
              : L("BUSINESSES_AND_YOU_OWN_A_BUSINESS"),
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
    ? L("BUSINESSES_AND_DRY_HOLE")
    : drilling
      ? shop.reserve > 10
        ? L("BUSINESSES_AND_STILL_RICH")
        : shop.reserve > 4
          ? L("BUSINESSES_AND_THINNING_OUT")
          : shop.reserve >= 0
            ? L("BUSINESSES_AND_NEARLY_PLAYED_OUT")
            : L("BUSINESSES_AND_PLAYED_OUT")
      : "";
  const deepLabel = type.kind === "oil" ? L("BUSINESSES_AND_DRILL_DEEPER") : L("BUSINESSES_AND_SINK_A_NEW_SHAFT");
  sList.innerHTML = `<div class="row"><img src="${bizIco(shop)}" alt=""><div class="t"><b>${shop.name}</b><span>${FL_I18N.L("BUSINESSES_AND_OWNED_SINCE", { BIZ_NAME: bizName(type), SINCE: shop.since, VALUE: note ? ` · ${note}` : "" })}</span></div></div>${shop.last ? `<div class="row" data-b="report"><img src="freelife/apple/${shop.last.net >= 0 ? "1f4c8" : "1f4c9"}.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_LAST_YEAR_2", { YEAR: shop.last.year })}</b><span>${FL_I18N.L("BUSINESSES_AND_AFTER_WAGES_AND_COSTS", { VALUE: shop.last.net >= 0 ? `Cleared ${usd(shop.last.net)}` : `Lost ${usd(-shop.last.net)}` })}</span></div>${CHEV}</div>` : ""}<div class="sec">${FL_I18N.L("BUSINESSES_AND_WORKERS_OF", { N: shop.n, MAX: max })}</div>${shop.n ? "" : `<div class="row dis"><img src="freelife/apple/26a0-fe0f.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_NOBODY_IS_WORKING_HERE")}</b><span>${FL_I18N.L("BUSINESSES_AND_HIRE_OR_THE_BUSINESS_EARNS", { STAFF: type.staff })}</span></div></div>`}${shop.n ? `<div class="row" data-b="crew"><img src="occ/job-coworkers.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_WORKERS")}</b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), shop.crew && shop.crew.length ? Math.round(shop.crew.reduce((total, member) => total + (member.rel ?? 50), 0) / shop.crew.length) : 50)}</div>${CHEV}</div>` : ""}<div class="row" data-b="hire"><img src="freelife/apple/1f477.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_HIRE", { CAP1: cap1(type.staff) })}</b><span>${FL_I18N.L("BUSINESSES_AND_A_YEAR_EACH_AT_PAY", { USD: usd(wage), TO_LOWER_CASE: pay[0].toLowerCase() })}</span></div>${DOTS}</div>${shop.n ? `<div class="row" data-b="let"><img src="freelife/apple/1f6aa.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_LET_WORKERS_GO")}</b><span>${FL_I18N.L("BUSINESSES_AND_CUT_YOUR_WAGE_BILL")}</span></div>${DOTS}</div>` : ""}<div class="row" data-b="pay"><img src="freelife/apple/1f4b5.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_WAGES_PAY", { PAY: pay[0] })}</b><span>${pay[3]}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("BUSINESSES_AND_RUNNING_THE_BUSINESS")}</div><div class="row" data-b="over"><img src="freelife/apple/1f4cb.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_OVERSEE_THE_BUSINESS")}</b><span>${shop.over === state.age ? L("BUSINESSES_AND_YOU_ALREADY_PUT_IN_THE") : L("BUSINESSES_AND_SPEND_THE_YEAR_KEEPING_A")}</span></div>${shop.over === state.age ? "" : DOTS}</div><div class="row" data-b="ins"><img src="freelife/apple/1f6e1-fe0f.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_FIRE_INSURANCE")}</b><span>${shop.ins ? L("BUSINESSES_AND_INSURED_A_YEAR", { USD: usd(premium) }) : L("BUSINESSES_AND_NOT_INSURED_A_YEAR_TO", { USD: usd(premium), USD_2: usd(cents(value * 0.8)) })}</span></div>${DOTS}</div>${shop.dry || (drilling && shop.reserve < 0) ? `<div class="row" data-b="deep"><img src="${type.kind === "oil" ? "freelife/apple/1f6e2-fe0f.png" : "freelife/apple/26cf-fe0f.png"}" alt=""><div class="t"><b>${deepLabel}</b><span>${FL_I18N.L("BUSINESSES_AND_IT_MIGHT_STRIKE_MORE_OR", { USD: usd(eraCash(bizBaseU(type) * 0.35)) })}</span></div>${DOTS}</div>` : ""}${shop.lvl < 4 ? `<div class="row" data-b="grow"><img src="freelife/apple/1f3d7-fe0f.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_EXPAND_THE_BUSINESS")}</b><span>${FL_I18N.L("BUSINESSES_AND_ROOM_FOR_2", { USD: usd(eraCash(bizBaseU(type) * (BIZ_LV[shop.lvl] - BIZ_LV[shop.lvl - 1]) * 0.85)), ROUND: Math.round(type.max * BIZ_LV[shop.lvl]), STAFF: type.staff })}</span></div>${DOTS}</div>` : ""}<div class="row" data-b="sell"><img src="pets/ui-sell.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_SELL_THE_BUSINESS")}</b><span>${FL_I18N.L("SERIAL_KILLER_WORTH_ABOUT", { USD: usd(value) })}</span></div>${DOTS}</div>`;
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
    return FL_I18N.L("BUSINESSES_AND_FOREMAN");
  }
  const roles = type.staff.split(" and ");
  const role = roles[index % roles.length];
  return cap1(
    role === "staff"
      ? L("BUSINESSES_AND_STAFF_MEMBER")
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
    FL_I18N.L("BUSINESSES_AND_JOHN"),
    FL_I18N.L("BUSINESSES_AND_WILLIAM"),
    FL_I18N.L("BUSINESSES_AND_JAMES"),
    FL_I18N.L("BUSINESSES_AND_GEORGE"),
    FL_I18N.L("BUSINESSES_AND_CHARLES"),
    FL_I18N.L("BUSINESSES_AND_THOMAS"),
    FL_I18N.L("BUSINESSES_AND_HENRY"),
    FL_I18N.L("BUSINESSES_AND_JOSEPH"),
    FL_I18N.L("BUSINESSES_AND_SAMUEL"),
    FL_I18N.L("BUSINESSES_AND_PATRICK"),
    FL_I18N.L("BUSINESSES_AND_MICHAEL"),
    FL_I18N.L("BUSINESSES_AND_FREDERICK"),
    FL_I18N.L("BUSINESSES_AND_ALBERT"),
    FL_I18N.L("BUSINESSES_AND_ABRAHAM"),
    FL_I18N.L("BUSINESSES_AND_ISAAC"),
    FL_I18N.L("BUSINESSES_AND_JACOB"),
    FL_I18N.L("BUSINESSES_AND_DANIEL"),
    FL_I18N.L("BUSINESSES_AND_EDWARD"),
    FL_I18N.L("BUSINESSES_AND_HANS"),
    FL_I18N.L("BUSINESSES_AND_OTTO"),
    FL_I18N.L("BUSINESSES_AND_SILAS"),
    FL_I18N.L("BUSINESSES_AND_AMOS"),
    FL_I18N.L("BUSINESSES_AND_ELIJAH"),
    FL_I18N.L("BUSINESSES_AND_JOSIAH"),
    FL_I18N.L("BUSINESSES_AND_WALTER"),
    FL_I18N.L("BUSINESSES_AND_HORACE"),
    FL_I18N.L("BUSINESSES_AND_EZRA"),
    FL_I18N.L("BUSINESSES_AND_MOSES"),
    FL_I18N.L("BUSINESSES_AND_PETER"),
    FL_I18N.L("BUSINESSES_AND_OWEN"),
  ],
  f: [
    FL_I18N.L("BUSINESSES_AND_MARY"),
    FL_I18N.L("BUSINESSES_AND_ANNA"),
    FL_I18N.L("BUSINESSES_AND_MARGARET"),
    FL_I18N.L("BUSINESSES_AND_SARAH"),
    FL_I18N.L("BUSINESSES_AND_ELIZABETH"),
    FL_I18N.L("BUSINESSES_AND_CATHERINE"),
    FL_I18N.L("BUSINESSES_AND_BRIDGET"),
    FL_I18N.L("BUSINESSES_AND_EMMA"),
    FL_I18N.L("BUSINESSES_AND_MARTHA"),
    FL_I18N.L("BUSINESSES_AND_ELLEN"),
    FL_I18N.L("BUSINESSES_AND_NORA"),
    FL_I18N.L("BUSINESSES_AND_LUCY"),
    FL_I18N.L("BUSINESSES_AND_HANNAH"),
    FL_I18N.L("BUSINESSES_AND_ABIGAIL"),
    FL_I18N.L("BUSINESSES_AND_HARRIET"),
    FL_I18N.L("BUSINESSES_AND_AGNES"),
    FL_I18N.L("BUSINESSES_AND_IDA"),
    FL_I18N.L("BUSINESSES_AND_BERTHA"),
    FL_I18N.L("BUSINESSES_AND_CLARA"),
    FL_I18N.L("AVATAR_AND_ROSE"),
    FL_I18N.L("BUSINESSES_AND_JULIA"),
    FL_I18N.L("BUSINESSES_AND_ALICE"),
    FL_I18N.L("BUSINESSES_AND_EDITH"),
    FL_I18N.L("BUSINESSES_AND_LOUISA"),
  ],
};
const CREW_LAST = [
  FL_I18N.L("BUSINESSES_AND_SMITH"),
  FL_I18N.L("BUSINESSES_AND_JOHNSON"),
  FL_I18N.L("BUSINESSES_AND_BROWN"),
  FL_I18N.L("BUSINESSES_AND_MILLER"),
  FL_I18N.L("BUSINESSES_AND_DAVIS"),
  FL_I18N.L("BUSINESSES_AND_WILSON"),
  FL_I18N.L("BUSINESSES_AND_TAYLOR"),
  FL_I18N.L("BUSINESSES_AND_CLARK"),
  FL_I18N.L("BUSINESSES_AND_WALKER"),
  FL_I18N.L("BUSINESSES_AND_WRIGHT"),
  FL_I18N.L("JOBS_BAKER"),
  FL_I18N.L("CARS_COOPER"),
  FL_I18N.L("BUSINESSES_AND_TURNER"),
  FL_I18N.L("BUSINESSES_AND_CARTER"),
  FL_I18N.L("BUSINESSES_AND_MITCHELL"),
  FL_I18N.L("BUSINESSES_AND_HUGHES"),
  FL_I18N.L("BUSINESSES_AND_MURPHY"),
  "O'Brien",
  FL_I18N.L("BUSINESSES_AND_KELLY"),
  FL_I18N.L("BUSINESSES_AND_SULLIVAN"),
  FL_I18N.L("BUSINESSES_AND_SCHMIDT"),
  FL_I18N.L("BUSINESSES_AND_MUELLER"),
  FL_I18N.L("BUSINESSES_AND_BECKER"),
  FL_I18N.L("BUSINESSES_AND_FISCHER"),
  FL_I18N.L("BUSINESSES_AND_WAGNER"),
  FL_I18N.L("BUSINESSES_AND_HOFFMAN"),
  FL_I18N.L("BUSINESSES_AND_OLSEN"),
  FL_I18N.L("BUSINESSES_AND_LARSEN"),
  FL_I18N.L("BUSINESSES_AND_FLETCHER"),
  FL_I18N.L("BUSINESSES_AND_PORTER"),
  FL_I18N.L("BUSINESSES_AND_FULLER"),
  FL_I18N.L("BUSINESSES_AND_MASON"),
  FL_I18N.L("BUSINESSES_AND_THATCHER"),
  FL_I18N.L("BUSINESSES_AND_SAWYER"),
  FL_I18N.L("BUSINESSES_AND_WEBB"),
  FL_I18N.L("BUSINESSES_AND_BARNES"),
  FL_I18N.L("BUSINESSES_AND_REED"),
  FL_I18N.L("MARKET_HORSES_MORGAN"),
  FL_I18N.L("HOUSING_CARS_PRICE"),
  FL_I18N.L("BUSINESSES_AND_WARD"),
  FL_I18N.L("BUSINESSES_AND_DOYLE"),
  FL_I18N.L("BUSINESSES_AND_BYRNE"),
  FL_I18N.L("BUSINESSES_AND_WALSH"),
  FL_I18N.L("BUSINESSES_AND_LYNCH"),
  FL_I18N.L("BUSINESSES_AND_BURKE"),
  FL_I18N.L("BUSINESSES_AND_EVANS"),
  FL_I18N.L("BUSINESSES_AND_JONES"),
  FL_I18N.L("BUSINESSES_AND_GRIFFITHS"),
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
  sList.innerHTML = `<div class="sec">${FL_I18N.L("BUSINESSES_AND_PAY", { LENGTH: crew.length, STAFF: type.staff, TO_LOWER_CASE: BIZ_PAY[shop.pay][0].toLowerCase() })}</div>${shown.map((person, index) => `<div class="row" data-w="${index}"><i class="face" data-wf="${index}"></i><div class="t"><b>${person.first} ${person.last} <em>(${bizRole(type, index, crew.length)})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}</div>${CHEV}</div>`).join("")}${crew.length > shown.length ? `<div class="row dis"><img src="occ/job-coworkers.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_AND_MORE", { VALUE: crew.length - shown.length })}</b><span>${FL_I18N.L("BUSINESSES_AND_TOO_MANY_TO_KNOW_THEM")}</span></div></div>` : ""}`;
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
  sTitle.textContent = FL_I18N.L("BUSINESSES_AND_WORKER");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openBizCrew(shop);
  const row = (key, icon, title, sub) =>
    `<div class="row sm" data-a="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${DOTS}</div>`;
  sList.innerHTML = `<div class="row"><i class="face" id="crwFace"></i><div class="t"><b>${fullName} <em>(${role})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}<span>${FL_I18N.L("BUSINESSES_AND_AGE_A_YEAR", { AGE: age, L: year > person.since ? L("BUSINESSES_AND_YEAR_WITH_YOU", { VALUE: year - person.since, VALUE_2: year - person.since > 1 ? "s" : "" }) : L("BUSINESSES_AND_NEW_HIRE"), USD: usd(eraCash(bizWage(shop))) })}</span></div></div><div class="sec">${FL_I18N.L("BUSINESSES_AND_INTERACTIONS")}</div>${row("compliment", "school/ui-compliment.png", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), L("BUSINESSES_AND_PRAISE_WORK", { CREW_HIS: crewHis(female) }))}${row("talk", "school/ui-talk.png", FL_I18N.L("WAR_AND_CONVERSATION"), L("WAR_AND_HAVE_A_CONVERSATION_WITH", { PRONOUN: pronoun }))}${row("gift", "school/ui-gift.png", FL_I18N.L("WAR_AND_GIFT"), L("WAR_AND_GIVE_A_GIFT", { PRONOUN: pronoun }))}${row("time", "rel/time.png", L("WAR_AND_SPEND_TIME"), L("WAR_AND_SPEND_TIME_WITH", { PRONOUN: pronoun }))}${row("insult", "school/ui-insult.png", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("WAR_AND_INSULT_2", { PRONOUN: pronoun }))}<div class="sec">${FL_I18N.L("BUSINESSES_AND_MANAGEMENT")}</div>${row("bonus", "freelife/apple/1f4b5.png", L("BUSINESSES_AND_GIVE_A_BONUS"), L("BUSINESSES_AND_FOR_A_JOB_WELL_DONE", { USD: usd(tip) }))}${index > 0 && crew.length >= 10 ? row("foreman", "occ/job-coworkers.png", L("BUSINESSES_AND_MAKE_FOREMAN"), L("BUSINESSES_AND_PUT_IN_CHARGE_OF_THE", { PRONOUN: pronoun, STAFF: type.staff })) : ""}${row("fire", "freelife/apple/1f6aa.png", L("BUSINESSES_AND_LET_GO"), L("BUSINESSES_AND_FIRE_FROM", { PRONOUN: pronoun, NAME: shop.name }))}`;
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
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_A_BONUS_COSTS", { USD: usd(tip) }), null, true);
          } else {
            state.money = cents(state.money - tip);
            person.rel = clamp(person.rel + rint(8, 15));
            renderStats();
            play("coins");
            say(L("BUSINESSES_AND_I_GAVE_AT_A_BONUS", { FULL_NAME: fullName, NAME: shop.name, USD: usd(tip) }));
            return notice(FL_I18N.L("BUSINESSES_AND_BONUS"), L("BUSINESSES_AND_COULDN_T_STOP_THANKING_YOU", { FULL_NAME: fullName }), again, true);
          }
        } else if (action === "foreman") {
          crew.splice(index, 1);
          crew.unshift(person);
          person.rel = clamp(person.rel + 10);
          say(L("BUSINESSES_AND_I_MADE_THE_FOREMAN_AT", { FULL_NAME: fullName, NAME: shop.name }));
          return notice(
            L("BUSINESSES_AND_NEW_FOREMAN"),
            L("BUSINESSES_AND_IS_NOW_THE_FOREMAN_AT", { FULL_NAME: fullName, NAME: shop.name }),
            () => openCrewPerson(shop, 0),
            true,
          );
        } else {
          if (action === "fire") {
            iosConfirm(L("BUSINESSES_AND_LET_GO"), L("BUSINESSES_AND_FIRE_FROM_2", { FULL_NAME: fullName, NAME: shop.name }), () => {
              crew.splice(index, 1);
              shop.n--;
              say(L("BUSINESSES_AND_I_LET_GO_FROM", { FULL_NAME: fullName, NAME: shop.name }));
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
      title: L("BUSINESSES_AND_THE_BOOKS_FOR", { YEAR: report.year }),
      close: true,
      lead: report.notes.length ? `${report.notes.join(". ")}.` : L("BUSINESSES_AND_AN_ORDINARY_YEAR_OF_TRADE"),
      rows: [
        [FL_I18N.L("BUSINESSES_AND_SALES"), usd(Math.max(0, report.rev))],
        ...(report.rev < 0 ? [[L("BUSINESSES_AND_CLAIMS_PAID"), `−${usd(-report.rev)}`]] : []),
        [FL_I18N.L("BUSINESSES_AND_MATERIALS"), `−${usd(report.mat)}`],
        [FL_I18N.L("BUSINESSES_AND_WAGES"), `−${usd(report.wages)}`],
        [L("BUSINESSES_AND_RENT_UPKEEP"), `−${usd(report.up)}`],
        ...(report.prem ? [[FL_I18N.L("SPEND_EVENTS_INSURANCE"), `−${usd(report.prem)}`]] : []),
        [report.net >= 0 ? FL_I18N.L("MINING_AND_CLEARED") : FL_I18N.L("MINING_AND_LOST"), usd(Math.abs(report.net))],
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
      L("MINING_AND_NO_ROOM"),
      L("BUSINESSES_AND_HAS_NO_ROOM_FOR_MORE", { NAME: shop.name, STAFF: type.staff }),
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
    title: FL_I18N.L("BUSINESSES_AND_HIRE", { CAP1: cap1(type.staff) }),
    close: true,
    lead: L("BUSINESSES_AND_YOU_POST_A_NOTICE_IN", { USD: usd(eraCash(bizWage(shop))), TO_LOWER_CASE: BIZ_PAY[shop.pay][0].toLowerCase() }),
    rows: [
      [L("BUSINESSES_AND_WORKING_NOW"), shop.n],
      [L("BUSINESSES_AND_ROOM_FOR"), openSlots],
    ],
    choices: steps.map((pick) => [
      pick === openSlots && pick > 1 ? L("BUSINESSES_AND_FILL_EVERY_PLACE", { PICK: pick }) : FL_I18N.L("BUSINESSES_AND_HIRE_2", { PICK: pick }),
      () =>
        ((free) => {
          const hired = civilWar ? Math.max(1, Math.round(free * 0.6)) : free;
          shop.n += hired;
          play("coins");
          say(
            L("BUSINESSES_AND_I_HIRED_AT", { HIRED: hired, REPLACE: hired === 1 ? type.staff.replace(/s$/, "").replace(/s and /, " and ") : type.staff, NAME: shop.name }),
          );
          if (hired < free) {
            return notice(
              L("BUSINESSES_AND_FEW_ANSWERED"),
              L("BUSINESSES_AND_WITH_SO_MANY_MEN_AWAY", { HIRED: hired }),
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
    say(L("BUSINESSES_AND_I_LET_GO_AT", { COUNT: count, STAFF: type.staff, NAME: shop.name }));
    openBizDetail(shop);
  };
  jCard({
    tag: shop.name,
    iconSrc: "freelife/apple/1f6aa.png",
    title: L("BUSINESSES_AND_LET_WORKERS_GO"),
    close: true,
    lead: L("BUSINESSES_AND_YOU_HAVE_HOW_MANY_WILL", { N: shop.n, STAFF: type.staff }),
    choices: [...new Set([1, 5, 25].filter((index) => index < shop.n))]
      .map((howMany) => [L("BUSINESSES_AND_LET_GO_2", { HOW_MANY: howMany }), () => letGo(howMany)])
      .concat([[L("BUSINESSES_AND_LET_ALL_GO", { N: shop.n }), () => letGo(shop.n), "gray"]]),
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
    title: L("BUSINESSES_AND_SET_THE_WAGES"),
    close: true,
    lead: L("BUSINESSES_AND_PAY_TOO_LITTLE_AND_YOUR"),
    choices: Object.entries(BIZ_PAY).map(([pay, entry]) => [
      L("BUSINESSES_AND_PAY_A_YEAR", { ENTRY: entry[0], USD: usd(eraCash(type.wage * wageIdx(year) * entry[1])) }),
      () => {
        shop.pay = pay;
        say(L("BUSINESSES_AND_I_SET_WAGES_AT", { TO_LOWER_CASE: entry[0].toLowerCase(), NAME: shop.name }));
        openBizDetail(shop);
      },
      pay === shop.pay ? "gray" : undefined,
    ]),
  });
}
function bizOversee(shop) {
  if (shop.over === state.age) {
    return notice(L("MINING_AND_DONE_FOR_THE_YEAR"), L("BUSINESSES_AND_YOU_ALREADY_PUT_IN_THE_2"), null, true);
  }
  const type = bizT(shop);
  const outcome = (good, bad) => {
    shop.over = state.age;
    eraResult(shop.name, bizIco(shop), [1, good, bad]);
  };
  jCard({
    tag: shop.name,
    iconSrc: bizIco(shop),
    title: L("BUSINESSES_AND_OVERSEE_THE_BUSINESS"),
    close: true,
    lead: L("BUSINESSES_AND_A_BUSINESS_DOES_BETTER_WHEN"),
    choices: [
      [
        L("BUSINESSES_AND_WORK_ALONGSIDE_THE_HANDS"),
        () =>
          outcome(L("BUSINESSES_AND_I_ROLLED_UP_MY_SLEEVES", { STAFF: type.staff, NAME: shop.name }), {
            Health: -2,
            Respect: 1,
          }),
      ],
      [
        L("BUSINESSES_AND_GO_OVER_THE_BOOKS"),
        () =>
          outcome(L("BUSINESSES_AND_I_WENT_OVER_THE_BOOKS", { NAME: shop.name }), {
            Smarts: 2,
          }),
      ],
      [
        L("BUSINESSES_AND_COURT_NEW_CUSTOMERS"),
        () =>
          outcome(L("BUSINESSES_AND_I_SHOOK_HANDS_ALL_OVER", { NAME: shop.name }), {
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
      L("BUSINESSES_AND_CANCEL_INSURANCE"),
      L("BUSINESSES_AND_STOP_PAYING_A_YEAR_FOR", { USD: usd(premium), NAME: shop.name }),
      () => {
        shop.ins = false;
        say(L("BUSINESSES_AND_I_CANCELED_THE_FIRE_INSURANCE", { NAME: shop.name }));
        openBizDetail(shop);
      },
    );
  }
  iosConfirm(
    L("BUSINESSES_AND_FIRE_INSURANCE"),
    L("BUSINESSES_AND_INSURE_FOR_A_YEAR_IF", { NAME: shop.name, USD: usd(premium), USD_2: usd(cents(value * 0.8)) }),
    () => {
      shop.ins = true;
      play("coins");
      say(L("BUSINESSES_AND_I_BOUGHT_FIRE_INSURANCE_FOR", { NAME: shop.name }));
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
    return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cost) }), null, true);
  }
  iosConfirm(
    type.kind === "oil" ? L("BUSINESSES_AND_DRILL_DEEPER") : L("BUSINESSES_AND_SINK_A_NEW_SHAFT"),
    L("BUSINESSES_AND_SPEND_TRYING_TO_FIND_MORE", { USD: usd(cost), VALUE: type.kind === "oil" ? "oil" : "ore" }),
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
        say(L("BUSINESSES_AND_I_SPENT_AND_STRUCK_AT", { USD: usd(cost), VALUE: type.kind === "oil" ? "oil" : L("BUSINESSES_AND_A_NEW_VEIN"), NAME: shop.name }));
        return notice(
          L("BUSINESSES_AND_STRUCK_IT"),
          type.kind === "oil"
            ? L("BUSINESSES_AND_THE_DRILL_HIT_OIL_DEEPER", { VALUE: shop.gusher ? FL_I18N.L("BUSINESSES_AND_AND_IT_CAME_UP_AS") : "" })
            : L("BUSINESSES_AND_YOUR_MINERS_BROKE_INTO_A"),
          () => openBizDetail(shop),
          true,
        );
      }
      say(L("BUSINESSES_AND_I_SPENT_AT_AND_FOUND", { USD: usd(cost), NAME: shop.name }));
      notice(FL_I18N.L("ACCOUNT_MARKET_NOTHING"), L("BUSINESSES_AND_ALL_THAT_MONEY_AND_NOTHING"), () => openBizDetail(shop), true);
    },
  );
}
function bizExpand(shop) {
  const type = bizT(shop);
  const cost = eraCash(bizBaseU(type) * (BIZ_LV[shop.lvl] - BIZ_LV[shop.lvl - 1]) * 0.85);
  if (state.money < cost) {
    return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_EXPANDING_COSTS", { USD: usd(cost) }), null, true);
  }
  iosConfirm(
    FL_I18N.L("BUSINESSES_AND_EXPAND"),
    L("BUSINESSES_AND_SPEND_TO_EXPAND_WITH_ROOM", { USD: usd(cost), NAME: shop.name, ROUND: Math.round(type.max * BIZ_LV[shop.lvl]), STAFF: type.staff }),
    () => {
      state.money = cents(state.money - cost);
      shop.lvl++;
      state.respect = clamp((state.respect ?? 40) + 2);
      renderStats();
      play("rockBreak");
      say(L("BUSINESSES_AND_I_SPENT_EXPANDING", { USD: usd(cost), NAME: shop.name }));
      openBizDetail(shop);
    },
  );
}
function bizSell(shop) {
  const price = cents(
    bizValue(shop) * (shop.last ? 0.85 + Math.random() * 0.25 : 0.65 + Math.random() * 0.2),
  );
  iosConfirm(L("BUSINESSES_AND_SELL_THE_BUSINESS"), L("BUSINESSES_AND_A_BUYER_OFFERS_FOR_SELL", { USD: usd(price), NAME: shop.name }), () => {
    state.biz.splice(state.biz.indexOf(shop), 1);
    state.money = cents(state.money + price);
    renderStats();
    play("coins");
    say(L("MINING_AND_I_SOLD_FOR_2", { NAME: shop.name, USD: usd(price) }));
    notice(L("BUSINESSES_AND_BUSINESS_SOLD"), L("MINING_AND_YOU_SOLD_FOR", { NAME: shop.name, USD: usd(price) }), bizBack || openBusiness, true);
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
    notes.push(L("BUSINESSES_AND_THE_LOCKOUT_CUT_PRODUCTION"));
    shop.lockout = false;
  }
  if (kind === "vein") {
    shop.reserve--;
    if (shop.reserve < 0) {
      demand *= 0.15;
      notes.push(L("BUSINESSES_AND_THE_VEIN_IS_PLAYED_OUT"));
    } else if (chance(0.05)) {
      demand *= 2;
      notes.push(L("BUSINESSES_AND_YOUR_MINERS_STRUCK_A_RICH"));
    }
  }
  if (kind === "oil") {
    if (shop.dry) {
      demand = 0;
      notes.push(L("BUSINESSES_AND_THE_WELL_IS_A_DRY"));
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
        notes.push(L("BUSINESSES_AND_SO_MANY_WELLS_CAME_IN"));
      }
      shop.reserve--;
      if (shop.reserve < 0) {
        demand *= 0.25;
        notes.push(L("BUSINESSES_AND_THE_WELL_IS_RUNNING_DRY"));
      }
    }
  }
  if (kind === "ranch") {
    if (year === 1886 || year === 1887) {
      demand *= 0.3;
      notes.push(L("BUSINESSES_AND_THE_TERRIBLE_WINTER_KILLED_MOST"));
    } else if (chance(0.08)) {
      demand *= 0.6;
      notes.push(L("BUSINESSES_AND_A_HARD_WINTER_KILLED_PART"));
    }
  }
  if (kind === "stage" && (state.country === "us" ? year >= 1869 : year >= 1845)) {
    demand *= 0.65;
    notes.push(L("BUSINESSES_AND_THE_RAILROAD_IS_TAKING_YOUR"));
  }
  if (kind === "rail" && slumpAt(year)) {
    demand *= 0.7;
  }
  if ((kind === "boat" || kind === "ship") && !!chance(0.05)) {
    demand *= 0.55;
    notes.push(
      kind === "ship" ? L("BUSINESSES_AND_ONE_OF_YOUR_SHIPS_WENT") : L("BUSINESSES_AND_A_BOAT_WAS_LOST_AT"),
    );
  }
  if (kind === "ins") {
    const claim = (
      state.country === "us"
        ? {
            1835: L("BUSINESSES_AND_THE_GREAT_FIRE_OF_NEW"),
            1845: L("BUSINESSES_AND_THE_GREAT_FIRE_OF_NEW"),
            1871: L("BUSINESSES_AND_THE_GREAT_CHICAGO_FIRE"),
            1872: L("BUSINESSES_AND_THE_GREAT_BOSTON_FIRE"),
            1889: L("BUSINESSES_AND_THE_GREAT_SEATTLE_FIRE"),
            1906: L("BUSINESSES_AND_THE_SAN_FRANCISCO_EARTHQUAKE_AND"),
          }
        : {
            1861: L("BUSINESSES_AND_THE_TOOLEY_STREET_FIRE"),
            1897: L("BUSINESSES_AND_THE_CRIPPLEGATE_FIRE"),
          }
    )[year];
    if (claim) {
      demand = -2.5;
      notes.push(L("BUSINESSES_AND_THE_CLAIMS_FROM_WERE_ENORMOUS", { CLAIM: claim }));
    } else if (chance(0.08)) {
      demand *= 0.3;
      notes.push(L("BUSINESSES_AND_A_STRING_OF_FIRES_BROUGHT"));
    }
  }
  if (kind === "inv") {
    if (!((state.invent || {}).patents || []).find((other) => other.id === shop.inv)) {
      demand *= 0.6;
      notes.push(L("BUSINESSES_AND_WITHOUT_A_PATENT_RIVALS_COPY"));
    }
  }
  if (type.id === "tonic" && state.country === "us" && year >= 1906) {
    demand *= 0.5;
    notes.push(L("BUSINESSES_AND_THE_PURE_FOOD_AND_DRUG"));
  }
  if (bizDry(year) && /saloon|brewery|still/.test(type.id)) {
    demand = 0;
    notes.push(L("BUSINESSES_AND_PROHIBITION_SHUT_YOU_DOWN"));
  }
  if (slumpAt(year)) {
    notes.push(L("BUSINESSES_AND_HURT_TRADE_SO_YOU_CUT", { CAP1: cap1(slumpAt(year)[2]) }));
  }
  if (!shop.n) {
    notes.push(L("BUSINESSES_AND_YOU_HAD_NO_WORKING", { STAFF: type.staff }));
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
      say(L("BUSINESSES_AND_I_COULDN_T_PAY_THE", { NAME: shop.name }));
      closing.push(() =>
        jCard({
          tag: shop.name,
          iconSrc: bizIco(shop),
          title: FL_I18N.L("BUSINESSES_AND_BANKRUPT"),
          lead: L("BUSINESSES_AND_LOST_THIS_YEAR_AND_YOU", { NAME: shop.name, USD: usd(-result.net) }),
          ok: () => {},
        }),
      );
      continue;
    }
    state.money = cents(state.money + result.net);
    balance += result.net;
    rows.push([shop.name, `${result.net >= 0 ? FL_I18N.L("MINING_AND_CLEARED") : FL_I18N.L("MINING_AND_LOST")} ${usd(Math.abs(result.net))}`]);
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
          lead: `${text}${salvaged ? FL_I18N.L("BUSINESSES_AND_YOU_SALVAGED", { USD: usd(salvaged) }) : ""}`,
          ok: () => {},
        }),
      );
    };
    if (shop.losses >= 3 && chance(0.35)) {
      closeOut(
        L("BUSINESSES_AND_OUT_OF_BUSINESS"),
        L("BUSINESSES_AND_LOST_MONEY_YEARS_RUNNING_YOUR", { NAME: shop.name, LOSSES: shop.losses }),
        L("BUSINESSES_AND_FAILED_AFTER_LOSING_MONEY_YEAR", { NAME: shop.name }),
        0.25,
      );
      continue;
    }
    if (type.kind === "bank" && slumping && chance(0.3)) {
      closeOut(
        L("BANKING_AND_RUN_ON_THE_BANK"),
        L("BUSINESSES_AND_WHEN_STRUCK_DEPOSITORS_LINED_UP", { SLUMP: slump[2], NAME: shop.name }),
        L("BUSINESSES_AND_CAUSED_A_RUN_ON_AND", { SLUMP: slump[2], NAME: shop.name }),
        0.1,
      );
      continue;
    }
    if (type.kind === "rail" && slumping && chance(0.2)) {
      closeOut(
        FL_I18N.L("BUSINESSES_AND_RECEIVERSHIP"),
        L("BUSINESSES_AND_LEFT_UNABLE_TO_PAY_ITS", { CAP1: cap1(slump[2]), NAME: shop.name }),
        L("BUSINESSES_AND_WENT_INTO_RECEIVERSHIP_DURING", { NAME: shop.name, SLUMP: slump[2] }),
        0.3,
      );
      continue;
    }
    if (shop.pay === "low" && shop.n > 2 && chance(0.5)) {
      const quitters = Math.max(1, Math.round(shop.n * (0.1 + Math.random() * 0.15)));
      shop.n -= quitters;
      result.notes.push(L("BUSINESSES_AND_QUIT_OVER_THE_LOW_PAY", { QUITTERS: quitters, STAFF: type.staff }));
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
      result.notes.push(L("BUSINESSES_AND_DIED_IN_AN_ACCIDENT", { DEAD: dead, VALUE: dead === 1 ? "miner" : "miners" }));
      closing.push(() => {
        crimeSnd("MineExplosion");
        notice(
          L("BUSINESSES_AND_MINE_DISASTER"),
          L("BUSINESSES_AND_AT_KILLED_THEIR_WIDOWS_ARE", { VALUE: type.kind === "mine" ? L("BUSINESSES_AND_A_FIREDAMP_EXPLOSION") : L("BUSINESSES_AND_A_CAVE_IN"), NAME: shop.name, DEAD: dead, VALUE_2: dead === 1 ? "miner" : "miners" }),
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
      L("BUSINESSES_AND_MY_BUSINESS_THIS_YEAR", { VALUE: rows.length > 1 ? "es" : "", VALUE_2: balance >= 0 ? "cleared" : "lost", USD: usd(Math.abs(balance)) }),
    );
    const slumpNow = slumpAt(year);
    queuePopup(() =>
      jCard({
        tag: L("BUSINESSES_AND_BUSINESS_IN", { YEAR: year }),
        iconSrc: "freelife/apple/1f4bc.png",
        title: L("BUSINESSES_AND_YEAR_END_BOOKS"),
        lead: slumpNow
          ? L("BUSINESSES_AND_HARD_TIMES_HURT_TRADE_EVERYWHERE", { CAP1: cap1(slumpNow[2]) })
          : L("BUSINESSES_AND_TRADE_WAS_STEADY_THIS_YEAR"),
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
    title: FL_I18N.L("BUSINESSES_AND_STRIKE"),
    lead: L("BUSINESSES_AND_YOUR_AT_HAVE_WALKED_OFF", { STAFF: type.staff, NAME: shop.name, VALUE: shop.pay === "low" ? L("BUSINESSES_AND_THEY_SAY_THEY_CANNOT_FEED") : FL_I18N.L("BUSINESSES_AND_AND_ARE_DEMANDING_HIGHER_WAGES") }),
    rows: [
      [L("BUSINESSES_AND_WORKERS_OUT"), shop.n],
      [L("BUSINESSES_AND_THEIR_PAY"), BIZ_PAY[shop.pay][0]],
    ],
    choices: [
      [
        L("BUSINESSES_AND_GIVE_THEM_A_RAISE"),
        () => {
          shop.pay = shop.pay === "low" ? "fair" : "good";
          outcome(L("BUSINESSES_AND_I_GAVE_MY_AT_A", { STAFF: type.staff, NAME: shop.name }), {
            Respect: 3,
          });
        },
      ],
      [
        L("BUSINESSES_AND_HIRE_STRIKEBREAKERS", { USD: usd(cost) }),
        () => {
          if (state.money < cost) {
            return notice(
              L("MY_JOB_NOT_ENOUGH_MONEY"),
              L("BUSINESSES_AND_STRIKEBREAKERS_COST", { USD: usd(cost) }),
              () => bizStrike(shop),
              true,
            );
          }
          state.money = cents(state.money - cost);
          if (chance(0.35)) {
            play("riot");
            shop.n = Math.round(shop.n * 0.7);
            return outcome(
              L("BUSINESSES_AND_I_BROUGHT_IN_STRIKEBREAKERS_AT", { NAME: shop.name }),
              {
                Respect: -7,
                Happiness: -5,
              },
            );
          }
          outcome(L("BUSINESSES_AND_I_BROUGHT_IN_STRIKEBREAKERS_AND", { NAME: shop.name }), {
            Respect: -3,
          });
          return;
        },
      ],
      [
        L("BUSINESSES_AND_LOCK_THEM_OUT"),
        () => {
          shop.lockout = true;
          outcome(L("BUSINESSES_AND_I_LOCKED_MY_STRIKING_OUT", { STAFF: type.staff, NAME: shop.name }), {
            Respect: -2,
          });
        },
      ],
      [
        L("BUSINESSES_AND_FIRE_THEM_ALL"),
        () => {
          shop.n = 0;
          outcome(L("BUSINESSES_AND_I_FIRED_EVERY_STRIKING_WORKER", { NAME: shop.name, STAFF: type.staff }), {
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
      ? L("BUSINESSES_AND_THE_GREAT_CHICAGO_FIRE_SWEPT")
      : pickR([
          L("BUSINESSES_AND_A_LAMP_TIPPED_OVER_IN"),
          L("BUSINESSES_AND_SPARKS_FROM_THE_BOILER_CAUGHT"),
          L("BUSINESSES_AND_A_CARELESS_WORKER_DROPPED_A"),
          L("BUSINESSES_AND_LIGHTNING_STRUCK_THE_ROOF_DURING"),
          L("BUSINESSES_AND_SOMEONE_SET_THE_PLACE_ALIGHT"),
        ]);
  play("fireCrackle");
  if (payout) {
    state.money = cents(state.money + payout);
  }
  state.stats.Happiness = clamp(state.stats.Happiness - 10);
  renderStats();
  say(
    L("BUSINESSES_AND_BURNED_TO_THE_GROUND", { SUBJECT: subject, NAME: shop.name, VALUE: payout ? L("BUSINESSES_AND_MY_INSURANCE_PAID", { USD: usd(payout) }) : L("BUSINESSES_AND_AND_I_HAD_NO_INSURANCE") }),
  );
  jCard({
    tag: shop.name,
    iconSrc: "freelife/apple/1f525.png",
    title: FL_I18N.L("BUSINESSES_AND_FIRE"),
    lead: L("BUSINESSES_AND_BURNED_TO_THE_GROUND_2", { SUBJECT: subject, NAME: shop.name, VALUE: payout ? L("BUSINESSES_AND_YOUR_INSURANCE_COMPANY_PAID_YOU", { USD: usd(payout) }) : L("BUSINESSES_AND_YOU_HAD_NO_INSURANCE_EVERYTHING") }),
    choices: [
      [
        L("BUSINESSES_AND_REBUILD_IT", { USD: usd(value) }),
        () => {
          if (state.money < value) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_REBUILDING_COSTS", { USD: usd(value) }), null, true);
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
          say(L("BUSINESSES_AND_I_REBUILT_FROM_THE_ASHES", { NAME: shop.name }));
          notice(
            FL_I18N.L("BUSINESSES_AND_REBUILT"),
            L("BUSINESSES_AND_RISES_FROM_THE_ASHES_YOU", { NAME: shop.name, STAFF: type.staff }),
            null,
            true,
          );
        },
      ],
      [L("MILEV_GREENBERETS_WALK_AWAY"), () => {}, "gray"],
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
        ? `<div class="sec">${FL_I18N.L("BUSINESSES_AND_BUSINESSES")}</div>` +
          shops
            .map(
              (shop, index) =>
                `<div class="row" data-bizrow="${index}"><img src="${bizIco(shop)}" alt=""><div class="t"><b>${shop.name}</b><span>${FL_I18N.L("MINING_AND_WORTH_ABOUT_2", { USD: usd(bizValue(shop)), VALUE: shop.last ? FL_I18N.L("BUSINESSES_AND_LAST_YEAR", { VALUE: shop.last.net >= 0 ? "cleared" : "lost", USD: usd(Math.abs(shop.last.net)) }) : "" })}</span></div>${CHEV}</div>`,
            )
            .join("")
        : "") +
      (patents.length
        ? `<div class="sec">${FL_I18N.L("BUSINESSES_AND_PATENTS")}</div><div class="row" data-patrow="1"><img src="freelife/apple/1f4dc.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_PATENT", { LENGTH: patents.length, VALUE: patents.length > 1 ? "s" : "" })}</b><span>${patents.map((patent) => INVENTIONS.find((entry) => entry.id === patent.id).name).join(", ")}</span></div>${CHEV}</div>`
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
  ["steamboat", FL_I18N.L("BUSINESSES_AND_STEAMBOAT"), "biz/shipping.png", 1807, 8000, 40],
  ["matches", L("BUSINESSES_AND_FRICTION_MATCH"), "freelife/apple/1f525.png", 1826, 2000, 3, 0.08],
  ["locomotive", L("BUSINESSES_AND_STEAM_LOCOMOTIVE"), "biz/train.png", 1829, 12000, 60, 0.06],
  ["mower", L("JOBS_LAWN_MOWER"), "biz/gears.png", 1830, 1500, 10],
  ["reaper", L("BUSINESSES_AND_MECHANICAL_REAPER"), "jobev/wheat.png", 1831, 6000, 15],
  ["revolver", L("BUSINESSES_AND_REVOLVING_PISTOL"), "biz/gunsmith.png", 1836, 5000, 20],
  ["plow", L("BUSINESSES_AND_STEEL_PLOW"), "biz/plow.png", 1837, 3000, 8],
  ["telegraph", L("BUSINESSES_AND_ELECTRIC_TELEGRAPH"), "freelife/apple/1f50c.png", 1837, 8000, 25],
  ["rubber", L("BUSINESSES_AND_VULCANIZED_RUBBER"), "biz/boot.png", 1844, 5000, 10],
  ["sewing", L("MILEV_RESCUESWIMMERS_SEWING_MACHINE"), "biz/sewing.png", 1846, 10000, 25],
  ["elevator", L("BUSINESSES_AND_SAFETY_ELEVATOR"), "biz/gears.png", 1852, 4000, 30],
  ["kerosene", L("BUSINESSES_AND_KEROSENE_LAMP"), "biz/lamp.png", 1853, 3000, 6],
  ["watch", L("BUSINESSES_AND_MACHINE_MADE_WATCH"), "biz/watch.png", 1854, 3000, 18],
  ["dynamite", FL_I18N.L("BUSINESSES_AND_DYNAMITE"), "mining/dynamite.png", 1867, 9000, 20, 0.15],
  ["typewriter", FL_I18N.L("BUSINESSES_AND_TYPEWRITER"), "freelife/apple/1f4cb.png", 1868, 4000, 22],
  ["barbed", L("BUSINESSES_AND_BARBED_WIRE"), "biz/ranch.png", 1874, 6000, 5],
  ["telephone", FL_I18N.L("BUSINESSES_AND_TELEPHONE"), "freelife/apple/260e-fe0f.png", 1876, 20000, 25],
  ["phonograph", FL_I18N.L("BUSINESSES_AND_PHONOGRAPH"), "biz/phonograph.png", 1877, 6000, 20],
  ["refrig", L("BUSINESSES_AND_REFRIGERATED_RAILCAR"), "biz/train.png", 1878, 5000, 40],
  ["bulb", L("BUSINESSES_AND_ELECTRIC_LIGHT_BULB"), "freelife/apple/1f4a1.png", 1879, 15000, 30, 0.06],
  ["cashreg", L("BUSINESSES_AND_CASH_REGISTER"), "biz/store.png", 1879, 5000, 20],
  ["pen", L("BUSINESSES_AND_FOUNTAIN_PEN"), "freelife/apple/1f58b-fe0f.png", 1884, 3000, 6],
  ["bicycle", L("BUSINESSES_AND_SAFETY_BICYCLE"), "freelife/apple/1f6b2.png", 1885, 6000, 18],
  ["dishwasher", FL_I18N.L("JOBS_DISHWASHER"), "freelife/apple/1f37d-fe0f.png", 1886, 3000, 20],
  ["camera", L("BUSINESSES_AND_ROLL_FILM_CAMERA"), "biz/camera.png", 1888, 8000, 15],
  ["tire", L("BUSINESSES_AND_PNEUMATIC_TIRE"), "freelife/apple/1f6de.png", 1888, 7000, 12],
  ["motor", L("BUSINESSES_AND_ELECTRIC_MOTOR"), "biz/gears.png", 1888, 12000, 30, 0.06],
  ["movie", L("BUSINESSES_AND_MOTION_PICTURE_CAMERA"), "freelife/apple/1f3a5.png", 1891, 9000, 35],
  ["zipper", FL_I18N.L("BUSINESSES_AND_ZIPPER"), "biz/tailor.png", 1893, 4000, 8],
  ["wireless", L("BUSINESSES_AND_WIRELESS_TELEGRAPH"), "freelife/apple/1f50c.png", 1896, 15000, 40, 0.06],
  ["aircon", L("BUSINESSES_AND_AIR_CONDITIONER"), "freelife/apple/2744-fe0f.png", 1902, 8000, 35],
  ["airplane", L("BUSINESSES_AND_FLYING_MACHINE"), "freelife/apple/2708-fe0f.png", 1903, 15000, 60, 0.15],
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
    ? L("BUSINESSES_AND_WORLD_FAMOUS_INVENTOR")
    : fame >= 50
      ? L("BUSINESSES_AND_FAMOUS_INVENTOR")
      : fame >= 25
        ? L("BUSINESSES_AND_KNOWN_INVENTOR")
        : fame > 0
          ? L("BUSINESSES_AND_LOCAL_TINKERER")
          : L("BUSINESSES_AND_UNKNOWN_TINKERER");
const patentFee = (year) =>
  eraCash(state.country === "us" ? (year >= 1861 ? 35 : 30) : year >= 1852 ? 122 : 487);
function openInventing() {
  const invent = invSt();
  const year = bizYear();
  const ideas = invIdeas();
  const cost = eraCash(lvlAt(year) * 40);
  sTitle.textContent = FL_I18N.L("BUSINESSES_AND_INVENTING");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  if (!invent.shop) {
    sList.innerHTML = `<div class="row" data-i="shop"><img src="freelife/apple/1f9ea.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_SET_UP_A_WORKSHOP")}</b><span>${FL_I18N.L("BUSINESSES_AND_FOR_A_BENCH_TOOLS_WIRE", { USD: usd(cost) })}</span></div>${DOTS}</div><div class="row dis"><img src="freelife/apple/1f4dc.png" alt=""><div class="t"><b>${FL_I18N.L("DRIFT_HOW_IT_WORKS")}</b><span>${FL_I18N.L("BUSINESSES_AND_TINKER_ON_IDEAS_WHOSE_TIME")}</span></div></div>`;
    sList.querySelector("[data-i]").onclick = () => {
      play("choice");
      if (state.money < cost) {
        return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_A_WORKSHOP_COSTS", { USD: usd(cost) }), null, true);
      }
      state.money = cents(state.money - cost);
      invent.shop = true;
      renderStats();
      play("anvilHammer");
      say(L("BUSINESSES_AND_I_SET_UP_AN_INVENTOR"));
      openInventing();
    };
    return screen.classList.add("open");
  }
  const sessions = invTries();
  sList.innerHTML = `<div class="row"><img src="freelife/apple/1f9ea.png" alt=""><div class="t"><b>${fameWord(invent.fame)}</b><div class="rel">${FL_I18N.L("SETUP_AND_FAME")} <i><u style="width:${Math.max(invent.fame, 2)}%;background:#c9a227"></u></i></div></div></div><div class="sec">${FL_I18N.L("BUSINESSES_AND_IDEAS_IN", { YEAR: year, L: sessions > 0 ? L("BUSINESSES_AND_WORKSHOP_SESSION_LEFT_THIS_YEAR", { SESSIONS: sessions, VALUE: sessions > 1 ? "s" : "" }) : L("BUSINESSES_AND_NO_TIME_LEFT_THIS_YEAR") })}</div>${ideas.length
      ? ideas
          .map((idea) => {
            const progress = invent.work[idea.id] || 0;
            return `<div class="row" data-idea="${idea.id}"><img src="${idea.ico}" alt=""><div class="t"><b>${idea.name}</b>${progress ? `<div class="rel">${FL_I18N.L("BUSINESSES_AND_PROGRESS")} <i><u style="width:${progress}%;background:#2fa03b"></u></i></div>` : `<span>${year < idea.y ? L("BUSINESSES_AND_AHEAD_OF_ITS_TIME_HARD") : L("BUSINESSES_AND_RIVAL_INVENTORS_ARE_RACING_YOU")}</span>`}</div>${DOTS}</div>`;
          })
          .join("")
      : `<div class="row dis"><img src="freelife/apple/1f4a1.png" alt=""><div class="t"><b>${FL_I18N.L("BUSINESSES_AND_NO_NEW_IDEAS_RIGHT_NOW")}</b><span>${FL_I18N.L("BUSINESSES_AND_KEEP_READING_THE_PAPERS_NEW")}</span></div></div>`}${invent.patents.length
      ? `<div class="sec">${FL_I18N.L("BUSINESSES_AND_YOUR_PATENTS")}</div>` +
        invent.patents
          .map((patent, index) => {
            const invention = INVENTIONS.find((item) => item.id === patent.id);
            return `<div class="row" data-pat="${index}"><img src="${invention.ico}" alt=""><div class="t"><b>${invention.name}</b><span>${FL_I18N.L("BUSINESSES_AND_PATENTED_EXPIRES_EARNED", { Y: patent.y, EXP: patent.exp, USD: usd(patent.earned || 0) })}</span></div>${DOTS}</div>`;
          })
          .join("")
      : ""}`;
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
    tag: FL_I18N.L("BUSINESSES_AND_WORKSHOP"),
    iconSrc: idea.ico,
    title: idea.name,
    close: true,
    lead:
      year < idea.y
        ? L("BUSINESSES_AND_NOBODY_HAS_BUILT_A_WORKING", { TO_LOWER_CASE: idea.name.toLowerCase() })
        : L("BUSINESSES_AND_OTHER_INVENTORS_ARE_WORKING_ON", { TO_LOWER_CASE: idea.name.toLowerCase() }),
    rows: [
      [FL_I18N.L("BUSINESSES_AND_MATERIALS"), FL_I18N.L("BUSINESSES_AND_A_SESSION", { USD: usd(cost) })],
      [L("BUSINESSES_AND_SESSIONS_LEFT"), L("BUSINESSES_AND_THIS_YEAR", { MAX: Math.max(0, invTries()) })],
    ],
    choices: [
      [L("BUSINESSES_AND_TINKER_WITH_IT"), () => invWork(idea)],
      ...(work.work[idea.id]
        ? [
            [
              L("BUSINESSES_AND_GIVE_UP_ON_IT"),
              () => {
                delete work.work[idea.id];
                say(L("BUSINESSES_AND_I_GAVE_UP_ON_MY", { TO_LOWER_CASE: idea.name.toLowerCase() }));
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
      L("BUSINESSES_AND_WORN_OUT"),
      L("BUSINESSES_AND_YOU_HAVE_SPENT_ALL_YOUR"),
      null,
      true,
    );
  }
  if (state.money < cost) {
    return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_THE_MATERIALS_COST", { USD: usd(cost) }), null, true);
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
    return eraResult(L("BUSINESSES_AND_WORKSHOP_ACCIDENT"), idea.ico, [
      1,
      idea.id === "dynamite"
        ? L("BUSINESSES_AND_THE_NITROGLYCERIN_WENT_OFF_IN")
        : idea.id === "airplane"
          ? L("BUSINESSES_AND_MY_FLYING_MACHINE_CRASHED_ON")
          : L("BUSINESSES_AND_A_FIRE_BROKE_OUT_IN"),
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
    L("BUSINESSES_AND_I_WORKED_LATE_INTO_THE", { TO_LOWER_CASE: idea.name.toLowerCase() }),
    L("BUSINESSES_AND_MY_FAILED_AGAIN_BUT_I", { TO_LOWER_CASE: idea.name.toLowerCase() }),
    L("BUSINESSES_AND_I_REDREW_THE_PLANS_FOR", { TO_LOWER_CASE: idea.name.toLowerCase() }),
    L("BUSINESSES_AND_I_BUILT_A_NEW_MODEL", { TO_LOWER_CASE: idea.name.toLowerCase() }),
  ]);
  say(line);
  notice(FL_I18N.L("BUSINESSES_AND_WORKSHOP"), line, openInventing, true);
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
      L("BUSINESSES_AND_FAMOUS_INVENTOR_2"),
      L("BUSINESSES_AND_NEWSPAPERS_EVERYWHERE_ARE_WRITING_ABOUT", { FIRST: state.first, SURNAME: SURNAME, TO_LOWER_CASE: idea.name.toLowerCase() }),
      openInventing,
      true,
    );
  jCard({
    tag: FL_I18N.L("BUSINESSES_AND_EUREKA"),
    iconSrc: idea.ico,
    title: idea.name,
    lead: L("BUSINESSES_AND_IT_WORKS_YOUR_IS_FINISHED", { TO_LOWER_CASE: idea.name.toLowerCase(), VALUE: early ? L("BUSINESSES_AND_YEARS_BEFORE_ANYONE_ELSE_THOUGHT") : "" }),
    rows: [
      [L("BUSINESSES_AND_PATENT_FEE"), usd(fee)],
      [L("BUSINESSES_AND_A_MANUFACTURER_OFFERS"), usd(bonus)],
    ],
    choices: [
      [
        L("BUSINESSES_AND_PATENT_IT", { USD: usd(fee) }),
        () => {
          if (state.money < fee) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_THE_PATENT_FEE_IS", { USD: usd(fee) }), () => eureka(idea), true);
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
          say(L("BUSINESSES_AND_I_WAS_GRANTED_A_PATENT", { TO_LOWER_CASE: idea.name.toLowerCase() }));
          notice(
            L("BUSINESSES_AND_PATENT_GRANTED"),
            L("BUSINESSES_AND_THE_PATENT_OFFICE_GRANTED_YOU", { TO_LOWER_CASE: idea.name.toLowerCase(), EXPIRES: expires }),
            bigFame ? after : openInventing,
            true,
          );
        },
      ],
      [
        L("BUSINESSES_AND_SELL_THE_IDEA", { USD: usd(bonus) }),
        () => {
          invent.done.push(idea.id);
          delete invent.work[idea.id];
          state.money = cents(state.money + bonus);
          const smallFame = invFame(8);
          renderStats();
          play("coins");
          say(L("BUSINESSES_AND_I_SOLD_MY_TO_A", { TO_LOWER_CASE: idea.name.toLowerCase(), USD: usd(bonus) }));
          notice(
            L("BUSINESSES_AND_IDEA_SOLD"),
            L("BUSINESSES_AND_A_MANUFACTURER_PAID_YOU_FOR", { USD: usd(bonus), TO_LOWER_CASE: idea.name.toLowerCase() }),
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
    tag: FL_I18N.L("BUSINESSES_AND_PATENT_2"),
    iconSrc: "freelife/apple/1f4dc.png",
    title: invention.name,
    close: true,
    lead: L("BUSINESSES_AND_YOUR_PATENT_ON_THE_PAYS", { TO_LOWER_CASE: invention.name.toLowerCase(), EXP: patent.exp }),
    rows: [
      [FL_I18N.L("BUSINESSES_AND_PATENTED"), patent.y],
      [FL_I18N.L("BUSINESSES_AND_EXPIRES"), patent.exp],
      [L("BUSINESSES_AND_EARNED_SO_FAR"), usd(patent.earned || 0)],
    ],
    choices: [
      ...(hasShop
        ? []
        : [
            [
              L("BUSINESSES_AND_BUILD_A_FACTORY", { USD: usd(cost) }),
              () => {
                if (state.age < 18) {
                  return notice(L("JOBS_AND_TOO_YOUNG_2"), L("BUSINESSES_AND_YOU_MUST_BE_18_TO"), null, true);
                }
                if ((state.biz ||= []).length >= 6) {
                  return notice(
                    L("BUSINESSES_AND_TOO_MANY_BUSINESSES"),
                    L("BUSINESSES_AND_YOU_CAN_ONLY_RUN_SIX"),
                    null,
                    true,
                  );
                }
                if (state.money < cost) {
                  return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BUSINESSES_AND_A_FACTORY_COSTS", { USD: usd(cost) }), null, true);
                }
                state.money = cents(state.money - cost);
                const shop = {
                  type: "inv",
                  inv: invention.id,
                  ico: invention.ico,
                  name: FL_I18N.L("BUSINESSES_AND_COMPANY", { SURNAME: SURNAME, NAME: invention.name }),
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
                  L("BUSINESSES_AND_I_BUILT_A_FACTORY_TO", { TO_LOWER_CASE: invention.name.toLowerCase(), NAME: shop.name }),
                );
                bizBack = openInventing;
                notice(
                  L("BUSINESSES_AND_FACTORY_BUILT"),
                  L("BUSINESSES_AND_IS_READY_HIRE_FACTORY_HANDS", { NAME: shop.name, TO_LOWER_CASE: invention.name.toLowerCase() }),
                  () => openBizDetail(shop),
                  true,
                );
              },
            ],
          ]),
      [
        L("BUSINESSES_AND_SELL_THE_PATENT", { USD: usd(value) }),
        () => {
          invent.patents.splice(invent.patents.indexOf(patent), 1);
          state.money = cents(state.money + value);
          renderStats();
          play("coins");
          say(L("BUSINESSES_AND_I_SOLD_MY_PATENT_ON", { TO_LOWER_CASE: invention.name.toLowerCase(), USD: usd(value) }));
          notice(L("BUSINESSES_AND_PATENT_SOLD"), L("BUSINESSES_AND_YOU_SOLD_THE_PATENT_FOR", { USD: usd(value) }), openInventing, true);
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
      say(L("BUSINESSES_AND_MY_PATENT_ON_THE_EXPIRED", { TO_LOWER_CASE: invention.name.toLowerCase() }));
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
    say(L("BUSINESSES_AND_MY_PATENTS_EARNED_IN_ROYALTIES", { USD: usd(total) }));
  }
}
function suitCard(patent, invention) {
  const year = bizYear();
  const fee = eraCash(lvlAt(year) * 250);
  const royalty = eraCash(invention.roy * revIdx(year));
  jCard({
    tag: L("BUSINESSES_AND_PATENT_INFRINGEMENT"),
    iconSrc: "freelife/apple/1f4dc.png",
    title: L("BUSINESSES_AND_STOLEN_INVENTION"),
    lead: L("BUSINESSES_AND_IS_SELLING_COPIES_OF_YOUR", { PICK_R: pickR([L("BUSINESSES_AND_A_RIVAL_MANUFACTURER"), L("BUSINESSES_AND_A_BIG_COMPANY_BACK_EAST"), L("BUSINESSES_AND_A_FORMER_PARTNER_OF_YOURS"), L("BUSINESSES_AND_A_CRAFTY_INVENTOR")]), TO_LOWER_CASE: invention.name.toLowerCase() }),
    choices: [
      [
        L("BUSINESSES_AND_SUE_THEM", { USD: usd(fee) }),
        () => {
          if (state.money < fee) {
            return notice(
              L("MY_JOB_NOT_ENOUGH_MONEY"),
              L("BUSINESSES_AND_THE_LAWYERS_WANT", { USD: usd(fee) }),
              () => suitCard(patent, invention),
              true,
            );
          }
          state.money = cents(state.money - fee);
          crimeSnd(FL_I18N.L("BUSINESSES_AND_STAMP"));
          if (chance(0.55 + (state.stats.Smarts || 50) / 400)) {
            state.money = cents(state.money + royalty);
            return eraResult(FL_I18N.L("BUSINESSES_AND_COURT"), "freelife/apple/1f4dc.png", [
              1,
              L("BUSINESSES_AND_I_WON_MY_PATENT_LAWSUIT", { TO_LOWER_CASE: invention.name.toLowerCase(), USD: usd(royalty) }),
              {
                Happiness: 6,
                Respect: 3,
              },
            ]);
          }
          eraResult(FL_I18N.L("BUSINESSES_AND_COURT"), "freelife/apple/1f4dc.png", [
            1,
            L("BUSINESSES_AND_I_LOST_MY_PATENT_LAWSUIT", { TO_LOWER_CASE: invention.name.toLowerCase() }),
            {
              Happiness: -6,
            },
          ]);
          return;
        },
      ],
      [
        L("MILEV_GENERAL_LET_IT_GO"),
        () => {
          patent.cut = (patent.cut || 1) * 0.75;
          eraResult(FL_I18N.L("BUSINESSES_AND_PATENT_2"), "freelife/apple/1f4dc.png", [
            1,
            L("BUSINESSES_AND_I_LET_THE_COPYCATS_SELL", { TO_LOWER_CASE: invention.name.toLowerCase() }),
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
    ["pine", L("BUSINESSES_AND_WHITE_PINE"), "pine", "log-brown", 4, 0.6, [12, 30], 48],
    ["spruce", FL_I18N.L("BUSINESSES_AND_SPRUCE"), "spruce", "log-brown", 4, 0.55, [10, 24], 40],
    ["oak", L("BUSINESSES_AND_WHITE_OAK"), "oak", "log-dark", 8, 1, [16, 36], 32],
    ["maple", L("BUSINESSES_AND_SUGAR_MAPLE"), "maple", "log-brown", 7, 0.9, [12, 28], 32],
    ["birch", FL_I18N.L("BUSINESSES_AND_BIRCH"), "birch", "log-birch", 5, 0.75, [8, 18], 24],
    ["hickory", FL_I18N.L("BUSINESSES_AND_HICKORY"), "hickory", "log-dark", 9, 1.15, [12, 26], 32],
    ["cherry", L("BUSINESSES_AND_BLACK_CHERRY"), "cherry", "log-red", 15, 0.85, [10, 22], 24],
    ["walnut", L("BUSINESSES_AND_BLACK_WALNUT"), "walnut", "log-dark", 35, 0.9, [14, 32], 32],
    ["redwood", FL_I18N.L("AVATAR_AND_REDWOOD"), "redwood", "log-red", 6, 0.5, [30, 80], 80],
    ["willow", FL_I18N.L("BUSINESSES_AND_WILLOW"), "willow", "log-brown", 2, 0.5, [12, 30], 16],
    ["aspen", FL_I18N.L("BUSINESSES_AND_ASPEN"), "aspen", "log-birch", 3, 0.5, [8, 16], 24],
    ["dead", L("BUSINESSES_AND_DEAD_TREE"), "dead", "firewood", 0, 0.4, [10, 24], 16],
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
      name: state.country === "us" ? L("BUSINESSES_AND_HOME_WOODLOT") : L("BUSINESSES_AND_VILLAGE_COPSE"),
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
      name: L("BUSINESSES_AND_HARDWOOD_FOREST"),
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
      name: L("BUSINESSES_AND_RIVER_BOTTOMS"),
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
      name: state.country === "us" ? L("BUSINESSES_AND_NORTHERN_PINERY") : L("BUSINESSES_AND_HIGHLAND_PINEWOOD"),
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
            name: L("BUSINESSES_AND_REDWOOD_COAST_CALIFORNIA"),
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
    name: L("BUSINESSES_AND_FELLING_AXE"),
    ico: "timber/axe-felling.png",
    price: 1.25,
    power: 1,
    axe: true,
    desc: L("BUSINESSES_AND_A_PLAIN_SINGLE_BIT_AXE"),
  },
  {
    id: "axe2",
    name: L("BUSINESSES_AND_KELLY_AXE"),
    ico: "timber/axe-kelly.png",
    price: 1.75,
    power: 1.25,
    axe: true,
    desc: L("BUSINESSES_AND_A_SHARPER_BETTER_BALANCED_AXE"),
  },
  {
    id: "axe3",
    name: L("BUSINESSES_AND_DOUBLE_BIT_AXE"),
    ico: "timber/axe-double.png",
    price: 3,
    power: 1.6,
    axe: true,
    desc: L("BUSINESSES_AND_TWO_EDGES_TWICE_AS_LONG"),
  },
  {
    id: "broad",
    name: L("BUSINESSES_AND_BROAD_AXE"),
    ico: "timber/axe-broad.png",
    price: 2.5,
    desc: L("BUSINESSES_AND_HEW_LOGS_INTO_SQUARE_TIMBER"),
  },
  {
    id: "bucksaw",
    name: FL_I18N.L("BUSINESSES_AND_BUCKSAW"),
    ico: "timber/bucksaw.png",
    price: 1,
    desc: L("BUSINESSES_AND_CUT_FALLEN_TREES_INTO_FIREWOOD"),
  },
  {
    id: "maul",
    name: L("BUSINESSES_AND_SPLITTING_MAUL"),
    ico: "timber/maul.png",
    price: 1.5,
    desc: L("BUSINESSES_AND_SPLIT_FIREWOOD_FASTER_SO_EACH"),
  },
  {
    id: "saw",
    name: L("BUSINESSES_AND_CROSSCUT_SAW"),
    ico: "timber/crosssaw.png",
    price: 5,
    desc: L("BUSINESSES_AND_SAW_THROUGH_BIG_TRUNKS_FAR"),
  },
  {
    id: "rope",
    name: L("BUSINESSES_AND_FELLING_ROPE"),
    ico: "timber/rope.png",
    price: 0.75,
    desc: L("BUSINESSES_AND_PULL_TREES_DOWN_WHERE_YOU"),
  },
  {
    id: "cart",
    name: L("BUSINESSES_AND_LOG_CART"),
    ico: "timber/cart.png",
    price: 15,
    desc: L("BUSINESSES_AND_HAUL_FAR_MORE_TIMBER_HOME"),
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
      [L("BUSINESSES_AND_FIREWOOD_DEALER"), 1],
      [L("ERA_ACTIVITIES_VILLAGE_MARKET"), 0.7],
    ];
  }
  const tree = TREES[load.sp];
  const buyers = [[FL_I18N.L("MINING_AND_SAWMILL"), 1]];
  if (/walnut|cherry|maple|oak|birch|hickory/.test(tree.id)) {
    buyers.push([L("BUSINESSES_AND_FURNITURE_MAKER"), tree.id === "walnut" || tree.id === "cherry" ? 1.45 : 1.25]);
  }
  if (/oak|pine|spruce|redwood/.test(tree.id) && load.dia >= 22) {
    buyers.push([FL_I18N.L("BUSINESSES_AND_SHIPYARD"), 1.6]);
  }
  if (tree.id === "hickory") {
    buyers.push([L("BUSINESSES_AND_WAGON_MAKER"), 1.4]);
  }
  buyers.push([L("BUSINESSES_AND_FIREWOOD_DEALER"), -1]);
  return buyers;
};
const buyerPay = (load, rate) => (rate < 0 ? woodCash(((load.bf * 2.5) / 500) * 0.8) : logValue(load, rate));
