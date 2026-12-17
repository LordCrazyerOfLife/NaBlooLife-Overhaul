// Time machine, royalty (titles, fame, scandals, books, talk shows, revolts), properties,
// amenities, selling houses, renovations and ghosts.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. TIME MACHINE (line 25)
//  2. ROYAL TITLES AND FAMILY (line 124)
//  3. CROWNING AND REIGN STATS (line 658)
//  4. ROYAL NEWS, PRAISE AND RESPECT (line 881)
//  5. ROYALTY MENU AND ROYAL DECREES (line 1100)
//  6. ROYAL OUTRAGE (line 1427)
//  7. ROYAL BOOKS, MAGAZINES AND TALK SHOWS (line 1531)
//  8. REVOLTS, EXECUTIONS AND HONORIFICS (line 1736)
//  9. PROPERTIES (line 2039)
//  10. AMENITIES AND DEMOLISHING (line 2094)
//  11. SELLING HOUSES (line 2369)
//  12. RENOVATIONS AND HOME PARTIES (line 2554)
//  13. GHOSTS (line 2681)

// =================================================================================================
// 1. TIME MACHINE
// =================================================================================================
function openTimeMachine(fromStart) {
  const options = tmOptions();
  if (!options.length && !fromStart && !state.dead && window.blLoadSnaps) {
    return window.blLoadSnaps().then(() => {
      if (tmOptions().length) {
        openTimeMachine(true);
      }
    });
  }
  if (!options.length || state.dead || overlayOpen()) {
    return;
  }
  play("choice");
  let chosen = options[0];
  const panel = document.createElement("div");
  panel.className = "tm-wrap";
  panel.id = "tmWrap";
  panel.innerHTML = `
      <div class="tm-x" id="tmX"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="tm-panel">
        <h3><img src="ui/tm-tornado.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_TIME_MACHINE")}</span></h3>
        <p>${FL_I18N.L("ROYALTY_AND_TRAVEL_BACK_IN_TIME_TODAY")}</p>
        ${options.map((age) => `<div class="tm-row" data-n="${age}"><i class="tm-box"></i><span><b>${FL_I18N.L("ROYALTY_AND_YEAR_AGO", { AGE: age, VALUE: age > 1 ? "s" : "" })}</b> (Age ${state.age - age})</span></div>`).join("")}
      </div>
      <button class="tm-go" id="tmGo"><img src="ui/tm-infinity.png" alt=""><span>${FL_I18N.L("ROYALTY_AND_DO_IT")}</span></button>`;
  document.querySelector(".phone").append(panel);
  const refresh = () =>
    panel.querySelectorAll(".tm-row").forEach((row) => row.classList.toggle("on", +row.dataset.n === chosen));
  panel.querySelectorAll(".tm-row").forEach(
    (row) =>
      (row.onclick = () => {
        chosen = +row.dataset.n;
        play("choice");
        refresh();
      }),
  );
  refresh();
  document.getElementById("tmX").onclick = () => {
    play("dismiss");
    panel.remove();
  };
  document.getElementById("tmGo").onclick = () => {
    panel.remove();
    timeTravel(state.age - chosen);
  };
}
function timeTravel(index) {
  const snap = tmSnaps[index];
  if (!snap) {
    return;
  }
  SND.thunder.currentTime = 0;
  SND.thunder.play().catch(() => {});
  const card = document.createElement("div");
  card.className = "tm-strike";
  card.innerHTML =
    '<img class="b1" src="ui/tm-lightning1.png" alt=""><img class="b2" src="ui/tm-lightning2.png" alt="">';
  const phone = document.querySelector(".phone");
  phone.append(card);
  phone.classList.remove("tm-shake");
  phone.offsetWidth;
  phone.classList.add("tm-shake");
  setTimeout(() => phone.classList.remove("tm-shake"), 1550);
  const fact = any([
    L("ROYALTY_AND_I_FELL_THROUGH_A_WORMHOLE"),
    L("ROYALTY_AND_I_FOUND_A_TIME_MACHINE"),
    L("ROYALTY_AND_I_WAS_STRUCK_BY_LIGHTNING"),
    L("ROYALTY_AND_I_STUMBLED_THROUGH_A_GLOWING"),
  ]);
  setTimeout(() => {
    const saved = {
      mod: state.mod,
      acc: state.acc,
    };
    for (const key of Object.keys(state)) {
      delete state[key];
    }
    Object.assign(state, structuredClone(snap.state), saved);
    window.FL_RESTORING = true;
    setTimeout(() => (window.FL_RESTORING = false), 800);
    log.innerHTML = snap.log;
    deathQueue.length = 0;
    popupQueue.length = 0;
    evWrap.classList.remove("open");
    document.querySelectorAll(".notice-wrap").forEach((node) => node.remove());
    for (const slotNo in tmSnaps) {
      if (+slotNo > index) {
        delete tmSnaps[slotNo];
      }
    }
    log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${fact}</p>`);
    screen.classList.remove("open");
    jailUI();
    log.scrollTop = log.scrollHeight;
    tmBtn.classList.toggle("off", !tmOptions().length);
    if (typeof saveLife == "function") {
      saveLife();
    }
    window.blSaveSnaps?.();
  }, 900);
  setTimeout(() => card.classList.add("out"), 1700);
  setTimeout(() => card.remove(), 2200);
}
// =================================================================================================
// 2. ROYAL TITLES AND FAMILY
// =================================================================================================
function royalFanfare() {
  new Audio(SND.royal.src).play().catch(() =>
    document.addEventListener("pointerdown", () => new Audio(SND.royal.src).play().catch(() => {}), {
      once: true,
    }),
  );
}
tmBtn.id = "tmBtn";
ageBtnEl.addEventListener("click", () => setTimeout(snapLife, 0));
document.addEventListener(
  "click",
  (event) => {
    if (event.target.closest && event.target.closest("#ageBtn") && !state.dead) {
      snapLife();
    }
  },
  true,
);
tmBtn.addEventListener("click", openTimeMachine);
SND.royal = new Audio("sounds/a16_sndRoyalTrumpet.wav");
const ROY_PLACES = [
  FL_I18N.L("ROYALTY_AND_CROCKER"),
  FL_I18N.L("ACCOUNT_MARKET_HAMILTON"),
  FL_I18N.L("ROYALTY_AND_ASHFORD"),
  FL_I18N.L("ROYALTY_AND_BEXLEY"),
  FL_I18N.L("ROYALTY_AND_WEXFORD"),
  FL_I18N.L("ROYALTY_AND_KINGSBURY"),
  FL_I18N.L("ROYALTY_AND_RAVENSCROFT"),
  FL_I18N.L("ROYALTY_AND_THORNBURY"),
  FL_I18N.L("ROYALTY_AND_ALDRIDGE"),
  FL_I18N.L("ROYALTY_AND_BELMONT"),
  FL_I18N.L("CRIME_AND_COLDWATER"),
  FL_I18N.L("ROYALTY_AND_DUNMORE"),
  FL_I18N.L("ROYALTY_AND_EASTON"),
  FL_I18N.L("ROYALTY_AND_FAIRHAVEN"),
  FL_I18N.L("ROYALTY_AND_GLENMORE"),
  FL_I18N.L("ROYALTY_AND_HARROWGATE"),
  FL_I18N.L("ROYALTY_AND_IVYBRIDGE"),
  FL_I18N.L("ROYALTY_AND_LOCKWOOD"),
  FL_I18N.L("ROYALTY_AND_MARLOW"),
  FL_I18N.L("ROYALTY_AND_NORTHCLIFFE"),
  FL_I18N.L("ROYALTY_AND_OAKHURST"),
  FL_I18N.L("ROYALTY_AND_PEMBROKE"),
  FL_I18N.L("ROYALTY_AND_QUEENSBURY"),
  FL_I18N.L("ROYALTY_AND_REDCLIFFE"),
  FL_I18N.L("ROYALTY_AND_SOMERTON"),
  FL_I18N.L("ROYALTY_AND_TEWKESBURY"),
  FL_I18N.L("ROYALTY_AND_UMBERLEIGH"),
  FL_I18N.L("ROYALTY_AND_WESTMOOR"),
  FL_I18N.L("ROYALTY_AND_YARMOUTH"),
  FL_I18N.L("ROYALTY_AND_ELLESMERE"),
  FL_I18N.L("ROYALTY_AND_BRACKLEY"),
  FL_I18N.L("ROYALTY_AND_STANMORE"),
];
const ROY_HONORIFICS = [
  L("ROYALTY_AND_YOUR_EXCELLENCY"),
  L("ROYALTY_AND_YOUR_GRACE"),
  L("CRIME_AND_YOUR_HIGHNESS"),
  L("ROYALTY_AND_YOUR_MAJESTY"),
  L("ROYALTY_AND_YOUR_ROYAL_HIGHNESS"),
];
const theLand = () => {
  const country = COUNTRIES[state.country][0];
  if (/^(United|Netherlands)/.test(country)) {
    return `the ${country}`;
  } else {
    return country;
  }
};
const royTitle = (rank, place, gender) =>
  `${royWord(rank, place)} of ${rank === "monarch" ? (state.country === "gb" ? FL_I18N.L("MENUS_AND_ENGLAND") : theLand()) : gender}`;
function relName(person, suffix) {
  if (person.royal && !person.dead) {
    return `${royWord(person.royal.rank, person.gender || person.g)} ${person.first}`;
  } else {
    return `${person.first} ${suffix}`;
  }
}
function ennoble(person, rank, place, age) {
  const gender = person.gender || person.g;
  person.royal = {
    rank: rank,
    title: royTitle(rank, gender, place),
  };
  person.look.crown = royCrown(rank, gender);
  if (age >= 18) {
    const profile = profileOf(person, age);
    profile.money = Math.max(profile.money, ROY_RANKS[rank].pay * rint(3, 8));
    profile.job = FL_I18N.L("TIMBER_METALS_ROYALTY");
  }
}
const sibRank = () => {
  const rank = ROY_ORDER[Math.max(0, ROY_ORDER.indexOf(state.royal.rank) - rint(0, 2))];
  if (rank === "monarch") {
    return "prince";
  } else {
    return rank;
  }
};
if (PICK && PICK.royal && ROY_RANKS[PICK.royal] && ROYAL_LANDS.includes(state.country)) {
  const royal = PICK.royal;
  const rankInfo = ROY_RANKS[royal];
  const place = pickR(ROY_PLACES);
  const gender2 = PG();
  const estate = `${pickR(ROY_PLACES.filter((other) => other !== place))} ${royal === "prince" || royal === "duke" ? FL_I18N.L("HOUSES_PALACE") : pickR([FL_I18N.L("RELATIONSHIPS_AND_CASTLE"), FL_I18N.L("ROYALTY_AND_MANOR"), FL_I18N.L("ROYALTY_AND_HALL"), FL_I18N.L("RELATIONSHIPS_AND_HOUSE")])}`;
  state.royal = {
    rank: royal,
    place: place,
    title: royTitle(royal, gender2, place),
    respect: rint(55, 75),
    honorific:
      royal === "prince" ? L("ROYALTY_AND_YOUR_ROYAL_HIGHNESS") : royal === "duke" ? L("ROYALTY_AND_YOUR_GRACE") : L("ROYALTY_AND_YOUR_EXCELLENCY"),
    acquired: FL_I18N.L("ROYALTY_AND_BIRTH"),
    years: 0,
    salary: Math.round(rankInfo.pay * (0.9 + Math.random() * 0.2)),
    estate: estate,
    activeAt: -1,
    lawAt: -1,
    celebAt: -1,
    svcAt: -1,
    svcN: 0,
    abdicated: false,
  };
  const [parents, parentsList] = state.parents;
  const monarchRank = royal === "prince" ? "monarch" : royal;
  ennoble(parents, monarchRank, place, parents.ageAtBirth);
  ennoble(parentsList, monarchRank, place, parentsList.ageAtBirth);
  state.family
    .filter((kind) => kind.kind === "sibling")
    .forEach((person) => ennoble(person, sibRank(), pickR(ROY_PLACES), Math.max(0, relAge(person))));
  state.money += state.royal.salary * rint(2, 4);
  const [house, houseName, lo, hi, minBed, maxBed] =
    royal === "prince" || royal === "duke"
      ? ["house22", FL_I18N.L("HOUSES_PALACE"), 15, 80, 28, 40]
      : royal === "earl" || royal === "marquess"
        ? ["house21", L("HOUSES_GRAND_ESTATE"), 6, 25, 14, 22]
        : ["house14", L("HOUSES_VICTORIAN_MANOR"), 2.5, 10, 8, 14];
  const haunted = chance(0.35);
  const price = Math.round(((lo + Math.random() * (hi - lo)) * 1000000) / 1000) * 1000;
  const beds = rint(minBed, maxBed);
  state.props.push({
    sprite: haunted ? house + "-haunted" : house,
    name: haunted ? FL_I18N.L("HOUSING_CARS_HAUNTED") + houseName : houseName,
    title: estate,
    price: price,
    royal: true,
    addr: `${rint(100, 4999)} ${pickR(HOUSE_STREETS)}`,
    br: beds,
    ba: beds + rint(-2, 3),
    built: rint(150, 700),
    cond: rint(30, 95),
    expense: Math.round(price * 0.0002),
    mortgage: 0,
    yearsLeft: 0,
  });
  state.art.fameOn = true;
  state.art.fame = Math.max(state.art.fame, Math.min(100, rankInfo.fame + rint(-3, 3)));
  const lastItem = log.firstElementChild;
  const newsSpot = lastItem.querySelector(".news");
  (newsSpot || lastItem).insertAdjacentHTML(
    newsSpot ? "beforebegin" : "beforeend",
    `<p>${FL_I18N.L("ROYALTY_AND_I_WAS_BORN_INTO_ROYALTY", { TITLE: state.royal.title })}</p><p>${FL_I18N.L("ROYALTY_AND_MY_PARENTS_ARE_AND", { REL_NAME: relName(parents, SURNAME), REL_NAME_2: relName(parentsList, SURNAME) })}</p>`,
  );
  setTimeout(royalFanfare, 700);
}
if (PICK && PICK.heir) {
  const heir = PICK.heir;
  state.age = heir.age;
  state.birthYear = heir.birthYear;
  state.birthInfo = true;
  if (heir.parents) {
    state.parents = heir.parents.map((kid) => {
      const diedAgo = kid.diedAgo || 0;
      return {
        first: kid.first,
        role: kid.g === "f" ? FL_I18N.L("KID_SOCIAL_MOTHER") : FL_I18N.L("KID_SOCIAL_FATHER"),
        pron: kid.g === "f" ? "her" : "him",
        gender: kid.g,
        look: {
          ...randomLook(kid.g, 30),
          ...(kid.look || {}),
        },
        ageAtBirth: kid.ageAtBirth,
        rel: kid.rel,
        ...(kid.prof
          ? {
              prof: {
                ...kid.prof,
              },
            }
          : {}),
        ...(kid.job
          ? {
              job: kid.job,
            }
          : {}),
        ...(kid.edu
          ? {
              edu: kid.edu,
            }
          : {}),
        ...(kid.past
          ? {
              past: kid.past,
              ...(kid.past.city
                ? {
                    city: kid.past.city,
                  }
                : {}),
              job: kid.past.job,
            }
          : {}),
        ...(kid.dead
          ? {
              dead: true,
              diedAt: heir.age - diedAgo,
              diedAge: kid.ageAtBirth + heir.age - diedAgo,
            }
          : {}),
      };
    });
    state.family = state.family.filter(
      (person) =>
        (person.kind !== "child" || person.first !== PICK.first || person.last !== PICK.last) &&
        !["sibling", "grandparent", "auntuncle", "cousin", "cousinkid", "nibling"].includes(person.kind),
    );
    const relative = (kind, info) => ({
      kind: kind,
      g: info.g,
      first: info.first,
      last: info.last,
      ageOffset: info.age - heir.age,
      look: {
        ...randomLook(info.g, Math.max(1, info.age)),
        ...(info.look || {}),
      },
      rel: info.rel,
      job: info.job || (info.prof && info.prof.job),
      edu: info.edu,
      prof: info.prof
        ? {
            ...info.prof,
          }
        : null,
      ...(info.dead
        ? {
            dead: true,
            diedAt: heir.age - (info.diedAgo || 0),
            diedAge: info.age - (info.diedAgo || 0),
          }
        : {}),
    });
    (heir.grand || []).forEach((uncle) => state.family.push(relative("grandparent", uncle)));
    (heir.aunts || []).forEach((aunt) => state.family.push(relative("auntuncle", aunt)));
    (heir.cousins || []).forEach((cousin) => state.family.push(relative("cousin", cousin)));
    (heir.nibs || []).forEach((sib) => state.family.push(relative("nibling", sib)));
  }
  if (heir.sibs) {
    state.family = [
      ...state.family.filter((person) => person.kind !== "sibling"),
      ...heir.sibs.map((person) => ({
        kind: "sibling",
        g: person.g,
        first: person.first,
        last: person.last,
        ageOffset: person.off,
        look: person.look,
        rel: person.rel,
        job: person.job || (person.prof && person.prof.job),
        edu: person.edu,
        prof: person.prof
          ? {
              ...person.prof,
            }
          : null,
      })),
    ];
  }
  if (heir.spouse) {
    const spouse = heir.spouse;
    const newSpouse = makeLover();
    Object.assign(newSpouse, {
      first: spouse.first,
      last: spouse.last,
      g: spouse.g,
      gLabel: spouse.g,
      ageOffset: spouse.age - heir.age,
      look: {
        ...newSpouse.look,
        ...(spouse.look || {}),
      },
      rel: spouse.rel,
      job: spouse.job || (spouse.prof && spouse.prof.job),
      edu: spouse.edu,
      prof: spouse.prof
        ? {
            ...spouse.prof,
          }
        : null,
      since: heir.age,
      main: true,
      intimate: true,
    });
    if (spouse.married) {
      newSpouse.married = newSpouse.wasMarried = true;
      state.spouse = newSpouse;
    }
    state.lovers.push(newSpouse);
  }
  if (heir.friends) {
    heir.friends.forEach((person) =>
      (state.friends ||= []).push({
        first: person.first,
        last: person.last,
        g: person.g,
        look: person.look,
        ageOffset: person.age - heir.age,
        rel: person.rel,
      }),
    );
  }
  if (heir.kids) {
    heir.kids.forEach((person) =>
      state.family.push({
        kind: "child",
        g: person.g,
        first: person.first,
        last: person.last,
        ageOffset: person.age - heir.age,
        look: person.look,
        rel: person.rel,
        otherParent: person.otherParent,
        smarts: person.smarts ?? rint(10, 100),
        looks: person.looks ?? rint(10, 100),
        job: person.job || (person.prof && person.prof.job),
        edu: person.edu,
        prof: person.prof
          ? {
              ...person.prof,
            }
          : null,
      }),
    );
  }
  const royalRelative = (royal, rel, gender) => {
    if (royal && rel && ROY_RANKS[rel.rank]) {
      royal.royal = {
        rank: rel.rank,
        title: rel.title || royTitle(rel.rank, gender, pickR(ROY_PLACES)),
      };
      (royal.look ||= {}).crown = royCrown(rel.rank, gender);
    }
  };
  if (heir.parents) {
    heir.parents.forEach((royal, rel) => royalRelative(state.parents[rel], royal.royal, royal.g));
  }
  if (heir.sibs) {
    heir.sibs.forEach((person) =>
      royalRelative(
        state.family.find(
          (offset) =>
            offset.kind === "sibling" && offset.first === person.first && offset.ageOffset === person.off,
        ),
        person.royal,
        person.g,
      ),
    );
  }
  if (heir.spouse && heir.spouse.royal) {
    royalRelative(state.lovers[state.lovers.length - 1], heir.spouse.royal, heir.spouse.g);
  }
  if (heir.kids) {
    heir.kids.forEach((person) =>
      royalRelative(
        state.family.find(
          (offset) =>
            offset.kind === "child" &&
            offset.first === person.first &&
            offset.ageOffset === person.age - heir.age,
        ),
        person.royal,
        person.g,
      ),
    );
  }
  if (heir.smarts != null) {
    state.stats.Smarts = clamp(heir.smarts);
  }
  if (heir.looks != null) {
    state.stats.Looks = clamp(heir.looks);
  }
  if (heir.grief) {
    state.stats.Happiness = clamp(state.stats.Happiness - rint(15, 30));
  }
  state.money = heir.money || 0;
  if (heir.ore) {
    state.ore = heir.ore;
  }
  if (heir.claims) {
    mineSt().caves = heir.claims;
  }
  if (heir.homes) {
    state.props.push(...heir.homes);
  }
  if (heir.farm) {
    state.farm = heir.farm;
  }
  if (heir.metals) {
    state.metals = heir.metals;
  }
  if (heir.biz) {
    state.biz = heir.biz;
  }
  if (heir.patents) {
    state.invent = {
      shop: false,
      fame: 0,
      work: {},
      patents: heir.patents,
      done: heir.patents.map((person) => person.id),
    };
  }
  if (heir.alcParent) {
    const alcParent = state.parents.find((parent) => parent.first === heir.alcParent);
    if (alcParent) {
      alcParent.conds = [
        {
          id: "addiction",
          par: [],
          general: false,
        },
      ];
    }
  }
  if (heir.royal && ROY_RANKS[heir.royal.rank]) {
    const heirRank = heir.royal.rank;
    const heirInfo = ROY_RANKS[heirRank];
    const locale = PG();
    const heirPlace = (heir.royal.title || "").split(" of ").slice(1).join(" of ") || pickR(ROY_PLACES);
    state.royal = {
      rank: heirRank,
      place: heirPlace,
      title: heir.royal.title || royTitle(heirRank, locale, heirPlace),
      respect: rint(55, 75),
      honorific:
        heirRank === "monarch"
          ? L("ROYALTY_AND_YOUR_MAJESTY")
          : heirRank === "prince"
            ? L("ROYALTY_AND_YOUR_ROYAL_HIGHNESS")
            : heirRank === "duke"
              ? L("ROYALTY_AND_YOUR_GRACE")
              : L("ROYALTY_AND_YOUR_EXCELLENCY"),
      acquired: FL_I18N.L("ROYALTY_AND_BIRTH"),
      years: 0,
      salary: Math.round(heirInfo.pay * (0.9 + Math.random() * 0.2)),
      estate: `${pickR(ROY_PLACES.filter((place) => place !== heirPlace))} ${pickR([FL_I18N.L("RELATIONSHIPS_AND_CASTLE"), FL_I18N.L("ROYALTY_AND_MANOR"), FL_I18N.L("ROYALTY_AND_HALL"), FL_I18N.L("RELATIONSHIPS_AND_HOUSE"), FL_I18N.L("HOUSES_PALACE")])}`,
      activeAt: -1,
      lawAt: -1,
      celebAt: -1,
      svcAt: -1,
      svcN: 0,
      abdicated: false,
    };
    state.art.fameOn = true;
    state.art.fame = Math.min(100, Math.max(state.art.fame || 0, heirInfo.fame));
  }
  if (heir.acc) {
    state.acc = {
      ...state.acc,
      ...Object.fromEntries(Object.entries(heir.acc).filter(([, value]) => value)),
    };
  }
  if (heir.faceTat) {
    state.look.faceTat = heir.faceTat;
  }
  if (heir.celeb && heir.celeb.level) {
    state.art.fameOn = true;
    state.art.fame = Math.min(100, Math.max(state.art.fame || 0, heir.celeb.level));
  }
  if (levelFor(state.age)) {
    state.school = newSchool();
  }
  log.innerHTML = `<div class="year"><h3>${FL_I18N.L("SETUP_AND_AGE_YEARS", { AGE: heir.age })}<span class="yr"> (${state.birthYear + heir.age})</span></h3></div>`;
  say(L("ROYALTY_AND_MY_NAME_IS_I_AM", { FIRST: state.first, SURNAME: SURNAME, AGE: heir.age }));
  (heir.intro || []).forEach(say);
  if (state.school) {
    say(FL_I18N.L("ROYALTY_AND_I_ATTEND", { NAME: state.school.name }));
  }
  renderStats();
  renderAvatar();
  if (heir.notice) {
    const showTut = () =>
      document.getElementById("tut")
        ? setTimeout(showTut, 500)
        : notice(heir.notice[0], heir.notice[1], null, true);
    setTimeout(showTut, 1400);
  }
}
{
  const isShown = (id) => {
    const el = document.getElementById(id);
    return el && !el.classList.contains("out");
  };
  const maybeStart = () => {
    if (
      ["introVideo", "splash", "penguin", "tut"].some(isShown) ||
      phoneEl.classList.contains("bl-locked") ||
      phoneEl.classList.contains("picking") ||
      document.querySelector(".notice-wrap")
    ) {
      return setTimeout(maybeStart, 400);
    }
    notice(
      L("ROYALTY_AND_WELCOME_TO_YOURLIFE"),
      `${FL_I18N.L("ROYALTY_AND_NABLOOLIFE_IS_A")} <b>${FL_I18N.L("ROYALTY_AND_FREE")}</b> ${FL_I18N.L("ROYALTY_AND_LIFE_SIMULATOR_WITH_NO_IN")}<br><br>${FL_I18N.L("ROYALTY_AND_NABLOOLIFE_WILL_NEVER_CHARGE_YOU")}`,
      null,
      true,
      `<button class="jm-apply ev-btn" id="flSupport" style="margin-top:20px;width:100%">${FL_I18N.L("ROYALTY_AND_SUPPORT_NABLOOLIFE")}</button>`,
    );
    const button = document.getElementById("flSupport");
    if (button) {
      button.onclick = (event) => {
        event.stopPropagation();
        play("choice");
      };
    }
  };
  if (false) {
    setTimeout(maybeStart, 900);
  }
}
// =================================================================================================
// 3. CROWNING AND REIGN STATS
// =================================================================================================
function crownMe() {
  const royal = state.royal;
  const gender = PG();
  const parent = state.parents
    .filter((candidate) => candidate.royal && candidate.royal.rank === "monarch")
    .sort((dead, diedAt) => (diedAt.diedAt ?? -1) - (dead.diedAt ?? -1))[0];
  royal.rank = "monarch";
  royal.title = royTitle("monarch", gender, royal.place);
  royal.acquired = FL_I18N.L("ROYALTY_AND_INHERITANCE");
  royal.salary = ROY_RANKS.monarch.pay;
  royal.years = 0;
  state.art.fameOn = true;
  state.art.fame = Math.max(state.art.fame, ROY_RANKS.monarch.fame);
  const parentWord = parent ? (parent.role === "Mother" ? "mother" : "father") : "parent";
  say(L("ROYALTY_AND_I_SUCCEEDED_MY_AND_BECAME", { PARENT_WORD: parentWord, TITLE: royal.title }));
  renderAvatar();
  queuePopup(() => {
    royalFanfare();
    jCard({
      tag: FL_I18N.L("JOBS_AND_YOU"),
      person: {
        name: royal.title,
        look: state.look,
        g: gender,
        age: state.age,
      },
      iconSrc: "royal/monarch.png",
      title: L("ROYALTY_AND_ROYAL_SUCCESSION"),
      lead: L("ROYALTY_AND_YOU_HAVE_SUCCEEDED_YOUR_AND", { PARENT_WORD: parentWord, TITLE: royal.title }),
      rows: [[L("ROYALTY_AND_CORONATION_VIEWERS"), (rint(8, 60) * 1000000 + rint(0, 999) * 500).toLocaleString("en-US")]],
      ok: () => {
        if (!achSeen.has("Monarch")) {
          setTimeout(() => showAchievement(FL_I18N.L("ROYALTY_AND_MONARCH"), L("ROYALTY_AND_BECOME_A_MONARCH")), 400);
        }
      },
    });
  });
}
ageBtnEl.addEventListener("click", () => {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead) {
    return;
  }
  royal.years++;
  state.money += royal.salary;
  if (state.age > 7 && royal.activeAt < state.age - 1) {
    royal.respect = clamp(royal.respect - rint(1, 3));
  }
  state.family
    .filter((person) => person.kind === "sibling" && !person.royal && !person.dead)
    .forEach((person) => ennoble(person, sibRank(), pickR(ROY_PLACES), Math.max(0, relAge(person))));
  if (royal.trust === state.age - 1 && chance(0.5)) {
    royRespect(rint(1, 3));
  }
  royal.lowYears = royal.rank === "monarch" && royal.respect <= 3 ? (royal.lowYears || 0) + 1 : 0;
  const severity = (royal.executions || 0) + (royal.defiance || 0);
  const revolt =
    royal.rank === "monarch" &&
    ((royal.respect === 0 && royal.lowYears >= 2) ||
      (severity >= 3 && royal.respect <= severity * 3 && chance(Math.min(0.6, severity * 0.1))));
  if (
    royal.rank !== "prince" ||
    state.parents.some((person) => person.royal && person.royal.rank === "monarch" && !person.dead)
  ) {
    if (revolt) {
      queuePopup(royalRevolt);
    } else if (
      royal.backlash === state.age - 1 &&
      chance(Math.min(0.85, 0.4 + (royal.defiance || 0) * 0.1))
    ) {
      queuePopup(() => royalOutrage(royal.backlashFor || L("ROYALTY_AND_DENOUNCING_YOUR_CRITICS")));
    } else if (state.age >= 6 && state.age <= 18 && state.school && !state.school.college && chance(0.2)) {
      queuePopup(royalClassmate);
    } else if (state.age >= 10 && chance(0.25)) {
      queuePopup(royalNews);
    } else if (state.age >= 10 && chance(0.18)) {
      queuePopup(royalPraise);
    } else if (state.age >= 12 && chance(0.15)) {
      queuePopup(royalHonorificSlip);
    }
  } else {
    crownMe();
  }
  renderStats();
  renderAvatar();
});
const _rsRich = renderStats;
renderStats = function () {
  _rsRich();
  if (!lifeLive || state.dead || achSeen.has("Rich")) {
    return;
  }
  if (state.money + (state.props || []).reduce((total, item) => total + (item.price || 0), 0) >= 20000000) {
    setTimeout(() => {
      if (!achSeen.has("Rich")) {
        showAchievement(FL_I18N.L("ERA_ACTIVITIES_RICH"), L("ROYALTY_AND_ACHIEVE_A_NET_WORTH_OF"));
      }
    }, 700);
  }
};
const ROY_ACTS = [
  ["abdicate", "royal/abdicate.png", FL_I18N.L("ROYALTY_AND_ABDICATE"), L("ROYALTY_AND_RELINQUISH_YOUR_TITLE"), 18],
  ["celebrity", "royal/celebrity.png", FL_I18N.L("ACCOUNT_MARKET_CELEBRITY"), L("ROYALTY_AND_MINGLE_WITH_THE_STARS"), 13],
  ["execute", "royal/execute.png", FL_I18N.L("ROYALTY_AND_EXECUTE"), L("ROYALTY_AND_HAVE_SOMEONE_EXECUTED"), 18],
  ["honorific", "royal/honorific.png", FL_I18N.L("ROYALTY_AND_HONORIFIC"), L("ROYALTY_AND_CHOOSE_HOW_TO_BE_ADDRESSED"), 7],
  ["law", "royal/law.png", L("ROYALTY_AND_LAW_REVIEW"), L("ROYALTY_AND_SUPPORT_A_NEW_LAW"), 7],
  ["shoot", "royal/photoshoot.png", L("ROYALTY_AND_PHOTO_SHOOT"), L("ROYALTY_AND_POSE_FOR_A_MAGAZINE"), 18],
  ["disservice", "royal/disservice.png", L("ROYALTY_AND_PUBLIC_DISSERVICE"), L("ROYALTY_AND_CAUSE_SOME_CHAOS"), 7],
  ["service", "royal/service.png", L("ROYALTY_AND_PUBLIC_SERVICE"), L("ROYALTY_AND_PERFORM_ROYAL_DUTIES"), 7],
  ["talk", "royal/talkshow.png", L("ROYALTY_AND_TALK_SHOW"), L("ROYALTY_AND_APPEAR_ON_A_TALK_SHOW"), 16],
  ["book", "royal/book.png", L("TIMBER_METALS_WRITE_A_BOOK"), L("ROYALTY_AND_BECOME_A_ROYAL_AUTHOR"), 16],
];
const ROY_MOVIES = [
  L("ROYALTY_AND_ATTACK_OF_THE_KILLER_TOMATOES"),
  L("ROYALTY_AND_THE_ROOM"),
  FL_I18N.L("ROYALTY_AND_SHARKNADO"),
  FL_I18N.L("ROYALTY_AND_CATS"),
  L("ROYALTY_AND_PLAN_9_FROM_OUTER_SPACE"),
  L("ROYALTY_AND_BATTLEFIELD_EARTH"),
  FL_I18N.L("ROYALTY_AND_GIGLI"),
  L("ROYALTY_AND_THE_LOVE_GURU"),
];
const ROY_LAWS = [
  [L("ROYALTY_AND_PROTECT_BIGFOOT_FROM_BEING_KILLED"), "s", "normal"],
  [L("ROYALTY_AND_BAN_EDITING_JOB_APPLICATION_PHOTOS"), "s", "normal"],
  [L("ROYALTY_AND_REQUIRE_AIRLINE_PASSENGERS_TO_APPLAUD"), "s", "minor"],
  [L("ROYALTY_AND_BAN_PARENTS_FROM_GIVING_THEIR"), "d", "normal"],
  [L("ROYALTY_AND_REQUIRE_GOVERNMENT_PERMISSION_BEFORE_REINCARNATI"), "d", "normal"],
  [L("ROYALTY_AND_BAN_CAMOUFLAGE_PATTERNED_CLOTHING"), "d", "minor"],
  [L("ROYALTY_AND_REQUIRE_CRIMINALS_TO_NOTIFY_THE"), "d", "normal"],
  [L("ROYALTY_AND_BAN_PROFANITY_AMONG_CHILDREN_YOUNGER"), "d", "normal"],
  [L("ROYALTY_AND_TAX_CHILDREN_S_LEMONADE_STANDS"), "d", "normal", 1],
  [L("ROYALTY_AND_BAN_SHARING_STREAMING_SERVICE_PASSWORDS"), "d", "normal"],
  [L("ROYALTY_AND_BAN_CERTAIN_FACIAL_HAIR_ON"), "d", "minor"],
  [L("ROYALTY_AND_MAKE_FORGETTING_AN_IMMEDIATE_FAMILY"), "d", "normal"],
  [L("ROYALTY_AND_REQUIRE_COFFEE_SHOPS_TO_SERVE"), "d", "normal"],
  [L("ROYALTY_AND_LIMIT_VIRTUAL_REALITY_GAMING_SESSIONS"), "d", "normal"],
  [L("ROYALTY_AND_REQUIRE_EVERY_CITIZEN_TO_DONATE"), "d", "major", 1],
  [L("ROYALTY_AND_LEGALIZE_RECREATIONAL_DRUGS"), "d", "major", 1],
  [L("ROYALTY_AND_REQUIRE_ADULT_CHILDREN_TO_VISIT"), "d", "normal"],
  [() => L("ROYALTY_AND_BAN_THE_MOVIE_NATIONWIDE", { PICK_R: pickR(ROY_MOVIES) }), "d", "normal", 1],
];
const royFame = (bonus) => {
  const art = state.art;
  if (art && art.fameOn) {
    art.fame = clamp(art.fame + bonus);
  }
};
const ROY_SERVICE = [
  [
    L("ROYALTY_AND_GOOD_KARMA"),
    L("ROYALTY_AND_YOU_DECREED_THAT_ALL_LIVING"),
  ],
  [L("ROYALTY_AND_A_WARM_WELCOME"), L("ROYALTY_AND_YOU_VISITED_A_CHILDREN_S")],
  [L("ROYALTY_AND_RIBBON_CUTTING"), L("ROYALTY_AND_YOU_OFFICIALLY_OPENED_A_BRAND")],
  [L("ROYALTY_AND_FEEDING_THE_MASSES"), L("ROYALTY_AND_YOU_SERVED_SOUP_AT_A")],
  [L("ROYALTY_AND_GREEN_THUMB"), L("ROYALTY_AND_YOU_PLANTED_THE_FIRST_TREE")],
  [L("ROYALTY_AND_ROYAL_VISIT"), L("ROYALTY_AND_YOU_TOURED_A_RETIREMENT_HOME")],
  [L("ROYALTY_AND_GOOD_KARMA"), L("ROYALTY_AND_YOU_DONATED_A_ROYAL_PAINTING")],
  [L("ROYALTY_AND_HONORING_HEROES"), L("ROYALTY_AND_YOU_PRESENTED_MEDALS_TO_THE")],
  [L("ROYALTY_AND_A_ROYAL_DECREE"), L("ROYALTY_AND_YOU_DECREED_THAT_EVERY_SCHOOL")],
  [L("ROYALTY_AND_PATRON_SAINT"), L("ROYALTY_AND_YOU_BECAME_THE_ROYAL_PATRON")],
  [L("ROYALTY_AND_CHAMPION_OF_THE_PEOPLE"), L("ROYALTY_AND_YOU_GAVE_A_MOVING_SPEECH")],
  [L("ROYALTY_AND_SMILE_FOR_THE_CAMERAS"), L("ROYALTY_AND_YOU_CHRISTENED_A_NEW_SHIP")],
];
const ROY_CHAOS = [
  [
    L("ROYALTY_AND_YOU_OFFICIALLY_CUT_THE_RIBBON"),
    L("ROYALTY_AND_CUTTING_THE_RIBBON_AT_A"),
  ],
  [
    L("ROYALTY_AND_YOU_KNIGHTED_YOUR_PET_GOLDFISH"),
    L("ROYALTY_AND_KNIGHTING_A_GOLDFISH_WITH_TAXPAYER"),
  ],
  [L("ROYALTY_AND_YOU_SHOWED_UP_TO_A"), L("ROYALTY_AND_WEARING_A_CLOWN_NOSE_TO")],
  [L("ROYALTY_AND_YOU_DECLARED_A_NATIONAL_HOLIDAY"), L("ROYALTY_AND_DECLARING_A_NATIONAL_HOLIDAY_FOR")],
  [
    L("ROYALTY_AND_YOU_RODE_A_HORSE_THROUGH"),
    L("ROYALTY_AND_RIDING_A_HORSE_THROUGH_A"),
  ],
  [
    L("ROYALTY_AND_YOU_CHALLENGED_A_FOREIGN_AMBASSADOR"),
    L("ROYALTY_AND_CHALLENGING_AN_AMBASSADOR_TO_ARM"),
  ],
  [L("ROYALTY_AND_YOU_HAD_THE_PALACE_GUARDS"), L("ROYALTY_AND_MAKING_THE_PALACE_GUARDS_DANCE")],
  [
    L("ROYALTY_AND_YOU_SOLD_THE_CROWN_JEWELS"),
    L("ROYALTY_AND_LISTING_THE_CROWN_JEWELS_FOR"),
  ],
  [
    L("ROYALTY_AND_YOU_REPLACED_THE_NATIONAL_ANTHEM"),
    L("ROYALTY_AND_REPLACING_THE_NATIONAL_ANTHEM_WITH"),
  ],
];
const ROY_CELEB_JOBS = [
  "actor",
  L("ROYALTY_AND_POP_STAR"),
  "rapper",
  "supermodel",
  L("CRIME_AND_PRO_ATHLETE"),
  L("ROYALTY_AND_MOVIE_DIRECTOR"),
  L("ROYALTY_AND_TV_HOST"),
  L("ROYALTY_AND_REALITY_STAR"),
  L("ROYALTY_AND_ROCK_STAR"),
  "YouTuber",
];
const ROY_CELEB_OUTINGS = [
  [L("ROYALTY_AND_GO_POP_OFF_SOME_ROUNDS"), L("ROYALTY_AND_WENT_TO_A_SHOOTING_RANGE")],
  [L("ROYALTY_AND_GO_YACHTING_OFF_THE_COAST"), L("ROYALTY_AND_WENT_YACHTING")],
  [L("ROYALTY_AND_A_PRIVATE_SCREENING_OF_THEIR"), L("ROYALTY_AND_WENT_TO_A_PRIVATE_MOVIE")],
  [L("ROYALTY_AND_GO_SKYDIVING"), L("ROYALTY_AND_WENT_SKYDIVING")],
  [L("ROYALTY_AND_A_CHARITY_POLO_MATCH"), L("ROYALTY_AND_WENT_TO_A_CHARITY_POLO")],
  [L("ROYALTY_AND_PLAY_A_ROUND_OF_GOLF"), L("LIFE_AND_PLAYED_A_ROUND_OF_GOLF")],
  [L("ROYALTY_AND_AN_EXCLUSIVE_ROOFTOP_PARTY"), L("ROYALTY_AND_WENT_TO_A_ROOFTOP_PARTY")],
  [L("ROYALTY_AND_GO_DEEP_SEA_FISHING"), L("ROYALTY_AND_WENT_DEEP_SEA_FISHING")],
  [L("ROYALTY_AND_A_FIVE_STAR_DINNER"), L("ROYALTY_AND_HAD_A_FIVE_STAR_DINNER")],
  [L("ROYALTY_AND_GO_TO_A_MUSIC_FESTIVAL"), L("ROYALTY_AND_WENT_TO_A_MUSIC_FESTIVAL")],
  [L("ROYALTY_AND_GO_GO_KARTING"), L("ROYALTY_AND_WENT_GO_KARTING")],
  [L("ROYALTY_AND_A_SKI_TRIP_IN_THE"), L("ROYALTY_AND_WENT_SKIING_IN_THE_ALPS")],
];
// =================================================================================================
// 4. ROYAL NEWS, PRAISE AND RESPECT
// =================================================================================================
function royalNews() {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead) {
    return;
  }
  const paper = FL_I18N.L("ROYALTY_AND_TODAY", { CITY: state.city || COUNTRIES[state.country][1] });
  const reporter = person(30, 70);
  const objPronoun = reporter.g === "m" ? "him" : "her";
  const possessive = reporter.g === "m" ? "his" : "her";
  const story = pickR([
    L("ROYALTY_AND_SUGGESTS_THAT_AUTHOR_OF_A", { FULL: reporter.full, OBJ_PRONOUN: objPronoun, POSSESSIVE: possessive }),
    L("ROYALTY_AND_CLAIMS_THAT_YOU_SECRETLY_SLEEP"),
    L("ROYALTY_AND_SUGGESTS_THAT_YOU_PLAN_TO"),
    L("ROYALTY_AND_CLAIMS_THAT_YOU_WERE_SPOTTED", { PICK_R: pickR([L("ROYALTY_AND_300_RUBBER_DUCKS"), L("ROYALTY_AND_A_LIFETIME_SUPPLY_OF_GLITTER"), L("ROYALTY_AND_A_PET_ALLIGATOR"), L("ROYALTY_AND_A_GOLD_PLATED_TOILET")]) }),
    L("ROYALTY_AND_ALLEGES_THAT_YOU_STILL_CAN"),
    L("ROYALTY_AND_SUGGESTS_THAT_YOU_ARE_SECRETLY", { FULL: reporter.full }),
    L("ROYALTY_AND_CLAIMS_THAT_YOU_HAVE_THE"),
    L("ROYALTY_AND_SUGGESTS_THAT_YOU_CHEATED_YOUR"),
  ]);
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "royal/newspaper.png",
    title: paper,
    surprise: true,
    lead: `${FL_I18N.L("ROYALTY_AND_THE_PUBLISHED_AN_OUTRAGEOUS_STORY", { PAPER: paper, STORY: story })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("ROYALTY_AND_FIND_AND_PUNISH_THE_WRITER"),
        () => {
          royRespect(-rint(1, 3));
          say(L("ROYALTY_AND_I_HAD_THE_WRITER_OF", { PAPER: paper }));
          notice(
            L("ROYALTY_AND_LESSON_LEARNED"),
            L("ROYALTY_AND_YOU_HAD_THE_WRITER_OF"),
            royRefresh,
          );
        },
      ],
      ...(royal.rank === "monarch"
        ? [
            [
              L("ROYALTY_AND_FIND_AND_EXECUTE_THE_WRITER"),
              () => {
                royRespect(-rint(6, 12));
                say(L("ROYALTY_AND_I_HAD_THE_WRITER_OF_2", { PAPER: paper }));
                notice(
                  L("ROYALTY_AND_OFF_WITH_THEIR_HEAD"),
                  L("ROYALTY_AND_YOU_HAD_THE_WRITER_OF_2"),
                  () => {
                    royRefresh();
                    royalExecuted(L("ROYALTY_AND_A_JOURNALIST_FROM_THE", { PAPER: paper }));
                  },
                );
              },
            ],
          ]
        : []),
      [
        L("MILEV_GENERAL_IGNORE_IT"),
        () => {
          royRespect(rint(0, 1));
          notice(
            L("ROYALTY_AND_WATER_OFF_A_DUCK_S"),
            L("ROYALTY_AND_YOU_IGNORED_THE_STORY_IT"),
            royRefresh,
          );
        },
      ],
      [
        L("ROYALTY_AND_INSULT_THE_WRITER"),
        () => {
          royRespect(-rint(0, 2));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          say(L("ROYALTY_AND_I_PUBLICLY_INSULTED_THE_WRITER", { PAPER: paper }));
          notice(
            L("ROYALTY_AND_PEN_IS_MIGHTIER"),
            L("ROYALTY_AND_YOU_CALLED_THE_WRITER_IN", { PICK_R: pickR([L("ROYALTY_AND_A_TALENTLESS_HACK"), L("ROYALTY_AND_A_GUTTER_RAT_WITH_A"), L("ROYALTY_AND_THE_WORST_WRITER_IN_THE")]) }),
            royRefresh,
          );
        },
      ],
      [
        L("ROYALTY_AND_DENOUNCE_THE_NEWSPAPER"),
        () => {
          const good = chance(0.5);
          royRespect(good ? rint(1, 3) : -rint(1, 3));
          say(L("ROYALTY_AND_I_PUBLICLY_DENOUNCED_THE", { PAPER: paper }));
          notice(
            good ? L("ROYALTY_AND_FAKE_NEWS") : L("ROYALTY_AND_STREISAND_EFFECT"),
            good
              ? L("ROYALTY_AND_THE_PUBLIC_SIDED_WITH_YOU", { PAPER: paper })
              : L("ROYALTY_AND_DENOUNCING_THE_ONLY_MADE_MORE", { PAPER: paper }),
            royRefresh,
          );
        },
      ],
    ],
  });
}
function snapClose() {
  screen.classList.add("snap");
  screen.classList.remove("open");
  screen.offsetWidth;
  screen.classList.remove("snap");
}
const royRefresh = snapClose;
function royalPraise() {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead) {
    return;
  }
  const gender = chance(0.5) ? "f" : "m";
  const objWord = gender === "f" ? "her" : "him";
  const subj = gender === "f" ? "she" : "he";
  const noun = gender === "f" ? "woman" : "man";
  const rankWord = royWord(royal.rank, PG()).toLowerCase();
  const art = state.art;
  const adjustFame = (delta) => {
    if (art && art.fameOn) {
      art.fame = clamp(art.fame + delta);
    }
    renderStats();
  };
  const lead = any([
    L("ROYALTY_AND_WHILE_WATCHING_A_PREMIERE_SHOWING"),
    L("ROYALTY_AND_WHILE_TOURING_A_CHILDREN_S"),
    L("ROYALTY_AND_DURING_A_ROYAL_PARADE"),
    L("ROYALTY_AND_WHILE_CUTTING_THE_RIBBON_AT"),
    L("ROYALTY_AND_WHILE_LEAVING_A_STATE_BANQUET"),
    L("ROYALTY_AND_WHILE_WAVING_FROM_THE_PALACE"),
  ]);
  const praise = L("ROYALTY_AND_SHOUTED_OUT_THAT_YOU_ARE", { RANK_WORD: rankWord });
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "found/mouse.png",
    title: FL_I18N.L("SETUP_AND_RESPECT"),
    surprise: true,
    lead: `${FL_I18N.L("ROYALTY_AND_A_COMMON", { LEAD: lead, NOUN: noun, PRAISE: praise })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        FL_I18N.L("ROYALTY_AND_COMPLIMENT", { OBJ_WORD: objWord }),
        () => {
          if (chance(0.85)) {
            royRespect(rint(1, 3));
            say(L("ROYALTY_AND_I_COMPLIMENTED_A_COMMONER_WHO", { RANK_WORD: rankWord }));
            return notice(FL_I18N.L("FAMILY_TREE_CHARMING"), L("ROYALTY_AND_YOU_COMPLIMENTED_THE_COMMONER_WHO"));
          }
          royRespect(-rint(1, 3));
          adjustFame(-rint(1, 3));
          say(L("ROYALTY_AND_MY_COMPLIMENT_TO_A_COMMONER"));
          notice(
            FL_I18N.L("WAR_AND_AWKWARD"),
            L("ROYALTY_AND_YOUR_COMPLIMENT_CAME_OUT_WRONG"),
          );
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_PUNISH", { OBJ_WORD: objWord }),
        () => {
          royRespect(-rint(4, 8));
          adjustFame(chance(0.5) ? -rint(1, 4) : rint(1, 3));
          say(L("ROYALTY_AND_I_HAD_A_COMMONER_PUNISHED", { RANK_WORD: rankWord }));
          notice(
            L("ROYALTY_AND_OFF_TO_THE_DUNGEON"),
            L("ROYALTY_AND_YOU_HAD_THE_COMMONER_THROWN"),
          );
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_IGNORE", { OBJ_WORD: objWord }),
        () => {
          if (chance(0.7)) {
            say(L("ROYALTY_AND_I_IGNORED_A_COMMONER_WHO"));
          } else {
            royRespect(-rint(2, 5));
            adjustFame(-rint(1, 4));
            say(L("ROYALTY_AND_I_IGNORED_A_COMMONER_WHO_2"));
            notice(
              L("LIFE_AND_COLD_SHOULDER"),
              L("ROYALTY_AND_THE_PRESS_CAUGHT_YOU_IGNORING"),
            );
          }
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_REWARD", { OBJ_WORD: objWord }),
        () => {
          if (chance(0.7)) {
            royRespect(rint(2, 5));
            adjustFame(rint(1, 3));
            say(L("ROYALTY_AND_I_REWARDED_A_COMMONER_WHO", { REPLACE: praise.replace("you are", "I am") }));
            return notice(
              L("ROYALTY_AND_YOU_SHALL_BE_REWARDED"),
              L("ROYALTY_AND_YOU_REWARDED_A_COMMONER_WITH", { ANY: any([L("ROYALTY_AND_A_GIANT_BEAR_HUG"), L("ROYALTY_AND_A_BAG_OF_GOLD_COINS"), L("ROYALTY_AND_A_ROYAL_KNIGHTHOOD"), L("ROYALTY_AND_A_TOUR_OF_THE_PALACE")]), SUBJ: subj, PRAISE: praise }),
            );
          }
          royRespect(-rint(3, 8));
          adjustFame(-rint(3, 8));
          say(L("ROYALTY_AND_A_COMMONER_I_REWARDED_TURNED"));
          notice(
            L("ROYALTY_AND_PLAYED_FOR_A_FOOL"),
            L("ROYALTY_AND_THE_COMMONER_YOU_REWARDED_TURNED"),
          );
        },
      ],
    ],
  });
}
const royRespect = (amount) => {
  state.royal.respect = clamp(state.royal.respect + amount);
};
// =================================================================================================
// 5. ROYALTY MENU AND ROYAL DECREES
// =================================================================================================
function openRoyalty() {
  const royal = state.royal;
  if (!royal || royal.abdicated) {
    return openActivities();
  }
  syncProfile();
  sTitle.textContent = FL_I18N.L("ROYALTY_AND_ROYALTY");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = `<div class="row" data-rinfo="1"><img src="${ROY_RANKS[royal.rank].ico}"><div class="t"><b>${royal.title}</b>${sBar(FL_I18N.L("SETUP_AND_RESPECT"), royal.respect)}</div>${DOTS}</div>
      <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${ROY_ACTS.map(
    ([rowId, label, icon, extra, minAge]) => {
      const allowed = state.age >= minAge && !state.prison;
      return `<div class="row${allowed ? "" : " dis"}"${allowed ? ` data-ra="${rowId}"` : ""}><img src="${label}"><div class="t"><b>${icon}</b><span>${extra}</span></div>${allowed ? DOTS : ""}</div>`;
    },
  ).join("")}`;
  sList.querySelector("[data-rinfo]").onclick = royalInfo;
  sList.querySelectorAll("[data-ra]").forEach((row) => (row.onclick = () => ROY_DO[row.dataset.ra]()));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
function royalInfo() {
  const royal = state.royal;
  jCard({
    tag: FL_I18N.L("JOBS_AND_YOU"),
    person: {
      name: royal.title,
      look: state.look,
      g: PG(),
      age: state.age,
    },
    iconSrc: ROY_RANKS[royal.rank].ico,
    title: royal.title,
    close: true,
    rows: [
      [FL_I18N.L("JOBS_AND_TITLE"), royal.title],
      [FL_I18N.L("RELATIONSHIPS_AND_COUNTRY"), COUNTRIES[state.country][0]],
      [FL_I18N.L("ROYALTY_AND_ACQUIRED"), royal.acquired],
      [L("ROYALTY_AND_ROYAL_SALARY"), usd(royal.salary)],
      [L("WAR_AND_YEARS_SERVED"), royal.years],
      [FL_I18N.L("SPEND_EVENTS_ESTATE"), royal.estate],
    ],
    bars: [[FL_I18N.L("SETUP_AND_RESPECT"), royal.respect]],
  });
}
const ROY_DO = {
  book: () => royalBook(),
  shoot: () => royalMagazine(),
  talk: () => royalTalkShow(),
  honorific() {
    const royal = state.royal;
    jCard({
      tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
      iconSrc: "royal/honorific.png",
      title: FL_I18N.L("ROYALTY_AND_HONORIFIC"),
      close: true,
      lead: `${FL_I18N.L("ROYALTY_AND_CHOOSE_HOW_YOU_WANT_TO")}<div class="roy-pick"><label>${FL_I18N.L("ROYALTY_AND_PICK_YOUR_HONORIFIC")}</label><select id="royHon">${ROY_HONORIFICS.map((hon) => `<option${hon === royal.honorific ? " selected" : ""}>${hon}</option>`).join("")}</select></div>`,
      choices: [
        [
          L("ROYALTY_AND_THAT_SOUNDS_RIGHT"),
          () => {
            const chosen2 = (document.getElementById("royHon") || {}).value || royal.honorific;
            const tooHigh = chosen2 === "Your majesty" && royal.rank !== "monarch";
            royal.honorific = chosen2;
            if (tooHigh) {
              royRespect(-rint(1, 3));
            }
            say(L("ROYALTY_AND_I_ASKED_TO_BE_ADDRESSED", { CHOSEN2: chosen2 }));
            notice(
              tooHigh ? L("ROYALTY_AND_DELUSIONS_OF_GRANDEUR") : L("ROYALTY_AND_AS_YOU_WISH"),
              tooHigh
                ? L("ROYALTY_AND_YOU_DEMANDED_TO_BE_CALLED", { CHOSEN2: chosen2 })
                : L("ROYALTY_AND_FROM_NOW_ON_EVERYONE_WILL", { CHOSEN2: chosen2 }),
              royRefresh,
              true,
            );
          },
        ],
      ],
    });
  },
  law() {
    const royal = state.royal;
    if (royal.lawAt === state.age) {
      return notice(L("ROYALTY_AND_LAW_REVIEW"), L("ROYALTY_AND_YOU_VE_ALREADY_WEIGHED_IN"), null, true);
    }
    const [law, lawType, lawScope, lawAgain] = pickR(ROY_LAWS);
    const lawTitle = typeof law == "function" ? law() : law;
    const vote = (support) => {
      royal.lawAt = royal.activeAt = state.age;
      const agree = support === (lawType === "s");
      royRespect(
        lawScope === "minor"
          ? agree
            ? rint(0, 4)
            : -rint(0, 6)
          : agree
            ? rint(3, 10)
            : lawScope === "major"
              ? -rint(10, 25)
              : -rint(5, 15),
      );
      if (!agree && lawAgain && chance(0.5)) {
        royFame(-rint(2, 8));
      }
      renderStats();
      royRefresh();
      say(
        L("ROYALTY_AND_I_A_PROPOSED_LAW_TO", { VALUE: support ? "supported" : "denounced", VALUE_2: lawTitle[0].toLowerCase() + lawTitle.slice(1), VALUE_3: agree ? L("ROYALTY_AND_THE_PUBLIC_AGREED_WITH_ME") : L("ROYALTY_AND_THE_PUBLIC_DISAGREED_WITH_ME") }),
      );
    };
    jCard({
      tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
      iconSrc: "royal/law.png",
      title: FL_I18N.L("AVATAR_AND_LAW"),
      close: true,
      lead: `${FL_I18N.L("ROYALTY_AND_OFFER_YOUR_SUPPORT_FOR_A", { THE_LAND: theLand() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [[L("ROYALTY_AND_PROPOSED_LAW"), lawTitle]],
      choices: [
        [L("ROYALTY_AND_SUPPORT_IT"), () => vote(true)],
        [L("ROYALTY_AND_DENOUNCE_IT"), () => vote(false)],
      ],
    });
  },
  service() {
    const royal = state.royal;
    const [service, serviceText] = pickR(ROY_SERVICE);
    if (royal.svcAt !== state.age) {
      royal.svcAt = state.age;
      royal.svcN = 0;
    }
    royal.svcN++;
    royal.activeAt = state.age;
    royRespect(royal.svcN === 1 ? rint(2, 4) : royal.svcN <= 3 ? rint(0, 2) : 0);
    fx(
      {
        Happiness: +rint(1, 4),
      },
      "",
    );
    say(serviceText.replace(/^You /, "I ").replace(/\byour\b/g, "my"));
    notice(service, serviceText, royRefresh, true);
  },
  disservice() {
    iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("ROYALTY_AND_ARE_YOU_SURE_YOU_WANT"), () => {
      const [chaos, chaosLine] = pickR(ROY_CHAOS);
      royRespect(-rint(3, 8));
      fx(
        {
          Happiness: +rint(2, 6),
        },
        "",
      );
      say(
        chaos
          .split(". ")[0]
          .replace(/^You /, "I ")
          .replace(/\byour\b/g, "my")
          .replace(/\.?$/, "."),
      );
      notice(
        L("ROYALTY_AND_WATCHING_THE_WORLD_BURN"),
        chaos,
        () => {
          royRefresh();
          if (chance(0.65)) {
            queuePopup(() => royalOutrage(chaosLine));
          }
        },
        true,
      );
    });
  },
  celebrity() {
    const royal = state.royal;
    if (royal.celebAt === state.age) {
      return notice(FL_I18N.L("ACCOUNT_MARKET_CELEBRITY"), L("ROYALTY_AND_YOU_VE_ALREADY_MINGLED_WITH"), null, true);
    }
    royal.celebAt = state.age;
    const celeb = person(25, 70);
    const celebName = celeb.full;
    const possessive2 = celeb.g === "m" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER");
    const [outing, doing] = pickR(ROY_CELEB_OUTINGS);
    state.art;
    jCard({
      tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
      iconSrc: "royal/celebrity.png",
      title: celebName,
      surprise: true,
      lead: `${FL_I18N.L("ROYALTY_AND_INVITES_YOU_TO", { CELEB_NAME: celebName, OUTING: outing })}<br><br>${FL_I18N.L("ROYALTY_AND_WHAT_WILL_YOU_SAY")}`,
      choices: [
        [
          L("ROYALTY_AND_I_D_LOVE_TO"),
          () => {
            const enjoyment = rint(15, 100);
            const enjoymentTwo = rint(15, 100);
            fx(
              {
                Happiness: Math.round((enjoyment - 40) / 10),
              },
              "",
            );
            say(L("ROYALTY_AND_I_WITH_THE", { DOING: doing, PICK_R: pickR(ROY_CELEB_JOBS), CELEB_NAME: celebName }));
            notice(
              pickR([
                L("ROYALTY_AND_NO_AUTOGRAPHS_OKAY"),
                "Star-studded",
                L("ROYALTY_AND_PAPARAZZI_EVERYWHERE"),
                L("ROYALTY_AND_LIVING_THE_DREAM"),
                L("ROYALTY_AND_BRUSH_WITH_FAME"),
              ]),
              L("ROYALTY_AND_YOU_WITH", { DOING: doing, CELEB_NAME: celebName }),
              royRefresh,
              true,
              `<div class="ev-bars nb">${[
                [L("RELATIONSHIPS_AND_YOUR_ENJOYMENT"), enjoyment],
                [FL_I18N.L("ROYALTY_AND_ENJOYMENT", { POSSESSIVE2: possessive2 }), enjoymentTwo],
              ]
                .map(
                  ([label, value]) =>
                    `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i>`,
                )
                .join("")}</div>`,
            );
          },
        ],
        [
          L("22B_NIGHTLIFE_ABSOLUTELY_NOT"),
          () => {
            if (chance(0.3)) {
              fx(
                {
                  Happiness: -1,
                },
                "",
              );
            }
            say(L("ROYALTY_AND_I_BLUNTLY_TURNED_DOWN_AN", { CELEB_NAME: celebName }));
            notice(L("22B_NIGHTLIFE_HARD_PASS"), L("ROYALTY_AND_YOU_TURNED_DOWN_S_INVITATION", { CELEB_NAME: celebName }), royRefresh, true);
          },
        ],
        [
          L("ROYALTY_AND_MAYBE_SOME_OTHER_TIME"),
          () => {
            notice(L("ROYALTY_AND_RAIN_CHECK"), L("ROYALTY_AND_YOU_TOLD_YOU_D_LOVE", { CELEB_NAME: celebName }), royRefresh, true);
          },
        ],
      ],
    });
  },
  execute() {
    const relatives = [
      ...state.family
        .filter((relative) => !relative.dead && famOn(relative) && relAge(relative) >= 0)
        .map((relative) => ({
          p: relative,
          name: `${relative.first} ${relative.last}`,
          label: relTitle(relative).toLowerCase(),
        })),
      ...state.friends.map((relative) => ({
        p: relative,
        name: `${relative.first} ${relative.last}`,
        label: "friend",
        friend: true,
      })),
    ].slice(0, 8);
    if (!relatives.length) {
      return notice(FL_I18N.L("ROYALTY_AND_EXECUTE"), L("ROYALTY_AND_THERE_S_NOBODY_YOU_CAN"), null, true);
    }
    jCard({
      tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
      iconSrc: "royal/execute.png",
      title: FL_I18N.L("ROYALTY_AND_EXECUTE"),
      close: true,
      lead: L("ROYALTY_AND_WHO_WOULD_YOU_LIKE_TO"),
      choices: relatives.map((entry) => [
        `${entry.name} (${capFirst(entry.label)})`,
        () =>
          iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("ROYALTY_AND_ARE_YOU_SURE_YOU_WANT_2", { NAME: entry.name }), () => {
            if (entry.friend) {
              state.friends.splice(state.friends.indexOf(entry.p), 1);
            } else {
              entry.p.dead = true;
              entry.p.diedAt = state.age;
              entry.p.diedAge = relAge(entry.p);
            }
            royRespect(-rint(12, 25));
            state.parents.forEach((kin) => {
              if (!kin.dead) {
                kin.rel = clamp(kin.rel - rint(5, 15));
              }
            });
            say(L("ROYALTY_AND_I_HAD_MY_EXECUTED", { LABEL: entry.label, NAME: entry.name }));
            notice(
              L("ROYALTY_AND_OFF_WITH_THEIR_HEAD"),
              L("ROYALTY_AND_WAS_EXECUTED_BY_ORDER_OF", { NAME: entry.name }),
              () => {
                royRefresh();
                royalExecuted(L("ROYALTY_AND_YOUR_OWN", { LABEL: entry.label, NAME: entry.name }), true);
              },
              true,
            );
          }),
      ]),
    });
  },
  abdicate() {
    iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("ROYALTY_AND_ARE_YOU_SURE_YOU_WANT_3"), () => {
      const royal = state.royal;
      say(L("ROYALTY_AND_I_ABDICATED_MY_TITLE_AS", { TITLE: royal.title }));
      royal.abdicated = true;
      royal.respect = 0;
      royal.salary = 0;
      notice(
        FL_I18N.L("ROYALTY_AND_ABDICATED"),
        L("ROYALTY_AND_YOU_RELINQUISHED_YOUR_TITLE_YOU", { TITLE: royal.title }),
        royRefresh,
        true,
      );
      renderAvatar();
      renderStats();
    });
  },
};
// =================================================================================================
// 6. ROYAL OUTRAGE
// =================================================================================================
const OUTRAGE = {
  base: [
    [2, 6],
    [0, 2],
    [6, 12],
    [1, 4],
  ],
  book: [
    [3, 8],
    [1, 3],
    [10, 20],
    [3, 8],
  ],
  baby: [
    [3, 8],
    [1, 3],
    [10, 20],
    [3, 8],
  ],
  magazine: [
    [5, 10],
    [1, 4],
    [10, 25],
    [4, 10],
  ],
  execution: [
    [3, 10],
    [2, 5],
    [10, 20],
    [5, 12],
  ],
};
function royalOutrage(reason, kind) {
  const royalNow = state.royal;
  if (!royalNow || royalNow.abdicated || state.dead) {
    return;
  }
  const heat = rint(25, 85) + (kind === "execution" || kind === "magazine" ? 10 : 0);
  const [tabloid, press, mob, shock] = OUTRAGE[typeof kind == "string" ? kind : "base"];
  const isText = typeof kind == "string";
  const always = kind === true;
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "emoji/1f92c.png",
    title: L("ROYALTY_AND_PUBLIC_OUTRAGE"),
    surprise: true,
    lead: `${isText ? reason : always ? L("ROYALTY_AND_THE_PUBLIC_IS_DENOUNCING_YOU", { REASON: reason }) : L("ROYALTY_AND_JOURNALISTS_ACROSS_THE_COUNTRY_HAVE", { REASON: reason })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    bars: [[L("ROYALTY_AND_THEIR_ANGER"), Math.min(100, heat), "#b3261e"]],
    choices: [
      [
        isText || always ? FL_I18N.L("FIGHT_EVENTS_APOLOGIZE") : L("DEATH_AND_APOLOGIZE_FOR_MY_ACTIONS"),
        () => {
          const lucky = chance(heat < 50 ? 0.65 : 0.35);
          const lost = rint(...tabloid);
          royRespect(-(lucky ? Math.ceil(lost / 2) : lost));
          royFame(-rint(...press));
          renderStats();
          if (lucky) {
            royalNow.trust = state.age;
            say(L("ROYALTY_AND_I_PUBLICLY_APOLOGIZED_AND_THE"));
            notice(
              L("ROYALTY_AND_APOLOGY_ACCEPTED"),
              L("ROYALTY_AND_THE_PUBLIC_ACCEPTED_YOUR_APOLOGY"),
              royRefresh,
              true,
            );
          } else {
            say(L("ROYALTY_AND_I_PUBLICLY_APOLOGIZED_BUT_NOBODY"));
            notice(L("ROYALTY_AND_TOO_LITTLE_TOO_LATE"), L("ROYALTY_AND_NOBODY_BELIEVED_YOUR_APOLOGY"), royRefresh, true);
          }
        },
      ],
      [
        L("ROYALTY_AND_DENOUNCE_THE_CRITICISM"),
        () => {
          royRespect(-rint(...mob));
          royFame(-rint(...shock));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          royalNow.defiance = (royalNow.defiance || 0) + 1;
          if (heat >= 45 || royalNow.defiance >= 3) {
            royalNow.backlash = state.age;
            royalNow.backlashFor =
              L("ROYALTY_AND_DENOUNCING_THE_PEOPLE_WHO_CRITICIZED") + (isText ? "" : ` for ${reason}`);
          }
          say(L("ROYALTY_AND_I_PUBLICLY_DENOUNCED_MY_CRITICS"));
          notice(
            L("ROYALTY_AND_NOBODY_ASKED_WHAT_YOU_THOUGHT"),
            L("ROYALTY_AND_YOU_PUBLICLY_DENOUNCED_YOUR_CRITICS"),
            royRefresh,
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 7. ROYAL BOOKS, MAGAZINES AND TALK SHOWS
// =================================================================================================
const ROY_BOOKS = {
  memoir: [
    L("ROYALTY_AND_BEHIND_THE_PALACE_DOORS"),
    L("ROYALTY_AND_CROWNED_AND_CONFUSED"),
    L("ROYALTY_AND_MY_ROYAL_LIFE"),
    L("ROYALTY_AND_THE_SPARE_HEIR"),
    L("ROYALTY_AND_TIARAS_AND_TEARS"),
    L("ROYALTY_AND_OFF_WITH_THEIR_HEADS"),
  ],
  kids: [
    L("ROYALTY_AND_THE_LITTLE_CORGI_WHO_WANTED"),
    L("ROYALTY_AND_PRINCESS_PICKLE_GOES_TO_SCHOOL"),
    L("ROYALTY_AND_THE_ROYAL_BEDTIME_BOOK"),
    L("ROYALTY_AND_TEDDY_BEARS_AT_THE_PALACE"),
  ],
  cook: [L("ROYALTY_AND_FIT_FOR_A_KING"), L("ROYALTY_AND_THE_PALACE_KITCHEN"), L("ROYALTY_AND_ROYAL_ROASTS"), L("ROYALTY_AND_TEA_TIME_AT_THE_CASTLE")],
};
const royPay = (lo, hi) =>
  Math.round((rint(lo, hi) * (1 + (state.art.fameOn ? state.art.fame : 0) / 50)) / 1000) * 1000;
const once = (key, text) => {
  const royal = state.royal;
  if (royal[key] === state.age) {
    notice(text, L("CRIME_AND_YOU_VE_ALREADY_DONE_THAT"), null, true);
    return false;
  } else {
    royal[key] = state.age;
    royal.activeAt = state.age;
    return true;
  }
};
function royalBook() {
  state.royal;
  if (!once("bookAt", L("TIMBER_METALS_WRITE_A_BOOK"))) {
    return;
  }
  const publish = (kind, lo, hi) => {
    const title = pickR(ROY_BOOKS[kind]);
    const pay = royPay(lo, hi);
    const kindWord = kind === "memoir" ? "tell-all memoir" : kind === "kids" ? L("ROYALTY_AND_CHILDREN_S_BOOK") : "cookbook";
    state.money += pay;
    royFame(kind === "memoir" ? rint(3, 6) : rint(1, 2));
    if (kind === "kids") {
      royRespect(rint(1, 3));
    }
    renderStats();
    say(L("ROYALTY_AND_I_PUBLISHED_A_AND_EARNED", { KIND_WORD: kindWord, TITLE: title, USD: usd(pay) }));
    const memoir = kind === "memoir" && chance(0.8);
    notice(
      kind === "memoir" ? FL_I18N.L("ROYALTY_AND_BESTSELLER") : FL_I18N.L("ROYALTY_AND_PUBLISHED"),
      L("ROYALTY_AND_YOUR_WAS_PUBLISHED_AND_EARNED", { KIND_WORD: kindWord, TITLE: title, USD: usd(pay) }),
      () => {
        royRefresh();
        if (memoir) {
          queuePopup(() =>
            royalOutrage(
              L("ROYALTY_AND_JOURNALISTS_ACROSS_THE_COUNTRY_HAVE_2", { TITLE: title }),
              "book",
            ),
          );
        }
      },
      true,
    );
  };
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "royal/book.png",
    title: L("TIMBER_METALS_WRITE_A_BOOK"),
    close: true,
    lead: `${FL_I18N.L("ROYALTY_AND_PUBLISHERS_ARE_LINING_UP_TO")}<br><br>${FL_I18N.L("ROYALTY_AND_WHAT_KIND_OF_BOOK_WILL")}`,
    choices: [
      [L("ROYALTY_AND_A_TELL_ALL_MEMOIR"), () => publish("memoir", 200000, 2000000)],
      [L("ROYALTY_AND_A_CHILDREN_S_BOOK"), () => publish("kids", 20000, 150000)],
      [L("ROYALTY_AND_A_ROYAL_COOKBOOK"), () => publish("cook", 30000, 250000)],
    ],
  });
}
const ROY_MAGS = [FL_I18N.L("ROYALTY_AND_PLAYBOY"), L("ROYALTY_AND_VANITY_FAIR"), L("ROYALTY_AND_ROLLING_STONE"), "GQ", FL_I18N.L("ROYALTY_AND_ESQUIRE"), FL_I18N.L("ROYALTY_AND_VOGUE"), FL_I18N.L("ROYALTY_AND_TATLER")];
function royalMagazine() {
  if (!once("shootAt", L("ROYALTY_AND_PHOTO_SHOOT"))) {
    return;
  }
  const mag = pickR(ROY_MAGS.filter((name) => name !== "Playboy"));
  const pick = pickR([FL_I18N.L("ROYALTY_AND_PLAYBOY"), mag]);
  const shoot = (kind) => {
    const fee = royPay(
      ...(kind === "nude" ? [100000, 1500000] : kind === "swim" ? [40000, 400000] : [10000, 120000]),
    );
    const where = kind === "nude" ? pick : mag;
    state.money += fee;
    royFame(kind === "nude" ? rint(4, 9) : kind === "swim" ? rint(2, 5) : rint(1, 3));
    if (kind === "classy") {
      royRespect(rint(0, 2));
    }
    renderStats();
    const shootName =
      kind === "nude"
        ? L("ROYALTY_AND_A_NUDE_PHOTO_SHOOT")
        : kind === "swim"
          ? L("ROYALTY_AND_A_SWIMSUIT_PHOTO_SHOOT")
          : L("ROYALTY_AND_A_ROYAL_PORTRAIT");
    say(L("ROYALTY_AND_I_POSED_FOR_IN_AND", { SHOOT_NAME: shootName, WHERE: where, USD: usd(fee) }));
    const wantsPopup = kind === "nude" || (kind === "swim" && chance(0.25));
    notice(
      L("ROYALTY_AND_COVER_STAR"),
      L("ROYALTY_AND_YOU_POSED_FOR_IN_AND", { SHOOT_NAME: shootName, WHERE: where, USD: usd(fee) }),
      () => {
        royRefresh();
        if (wantsPopup) {
          queuePopup(() =>
            royalOutrage(
              kind === "nude"
                ? L("ROYALTY_AND_THE_PUBLIC_IS_OUTRAGED_THAT", { WHERE: where })
                : L("ROYALTY_AND_THE_PUBLIC_THINKS_YOUR_SWIMSUIT", { WHERE: where }),
              "magazine",
            ),
          );
        }
      },
      true,
    );
  };
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "royal/photoshoot.png",
    title: L("ROYALTY_AND_PHOTO_SHOOT"),
    close: true,
    lead: `${FL_I18N.L("ROYALTY_AND_WANTS_YOU_FOR_A_PHOTO", { MAG: mag })}<br><br>${FL_I18N.L("ROYALTY_AND_WHAT_KIND_OF_SHOOT_WILL")}`,
    choices: [
      [L("ROYALTY_AND_A_CLASSY_ROYAL_PORTRAIT"), () => shoot("classy")],
      [L("ROYALTY_AND_A_SWIMSUIT_SHOOT"), () => shoot("swim")],
      [L("ROYALTY_AND_A_NUDE_SHOOT"), () => shoot("nude")],
    ],
  });
}
const ROY_SHOWS = [
  L("ROYALTY_AND_LATE_NIGHT_LIVE"),
  L("ROYALTY_AND_THE_MORNING_COUCH"),
  L("ROYALTY_AND_TONIGHT_WITH_TYLER"),
  L("ROYALTY_AND_THE_CHAT_SHOW"),
  L("ROYALTY_AND_WEEKEND_GOSSIP_HOUR"),
  L("ROYALTY_AND_SUNDAY_NIGHT_TALK"),
];
function royalTalkShow() {
  if (!once("talkAt", L("ROYALTY_AND_TALK_SHOW"))) {
    return;
  }
  const show = pickR(ROY_SHOWS);
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "royal/talkshow.png",
    title: show,
    close: true,
    lead: `${FL_I18N.L("ROYALTY_AND_YOU_VE_BEEN_INVITED_TO", { SHOW: show })}<br><br>${FL_I18N.L("ROYALTY_AND_WHAT_WILL_YOU_TALK_ABOUT")}`,
    choices: [
      [
        L("ROYALTY_AND_YOUR_CHARITY_WORK"),
        () => {
          royRespect(rint(1, 3));
          royFame(rint(1, 3));
          renderStats();
          say(L("ROYALTY_AND_I_TALKED_ABOUT_MY_CHARITY", { SHOW: show }));
          notice(L("ROYALTY_AND_GOOD_PRESS"), L("ROYALTY_AND_YOU_TALKED_ABOUT_YOUR_CHARITY"), royRefresh, true);
        },
      ],
      [
        L("ROYALTY_AND_EMBARRASSING_ROYAL_STORIES"),
        () => {
          royFame(rint(2, 5));
          royRespect(-rint(0, 3));
          renderStats();
          say(L("ROYALTY_AND_I_TOLD_EMBARRASSING_ROYAL_STORIES", { SHOW: show }));
          notice(
            L("ROYALTY_AND_RATINGS_GOLD"),
            L("ROYALTY_AND_YOU_TOLD_EMBARRASSING_STORIES_ABOUT"),
            royRefresh,
            true,
          );
        },
      ],
      [
        L("ROYALTY_AND_PROMOTE_YOUR_ROYAL_AGENDA"),
        () => {
          royFame(rint(1, 3));
          renderStats();
          say(L("ROYALTY_AND_I_PROMOTED_MY_ROYAL_AGENDA", { SHOW: show }));
          notice(
            FL_I18N.L("ROYALTY_AND_SOAPBOX"),
            L("ROYALTY_AND_YOU_USED_YOUR_TIME_ON", { SHOW: show }),
            () => {
              royRefresh();
              if (chance(0.7)) {
                queuePopup(() => royalOutrage(L("ROYALTY_AND_PROMOTING_YOUR_ROYAL_AGENDA_ON"), true));
              }
            },
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 8. REVOLTS, EXECUTIONS AND HONORIFICS
// =================================================================================================
function royalExecuted(what, forced) {
  const royal = state.royal;
  if (royal) {
    royal.executions = (royal.executions || 0) + 1;
    if (forced || chance(0.6)) {
      queuePopup(() =>
        royalOutrage(
          L("ROYALTY_AND_THE_PUBLIC_IS_HORRIFIED_THAT", { WHAT: what, VALUE: royal.executions > 1 ? L("ROYALTY_AND_IT_IS_THE_EXECUTION_YOU", { VALUE: ["", "", "second", "third", "fourth", "fifth"][royal.executions] || `${royal.executions}th` }) : "" }),
          "execution",
        ),
      );
    }
  }
}
function royalRevolt() {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead || royal.rank !== "monarch") {
    return;
  }
  const crowd = (rint(20, 400) * 1000).toLocaleString("en-US");
  const land = theLand();
  const apology = (text) => {
    royal.respect = clamp(royal.respect + rint(8, 15));
    royal.lowYears = 0;
    say(text);
    notice(
      L("ROYALTY_AND_LONG_LIVE_THE_CROWN"),
      `${text.replace(/^I /, "You ").replace(/\bmy\b/g, "your")}`,
      royRefresh,
      true,
    );
  };
  const overthrow = (exiled, prefix) => {
    say(L("ROYALTY_AND_I_WAS_OVERTHROWN_AS_THE", { TITLE: royal.title, VALUE: exiled ? FL_I18N.L("ROYALTY_AND_AND_EXILED_FROM", { LAND: land }) : "" }));
    royal.abdicated = true;
    royal.deposed = true;
    royal.exiled = !!exiled;
    royal.respect = 0;
    royal.salary = 0;
    state.money = Math.round(state.money * (exiled ? 0.03 : 0.1));
    state.props = state.props.filter((ruler) => !ruler.royal);
    state.art.fame = clamp(state.art.fame - rint(10, 25));
    renderAvatar();
    renderStats();
    notice(
      exiled ? FL_I18N.L("ROYALTY_AND_EXILED") : FL_I18N.L("ROYALTY_AND_OVERTHROWN"),
      exiled
        ? L("ROYALTY_AND_YOU_WERE_STRIPPED_OF_YOUR", { PREFIX: prefix })
        : L("ROYALTY_AND_YOU_WERE_STRIPPED_OF_YOUR_2", { PREFIX: prefix }),
      royRefresh,
      true,
    );
  };
  const pacify = (text) => {
    say(text);
    notice(
      L("ROYALTY_AND_OFF_WITH_YOUR_HEAD"),
      text.replace(/^I /, "You ").replace(/\bmy\b/g, "your"),
      () => die(L("ROYALTY_AND_AN_ANGRY_MOB")),
      true,
    );
  };
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "emoji/1f451.png",
    title: L("ROYALTY_AND_ROYAL_REVOLT"),
    surprise: true,
    lead: `${FL_I18N.L("ROYALTY_AND_A_CROWD_OF_ANGRY_CITIZENS", { CROWD: crowd })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    bars: [
      [FL_I18N.L("SETUP_AND_RESPECT"), royal.respect],
      [L("ROYALTY_AND_THEIR_ANGER"), rint(80, 100), "#b3261e"],
    ],
    choices: [
      [
        FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
        () => {
          const roll = Math.random();
          if (roll < 0.35) {
            return apology(L("ROYALTY_AND_I_APOLOGIZED_TO_MY_PEOPLE"));
          } else if (roll < 0.9) {
            return overthrow(chance(0.4), L("ROYALTY_AND_YOUR_APOLOGY_FELL_ON_DEAF"));
          } else {
            pacify(L("ROYALTY_AND_I_APOLOGIZED_TO_THE_MOB"));
            return;
          }
        },
      ],
      [
        L("ROYALTY_AND_INSULT_THE_PEOPLE"),
        () => {
          const roll = Math.random();
          if (roll < 0.12) {
            return apology(L("ROYALTY_AND_I_INSULTED_THE_MOB_FROM"));
          } else if (roll < 0.55) {
            return overthrow(true, L("ROYALTY_AND_YOUR_INSULTS_ONLY_MADE_THE"));
          } else {
            pacify(L("ROYALTY_AND_I_INSULTED_THE_ANGRY_MOB"));
            return;
          }
        },
      ],
      [
        L("MILEV_GENERAL_ACCEPT_YOUR_FATE"),
        () => {
          if (chance(0.92)) {
            return overthrow(chance(0.5), L("ROYALTY_AND_YOU_GAVE_UP_THE_THRONE"));
          }
          pacify(L("ROYALTY_AND_I_SURRENDERED_TO_THE_MOB"));
        },
      ],
    ],
  });
}
function royalHonorificSlip() {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead) {
    return;
  }
  const commoner = person(18, 75);
  const pronoun = commoner.him;
  const honorific = pickR(ROY_HONORIFICS.filter((hon) => hon !== royal.honorific));
  const setting = pickR([
    L("ROYALTY_AND_A_WAITER_NAMED", { FULL: commoner.full }),
    L("ROYALTY_AND_A_PALACE_GUARD_NAMED", { FULL: commoner.full }),
    L("ROYALTY_AND_A_REPORTER_NAMED", { FULL: commoner.full }),
    L("ROYALTY_AND_A_TOURIST_NAMED", { FULL: commoner.full }),
    L("ROYALTY_AND_A_SHOPKEEPER_NAMED", { FULL: commoner.full }),
    L("ROYALTY_AND_THE_MAYOR", { FULL: commoner.full }),
  ]);
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    iconSrc: "emoji/1f621.png",
    title: L("ROYALTY_AND_INCORRECT_HONORIFIC"),
    surprise: true,
    lead: `${FL_I18N.L("ROYALTY_AND_ADDRESSED_YOU_AS_INSTEAD_OF", { PICK_R: pickR([L("ROYALTY_AND_AT_A_STATE_BANQUET"), L("ROYALTY_AND_DURING_A_RIBBON_CUTTING_CEREMONY"), L("ROYALTY_AND_WHILE_TOURING_A_LOCAL_FACTORY"), L("ROYALTY_AND_ON_A_ROYAL_WALKABOUT"), L("ROYALTY_AND_AT_A_CHARITY_GALA")]), SETTING: setting, HONORIFIC: honorific, HONORIFIC_2: royal.honorific })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("MILEV_GENERAL_IGNORE_IT"),
        () => {
          royRespect(rint(0, 2));
          say(L("ROYALTY_AND_I_LET_IT_SLIDE_WHEN", { HONORIFIC: honorific }));
          notice(
            FL_I18N.L("ROYALTY_AND_GRACIOUS"),
            L("ROYALTY_AND_YOU_LET_THE_MISTAKE_SLIDE", { CAP_FIRST: capFirst(commoner.he) }),
            royRefresh,
            true,
          );
        },
      ],
      [
        FL_I18N.L("WAR_AND_INSULT_2", { PRONOUN: pronoun }),
        () => {
          royRespect(-rint(1, 3));
          say(L("ROYALTY_AND_I_INSULTED_FOR_CALLING_ME", { FULL: commoner.full, HONORIFIC: honorific }));
          notice(
            L("ROYALTY_AND_ROYAL_TANTRUM"),
            L("ROYALTY_AND_YOU_TOLD_THAT", { FULL: commoner.full, HE: commoner.he, PICK_R: pickR([L("ROYALTY_AND_HAS_THE_MANNERS_OF_A"), L("ROYALTY_AND_SHOULD_GO_BACK_TO_SCHOOL"), L("ROYALTY_AND_IS_A_DISGRACE_TO_THE")]) }),
            royRefresh,
            true,
          );
        },
      ],
      [
        L("ROYALTY_AND_HAVE_IMPRISONED", { PRONOUN: pronoun }),
        () => {
          royRespect(-rint(4, 8));
          say(L("ROYALTY_AND_I_HAD_IMPRISONED_FOR_CALLING", { FULL: commoner.full, HONORIFIC: honorific }));
          notice(
            L("ROYALTY_AND_TO_THE_DUNGEON"),
            L("ROYALTY_AND_YOU_HAD_THROWN_IN_THE", { FULL: commoner.full }),
            royRefresh,
            true,
          );
        },
      ],
      ...(royal.rank === "monarch"
        ? [
            [
              L("ROYALTY_AND_HAVE_EXECUTED", { PRONOUN: pronoun }),
              () => {
                royRespect(-rint(10, 18));
                say(L("ROYALTY_AND_I_HAD_EXECUTED_FOR_CALLING", { FULL: commoner.full, HONORIFIC: honorific }));
                notice(
                  L("ROYALTY_AND_OFF_WITH_THEIR_HEAD"),
                  L("ROYALTY_AND_WAS_EXECUTED_FOR_GETTING_YOUR", { FULL: commoner.full }),
                  () => {
                    royRefresh();
                    royalExecuted(L("ROYALTY_AND_FOR_GETTING_YOUR_TITLE_WRONG", { FULL: commoner.full }), true);
                  },
                  true,
                );
              },
            ],
          ]
        : []),
    ],
  });
}
function royalClassmate() {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead || !state.school) {
    return;
  }
  const chum = person(Math.max(5, state.age - 1), state.age + 1);
  const pronoun = chum.him;
  const subj = chum.he;
  const noun = royWord(royal.rank, PG()).toLowerCase();
  const line = pickR([
    L("ROYALTY_AND_YOU_ARE_THE_COOLEST_IN", { NOUN: noun }),
    L("ROYALTY_AND_YOU_HAVE_THE_NICEST_CROWN", { SUBJ: subj }),
    L("ROYALTY_AND_IT_MUST_BE_AMAZING_BEING", { NOUN: noun }),
    L("ROYALTY_AND_YOU_ARE_FAVORITE_MEMBER_OF", { VALUE: chum.g === "m" ? "his" : "her" }),
    L("ROYALTY_AND_YOU_ARE_WAY_SMARTER_THAN"),
  ]);
  jCard({
    tag: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
    person: {
      name: chum.full,
      look: chum.look,
      g: chum.g,
      age: chum.age,
      mood: "happy",
    },
    iconSrc: "emoji/1f3eb.png",
    title: L("ROYALTY_AND_ROYAL_CLASSMATE"),
    surprise: true,
    lead: `${FL_I18N.L("ROYALTY_AND_YOUR_CLASSMATE_TOLD_YOU_THAT", { FULL: chum.full, LINE: line })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        FL_I18N.L("WAR_AND_COMPLIMENT", { PRONOUN: pronoun }),
        () => {
          royRespect(rint(1, 2));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          say(L("ROYALTY_AND_I_COMPLIMENTED_MY_CLASSMATE", { FULL: chum.full }));
          notice(
            L("ROYALTY_AND_FRIENDLY_ROYAL"),
            L("ROYALTY_AND_YOU_TOLD_THAT_BEAMED_ALL", { FULL: chum.full, SUBJ: subj, PICK_R: pickR([L("ROYALTY_AND_HAS_GREAT_TASTE"), L("ROYALTY_AND_IS_VERY_KIND"), L("ROYALTY_AND_IS_THE_BEST_IN_CLASS")]), CAP_FIRST: capFirst(subj) }),
            royRefresh,
            true,
          );
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_IGNORE_2", { PRONOUN: pronoun }),
        () => {
          if (chance(0.6)) {
            return say(L("ROYALTY_AND_I_IGNORED_MY_CLASSMATE", { FULL: chum.full }));
          }
          royRespect(-rint(1, 2));
          say(L("ROYALTY_AND_I_IGNORED_MY_CLASSMATE_AND", { FULL: chum.full }));
          notice(
            "Stuck-up",
            L("ROYALTY_AND_YOU_IGNORED_NOW_THE_WHOLE", { FULL: chum.full }),
            royRefresh,
            true,
          );
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_REWARD_2", { PRONOUN: pronoun }),
        () => {
          royRespect(rint(2, 5));
          say(
            L("ROYALTY_AND_I_REWARDED_MY_CLASSMATE_WITH", { FULL: chum.full, PICK_R: pickR([L("ROYALTY_AND_A_TOUR_OF_THE_PALACE"), L("ROYALTY_AND_A_RIDE_IN_THE_ROYAL"), L("ROYALTY_AND_A_SIGNED_ROYAL_PORTRAIT")]) }),
          );
          notice(
            L("ROYALTY_AND_ROYAL_FAVOR"),
            L("ROYALTY_AND_YOU_REWARDED_TOLD_EVERYONE_AT", { FULL: chum.full, CAP_FIRST: capFirst(subj) }),
            royRefresh,
            true,
          );
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_PUNISH_2", { PRONOUN: pronoun }),
        () => {
          royRespect(-rint(3, 6));
          fx(
            {
              Happiness: 1,
            },
            "",
          );
          say(L("ROYALTY_AND_I_HAD_MY_CLASSMATE_PUNISHED", { FULL: chum.full }));
          notice(
            L("DEATH_AND_TEACHER_S_PET"),
            L("ROYALTY_AND_YOU_HAD_SENT_TO_DETENTION", { FULL: chum.full }),
            royRefresh,
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 9. PROPERTIES
// =================================================================================================
SND.ghost = new Audio("sounds/a16_sndGhost.wav");
const isHaunted = (prop) => /-haunted$/.test(prop.sprite);
const propLabel = (prop) => (prop.title ? `${prop.title} <em>(${prop.name})</em>` : prop.name);
function openProperties() {
  syncProfile();
  sTitle.textContent = FL_I18N.L("ROYALTY_AND_PROPERTIES");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_OWNED")}</div>` +
    (state.props.length
      ? state.props
          .map(
            (prop, id) =>
              `<div class="row" data-own="${id}">${houseRowImg(prop)}<div class="t"><b>${propLabel(prop)}</b><div class="rel">${FL_I18N.L("HOUSING_CARS_CONDITION")} <i><u style="width:${Math.max(2, prop.cond)}%;background:${barCol(prop.cond)}"></u></i></div></div>${CHEV}</div>`,
          )
          .join("")
      : `<div class="row dis"><div class="t"><b>${FL_I18N.L("ROYALTY_AND_NO_PROPERTIES")}</b><span>${FL_I18N.L("ROYALTY_AND_YOU_DON_T_OWN_ANY")}</span></div></div>`);
  sList
    .querySelectorAll("[data-own]")
    .forEach((row) => (row.onclick = () => openPropertyScreen(state.props[+row.dataset.own])));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
function openPropertyScreen(prop) {
  if (!state.props.includes(prop)) {
    return openProperties();
  }
  ensureGhosts(prop);
  const item = (key, label, icon, extra, dots = DOTS) =>
    `<div class="row" data-pa="${key}"><img src="${label}"><div class="t"><b>${icon}</b>${extra}</div>${dots}</div>`;
  sTitle.textContent = prop.name.toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openProperties;
  sList.innerHTML = `<div class="row" data-pa="card">${houseRowImg(prop)}<div class="t"><b>${prop.title || prop.name}</b><span>${FL_I18N.L("ROYALTY_AND_VIEW_YOUR_BR_BA", { BR: prop.br, BA: prop.ba, TO_LOWER_CASE: prop.name.toLowerCase() })}</span></div>${DOTS}</div>
      <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${isPenthouse(prop) ? item("amenities", "amenity/amenities.png", FL_I18N.L("ROYALTY_AND_AMENITIES"), `<span>${FL_I18N.L("ROYALTY_AND_ENJOY_YOUR_PENTHOUSE_AMENITIES")}</span>`, CHEV) : ""}${item("party", "ghost/party.png", FL_I18N.L("KID_EVENTS_PARTY"), `<span>${FL_I18N.L("ROYALTY_AND_THROW_A_HOUSE_PARTY")}</span>`)}${item("renovate", "ghost/renovate.png", FL_I18N.L("ROYALTY_AND_RENOVATE"), `<span>${FL_I18N.L("ROYALTY_AND_UNDERTAKE_A_RENOVATION_PROJECT")}</span>`)}${isHaunted(prop) ? item("spirits", "ghost/ghost.png", FL_I18N.L("ROYALTY_AND_SPIRITS"), sBar(FL_I18N.L("ROYALTY_AND_HAUNTEDNESS"), haunt(prop)), CHEV) : ""}${item("sell", "pets/ui-sell.png", prop.forSale ? L("ROYALTY_AND_FOR_SALE") : FL_I18N.L("HOUSING_CARS_SELL"), `<span>${prop.forSale ? L("HOUSING_CARS_LISTED_FOR", { USD: usd(prop.forSale.price) }) : L("ROYALTY_AND_PUT_IT_ON_THE_MARKET")}</span>`)}`;
  const actions = {
    card: () => propertyCard(prop, true),
    party: () => houseParty(prop),
    renovate: () => renovateCard(prop),
    spirits: () => openSpirits(prop),
    sell: () => sellHouseCard(prop),
    amenities: () => {
      play("choice");
      openAmenities(prop);
    },
  };
  sList.querySelectorAll("[data-pa]").forEach((row) => (row.onclick = () => actions[row.dataset.pa]()));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
const isPenthouse = (prop) => /penthouse/i.test(prop.name || "") || /^house24\b/.test(prop.sprite || "");
// =================================================================================================
// 10. AMENITIES AND DEMOLISHING
// =================================================================================================
const AMENITIES = [
  [
    "firepit",
    L("ROYALTY_AND_FIRE_PIT"),
    L("ROYALTY_AND_GET_TOASTY_NEXT_TO_OPEN"),
    [
      L("ROYALTY_AND_YOU_ROASTED_MARSHMALLOWS_BY_THE"),
      L("ROYALTY_AND_YOU_SAT_BY_THE_FIRE"),
    ],
  ],
  [
    "gym",
    FL_I18N.L("JOBS_GYM"),
    L("ROYALTY_AND_WORK_OUT_IN_YOUR_HOME"),
    [L("ROYALTY_AND_YOU_CRUSHED_A_WORKOUT_IN"), L("ROYALTY_AND_YOU_HIT_A_NEW_PERSONAL")],
    {
      Health: [2, 5],
    },
  ],
  [
    "patio",
    FL_I18N.L("ROYALTY_AND_PATIO"),
    L("ROYALTY_AND_ENJOY_THE_OUTSIDE_ON_YOUR"),
    [L("ROYALTY_AND_YOU_SIPPED_LEMONADE_ON_YOUR"), L("ROYALTY_AND_YOU_HAD_BRUNCH_OUT_ON")],
  ],
  [
    "hottub",
    L("RELATIONSHIPS_AND_HOT_TUB"),
    L("ROYALTY_AND_SIT_AND_SOAK_IN_YOUR"),
    [L("ROYALTY_AND_YOU_SOAKED_IN_THE_HOT"), L("ROYALTY_AND_YOU_RELAXED_IN_THE_BUBBLING")],
    {
      Health: [1, 2],
    },
  ],
  [
    "theater",
    L("ROYALTY_AND_HOME_THEATER"),
    L("ROYALTY_AND_WATCH_A_MOVIE_AT_HOME"),
    [
      L("ROYALTY_AND_YOU_WATCHED_A_BLOCKBUSTER_ON"),
      L("ROYALTY_AND_YOU_HAD_A_MOVIE_MARATHON"),
    ],
  ],
  [
    "yoga",
    L("ROYALTY_AND_YOGA_STUDIO"),
    L("ROYALTY_AND_GET_ZEN_IN_YOUR_YOGA"),
    [
      L("ROYALTY_AND_YOU_FOUND_YOUR_INNER_PEACE"),
      L("ROYALTY_AND_YOU_HELD_A_PERFECT_TREE"),
    ],
    {
      Health: [1, 3],
    },
  ],
  [
    "pool",
    L("JOBS_SWIMMING_POOL"),
    L("ROYALTY_AND_TAKE_A_DIP_IN_YOUR"),
    [L("ROYALTY_AND_YOU_SWAM_LAPS_IN_YOUR"), L("ROYALTY_AND_YOU_FLOATED_AROUND_YOUR_POOL")],
    {
      Health: [1, 3],
    },
  ],
  [
    "studio",
    L("ROYALTY_AND_RECORDING_STUDIO"),
    L("ROYALTY_AND_LAY_DOWN_TRACKS_IN_YOUR"),
    [
      L("ROYALTY_AND_YOU_LAID_DOWN_A_FRESH"),
      L("ROYALTY_AND_YOU_SPENT_THE_NIGHT_FREESTYLING"),
    ],
  ],
  [
    "gameroom",
    L("ROYALTY_AND_GAME_ROOM"),
    L("ROYALTY_AND_CHALLENGE_FRIENDS_TO_YOUR_FAVORITE"),
    [
      L("ROYALTY_AND_YOU_CHALLENGED_YOUR_FRIENDS_IN"),
      L("ROYALTY_AND_YOU_SPENT_HOURS_PLAYING_VIDEO"),
    ],
  ],
  [
    "basketball",
    L("ROYALTY_AND_BASKETBALL_COURT"),
    L("ROYALTY_AND_SHOOT_HOOPS_ON_YOUR_PRIVATE"),
    [L("ROYALTY_AND_YOU_SHOT_HOOPS_ON_YOUR"), L("ROYALTY_AND_YOU_SANK_A_BUZZER_BEATER")],
    {
      Health: [1, 3],
    },
  ],
  [
    "tennis",
    L("ROYALTY_AND_TENNIS_COURT"),
    L("ROYALTY_AND_PRACTICE_YOUR_SERVE_AT_HOME"),
    [L("ROYALTY_AND_YOU_PRACTICED_YOUR_SERVE_ON"), L("ROYALTY_AND_YOU_ACED_A_FRIENDLY_MATCH")],
    {
      Health: [1, 3],
    },
  ],
  [
    "bowling",
    L("JOBS_BOWLING_ALLEY"),
    L("ROYALTY_AND_ROLL_A_STRIKE_IN_YOUR"),
    [L("ROYALTY_AND_YOU_ROLLED_A_STRIKE_IN"), L("ROYALTY_AND_YOU_BOWLED_A_FEW_GAMES")],
  ],
  [
    "sauna",
    FL_I18N.L("ROYALTY_AND_SAUNA"),
    L("ROYALTY_AND_UNWIND_IN_YOUR_PRIVATE_SAUNA"),
    [L("ROYALTY_AND_YOU_SWEATED_OUT_YOUR_STRESS"), L("ROYALTY_AND_YOU_UNWOUND_IN_YOUR_PRIVATE")],
    {
      Health: [1, 2],
    },
  ],
  [
    "library",
    FL_I18N.L("JOBS_LIBRARY"),
    L("ROYALTY_AND_GET_LOST_IN_A_GOOD"),
    [
      L("ROYALTY_AND_YOU_GOT_LOST_IN_A"),
      L("ROYALTY_AND_YOU_READ_A_CLASSIC_NOVEL"),
    ],
    {
      Smarts: [1, 3],
    },
  ],
  [
    "wine",
    L("ROYALTY_AND_WINE_CELLAR"),
    L("ROYALTY_AND_STORE_YOUR_FAVORITE_VINTAGE_WINES"),
    [L("ROYALTY_AND_YOU_UNCORKED_A_VINTAGE_BOTTLE"), L("ROYALTY_AND_YOU_ADDED_A_RARE_BOTTLE")],
  ],
  [
    "rooftop",
    L("ROYALTY_AND_ROOFTOP_LOUNGE"),
    L("ROYALTY_AND_RELAX_ABOVE_IT_ALL"),
    [
      L("ROYALTY_AND_YOU_WATCHED_THE_SUNSET_FROM"),
      L("ROYALTY_AND_YOU_RELAXED_ABOVE_THE_CITY"),
    ],
  ],
  [
    "greenhouse",
    FL_I18N.L("ROYALTY_AND_GREENHOUSE"),
    L("ROYALTY_AND_GROW_PLANTS_ALL_YEAR_ROUND"),
    [L("ROYALTY_AND_YOU_TENDED_TO_THE_PLANTS"), L("ROYALTY_AND_YOU_HARVESTED_FRESH_TOMATOES_FROM")],
  ],
  [
    "aquarium",
    FL_I18N.L("KID_EVENTS_AQUARIUM"),
    L("ROYALTY_AND_ENJOY_YOUR_OWN_UNDERWATER_WORLD"),
    [L("ROYALTY_AND_YOU_WATCHED_THE_FISH_SWIM"), L("ROYALTY_AND_YOU_FED_THE_FISH_IN")],
  ],
  [
    "spa",
    L("ROYALTY_AND_PRIVATE_SPA"),
    L("ROYALTY_AND_TREAT_YOURSELF_TO_A_DAY"),
    [L("ROYALTY_AND_YOU_TREATED_YOURSELF_TO_A"), L("ROYALTY_AND_YOU_GOT_A_MASSAGE_IN")],
    {
      Looks: [1, 2],
    },
  ],
];
function openAmenities(prop) {
  if (!state.props.includes(prop)) {
    return openProperties();
  }
  prop.amen ||= AMENITIES.map((pair) => pair[0]);
  prop.amenUsed ||= {};
  const list = AMENITIES.filter((amenity) => prop.amen.includes(amenity[0]));
  sTitle.textContent = FL_I18N.L("ROYALTY_AND_AMENITIES_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openPropertyScreen(prop);
  sList.innerHTML =
    (list.length
      ? list
          .map(
            ([key, label, icon]) =>
              `<div class="row" data-am="${key}"><img src="amenity/${key}.png"><div class="t"><b>${label}</b><span>${icon}</span></div>${DOTS}</div>`,
          )
          .join("")
      : `<div class="row dis"><div class="t"><b>${FL_I18N.L("ROYALTY_AND_NO_AMENITIES")}</b><span>${FL_I18N.L("ROYALTY_AND_YOU_DEMOLISHED_ALL_OF_YOUR")}</span></div></div>`) +
    (list.length
      ? `<div class="amen-demo" data-demo><img src="amenity/demolish.png" alt=""><span>${FL_I18N.L("ROYALTY_AND_DEMOLISH_AMENITY_2")}</span></div>`
      : "");
  sList.querySelectorAll("[data-am]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        useAmenity(
          prop,
          AMENITIES.find((pair) => pair[0] === row.dataset.am),
        );
      }),
  );
  const demo = sList.querySelector("[data-demo]");
  if (demo) {
    demo.onclick = () => {
      play("choice");
      demolishCard(prop);
    };
  }
  sList.scrollTop = 0;
  screen.classList.add("open");
}
function useAmenity(prop, [key, amenity, , pool, nudges = {}]) {
  if (prop.amenUsed[key] === state.age) {
    return notice(
      amenity,
      L("ROYALTY_AND_YOU_ALREADY_ENJOYED_YOUR_THIS", { TO_LOWER_CASE: amenity.toLowerCase() }),
      null,
      true,
    );
  }
  prop.amenUsed[key] = state.age;
  const happy = rint(4, 10);
  const looks = rint(55, 100);
  const change = {
    Happiness: happy,
  };
  for (const amenityKey in nudges) {
    change[amenityKey] = rint(...nudges[amenityKey]);
  }
  fx(change, "");
  const line = any(pool);
  say(
    line
      .replace(/^You /, "I ")
      .replace(/\byour\b/g, "my")
      .replace(/\byou\b/g, "I"),
  );
  var label;
  var bar;
  notice(
    amenity,
    line,
    () => openAmenities(prop),
    true,
    `<div class="ev-bars nb">${((label = FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT")), (bar = looks), `<b>${label}</b><i><u style="width:${Math.max(3, bar)}%;background:${barCol(bar)}"></u></i>`)}</div>`,
  );
}
function demolishCard(prop) {
  const list = AMENITIES.filter((pair) => prop.amen.includes(pair[0]));
  jCard({
    tag: FL_I18N.L("HOUSING_CARS_PROPERTY"),
    iconSrc: "amenity/demolish.png",
    title: L("ROYALTY_AND_DEMOLISH_AMENITY"),
    close: () => openAmenities(prop),
    lead: L("ROYALTY_AND_WHICH_AMENITY_DO_YOU_WANT", { TO_LOWER_CASE: prop.name.toLowerCase() }),
    choices: list.map(([name, amenity]) => [
      amenity,
      () =>
        iosConfirm(
          FL_I18N.L("ROYALTY_AND_DEMOLISH"),
          L("ROYALTY_AND_ARE_YOU_SURE_YOU_WANT_4", { TO_LOWER_CASE: amenity.toLowerCase() }),
          () => {
            prop.amen = prop.amen.filter((other) => other !== name);
            new Audio("sounds/a16_sndAmenityRenovation.wav").play().catch(() => {});
            say(L("ROYALTY_AND_I_DEMOLISHED_THE_IN_MY", { TO_LOWER_CASE: amenity.toLowerCase(), TO_LOWER_CASE_2: prop.name.toLowerCase() }));
            notice(
              FL_I18N.L("ROYALTY_AND_DEMOLISHED"),
              L("ROYALTY_AND_YOU_DEMOLISHED_THE_IN_YOUR", { TO_LOWER_CASE: amenity.toLowerCase(), TO_LOWER_CASE_2: prop.name.toLowerCase() }),
              () => openAmenities(prop),
              true,
            );
          },
        ),
    ]),
  });
}
// =================================================================================================
// 11. SELLING HOUSES
// =================================================================================================
const OLD_HOUSE_BUYERS = [
  L("ROYALTY_AND_A_RETIRED_SEA_CAPTAIN"),
  L("ROYALTY_AND_A_YOUNG_FARMING_COUPLE"),
  L("ROYALTY_AND_A_RAILROAD_MAN"),
  L("ROYALTY_AND_A_WIDOW_WITH_FIVE_CHILDREN"),
  L("ROYALTY_AND_A_WEALTHY_MERCHANT"),
  "a schoolteacher",
  "a banker",
  "a blacksmith",
  L("ROYALTY_AND_A_NEWLYWED_COUPLE"),
  L("ROYALTY_AND_A_GOLD_RUSH_MILLIONAIRE"),
  L("ROYALTY_AND_AN_IMMIGRANT_FAMILY"),
  L("ROYALTY_AND_A_COUNTRY_DOCTOR"),
  L("ROYALTY_AND_A_CATTLE_BARON"),
  L("ROYALTY_AND_A_RIVERBOAT_GAMBLER"),
  L("ROYALTY_AND_A_PARSON_AND_HIS_FAMILY"),
  L("ROYALTY_AND_A_MILL_OWNER"),
  L("ROYALTY_AND_A_LAND_SPECULATOR"),
  L("ROYALTY_AND_A_RETIRED_COLONEL"),
];
const houseBuyer = () => pickR(isOldEra() ? OLD_HOUSE_BUYERS : HOUSE_BUYERS);
const HOUSE_BUYERS = [
  L("ROYALTY_AND_A_CRYPTO_TRADER"),
  L("ROYALTY_AND_A_RETIRED_OLD_MAN"),
  L("ROYALTY_AND_A_MAFIA_BOSS"),
  L("ROYALTY_AND_A_FAMILY_OF_5"),
  L("ROYALTY_AND_A_YOUNG_COUPLE"),
  L("ROYALTY_AND_A_FAMOUS_RAPPER"),
  L("ROYALTY_AND_A_TECH_STARTUP_FOUNDER"),
  L("ROYALTY_AND_A_DIVORCED_DENTIST"),
  L("ROYALTY_AND_A_PRO_WRESTLER"),
  L("ROYALTY_AND_A_WIDOW_AND_HER_3"),
  L("ROYALTY_AND_A_REAL_ESTATE_FLIPPER"),
  L("ROYALTY_AND_A_PROFESSIONAL_POKER_PLAYER"),
  L("ROYALTY_AND_A_SOAP_OPERA_ACTRESS"),
  L("ROYALTY_AND_A_NEWLYWED_COUPLE"),
  L("ROYALTY_AND_AN_ECCENTRIC_BILLIONAIRE"),
  L("ROYALTY_AND_A_RETIRED_NFL_PLAYER"),
  L("ROYALTY_AND_A_GROUP_OF_COLLEGE_ROOMMATES"),
  L("ROYALTY_AND_A_HEAVY_METAL_DRUMMER"),
  L("ROYALTY_AND_A_NERVOUS_FIRST_TIME_BUYER"),
  L("HOUSING_CARS_A_TIKTOK_INFLUENCER"),
  L("ROYALTY_AND_A_DOOMSDAY_PREPPER"),
  L("ROYALTY_AND_A_FAMILY_OF_8"),
  L("ROYALTY_AND_A_HOLLYWOOD_STUNTMAN"),
  L("ROYALTY_AND_A_MYSTERIOUS_WOMAN_WHO_PAID"),
  L("ROYALTY_AND_A_RETIRED_SCHOOLTEACHER"),
  L("ROYALTY_AND_A_REALITY_TV_STAR"),
  L("ROYALTY_AND_A_SINGLE_DAD_OF_TWINS"),
  L("ROYALTY_AND_A_FOREIGN_PRINCE"),
  L("ROYALTY_AND_A_LOTTERY_WINNER"),
  L("ROYALTY_AND_A_CULT_LEADER"),
  "a surgeon",
  L("ROYALTY_AND_A_PASTOR_AND_HIS_FAMILY"),
];
const homeValue = (prop) => Math.round(prop.price * (0.8 + prop.cond / 250));
const homeOwe = (prop) =>
  prop.yearsLeft ? Math.round(((prop.loan || prop.price * 0.8) * prop.yearsLeft) / 30) : 0;
const saleOdds = (prop, price) => {
  const ratio = price / homeValue(prop);
  const condFactor = 0.25 + (Math.min(100, prop.cond) * 0.75) / 100;
  return Math.max(0.03, Math.min(0.92, (1.55 - ratio) * condFactor * (isHaunted(prop) ? 0.6 : 1)));
};
function soldHome(prop, price, where) {
  const owed = homeOwe(prop);
  const profit = Math.max(0, price - owed);
  const index = state.props.indexOf(prop);
  if (!(index < 0)) {
    state.props.splice(index, 1);
    prop.forSale = null;
    state.money += profit;
    renderStats();
    chaChing();
    say(L("ROYALTY_AND_I_SOLD_MY_AT_TO", { TO_LOWER_CASE: prop.name.toLowerCase(), ADDR: prop.addr, WHERE: where, USD: usd(price) }));
    notice(
      L("ACCOUNT_SECURITY_SOLD"),
      L("ROYALTY_AND_YOU_SOLD_YOUR_AT_TO", { TO_LOWER_CASE: prop.name.toLowerCase(), ADDR: prop.addr, WHERE: where, USD: usd(price), VALUE: owed ? `<br><br>${FL_I18N.L("ROYALTY_AND_WENT_TO_PAYING_OFF_THE", { USD: usd(owed) })}` : "" }),
      null,
      true,
    );
  }
}
function sellHouseCard(prop) {
  if (prop.forSale) {
    return iosConfirm(
      L("ROYALTY_AND_FOR_SALE"),
      L("ROYALTY_AND_YOUR_IS_LISTED_FOR_TAKE", { TO_LOWER_CASE: prop.name.toLowerCase(), USD: usd(prop.forSale.price) }),
      () => {
        prop.forSale = null;
        say(L("ROYALTY_AND_I_TOOK_MY_OFF_THE", { TO_LOWER_CASE: prop.name.toLowerCase() }));
        openPropertyScreen(prop);
      },
    );
  }
  const value = homeValue(prop);
  const owed = homeOwe(prop);
  const multipliers = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.75].map((mult) => hRound(value * mult));
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("HOUSING_CARS_PROPERTY")}</div>
      <h4><img src="houses/${prop.sprite}.png" alt=""><span>${prop.addr}</span></h4>
      <div class="lead">${FL_I18N.L("ROYALTY_AND_SELL_YOUR_BR_BA_TODAY", { BR: prop.br, BA: prop.ba, TO_LOWER_CASE: prop.name.toLowerCase() })}</div>
      <table><tbody><tr><td><b>${FL_I18N.L("HOUSING_CARS_TYPE")}</b> ${prop.name}</td></tr><tr><td><b>${FL_I18N.L("ROYALTY_AND_PURCHASE_PRICE")}</b> ${usd(prop.paid || prop.price)}</td></tr>
        <tr><td><b>${FL_I18N.L("WAR_AND_ESTIMATED_VALUE_2")}</b> ${usd(value)}</td></tr>${owed ? `<tr><td><b>${FL_I18N.L("ROYALTY_AND_MORTGAGE_OWED")}</b> ${usd(owed)}</td></tr>` : ""}</tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("HOUSING_CARS_CONDITION")}</b><i><u style="width:${Math.max(2, prop.cond)}%;background:${barCol(prop.cond)}"></u></i></div>
      <label class="hr-lab">${FL_I18N.L("BASKETBALL_PICK_YOUR_ASKING_PRICE")}</label><div class="hr-sel"><select id="hsSel">${multipliers.map((price, opt) => `<option value="${opt}"${opt === 2 ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="hsGo">${FL_I18N.L("ROYALTY_AND_LIST_IT_FOR_SALE")}</button>`;
  const close = () => evWrap.classList.remove("open");
  document.getElementById("propX").onclick = close;
  document.getElementById("hsGo").onclick = () => {
    const price = multipliers[+document.getElementById("hsSel").value];
    close();
    prop.forSale = {
      price: price,
      since: state.age,
    };
    say(L("ROYALTY_AND_I_LISTED_MY_AT_FOR", { TO_LOWER_CASE: prop.name.toLowerCase(), ADDR: prop.addr, USD: usd(price) }));
    if (chance(saleOdds(prop, price) * 0.45)) {
      screen.classList.remove("open");
      return soldHome(prop, price, houseBuyer());
    }
    notice(
      FL_I18N.L("ACCOUNT_MARKET_LISTED"),
      `${FL_I18N.L("ROYALTY_AND_YOU_LISTED_YOUR_FOR", { TO_LOWER_CASE: prop.name.toLowerCase(), USD: usd(price) })}<br><br>${FL_I18N.L("ROYALTY_AND_YOU_LL_HEAR_FROM_YOUR")}`,
      () => openPropertyScreen(prop),
      true,
    );
  };
  evWrap.classList.add("open");
}
function houseParty(prop) {
  const back = () => openPropertyScreen(prop);
  const addr = prop.name.toLowerCase();
  if (state.age < 16) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("ROYALTY_AND_YOU_RE_TOO_YOUNG_TO"), null, true);
  }
  if (prop.partyAt === state.age) {
    return notice(FL_I18N.L("KID_EVENTS_PARTY"), L("ROYALTY_AND_YOU_ALREADY_THREW_A_PARTY", { ADDR: addr }), null, true);
  }
  const cost = isOldEra()
    ? eraCash(rint(5, 20) * 0.2 * Math.max(1, prop.br / 3))
    : Math.round(rint(5, 20) * 100 * Math.max(1, prop.br / 3));
  if (state.money < cost) {
    return notice(L("HOUSING_CARS_FLAT_BROKE"), L("ROYALTY_AND_YOU_CAN_T_AFFORD_TO"), null, true, brokeRows(cost));
  }
  prop.partyAt = state.age;
  state.money -= cost;
  const lively = ensureGhosts(prop).filter((ghost) => ghost.active > 40);
  if (lively.length && chance(0.35)) {
    const host = any(lively);
    fx(
      {
        Happiness: -rint(2, 6),
      },
      "",
    );
    say(L("ROYALTY_AND_HAUNTED_MY_HOUSE_PARTY_AND", { NAME: host.name }));
    return notice(
      L("ROYALTY_AND_UNINVITED_GUEST"),
      L("ROYALTY_AND_CRASHED_YOUR_PARTY_AT_YOUR", { NAME: host.name, ADDR: addr }),
      back,
      true,
    );
  }
  if (chance(0.75)) {
    const guests = rint(12, 40 + prop.br * 6);
    fx(
      {
        Happiness: +rint(4, 10),
      },
      "",
    );
    state.friends.forEach((rel) => (rel.rel = clamp(rel.rel + rint(1, 5))));
    say(L("ROYALTY_AND_I_THREW_A_PARTY_AT", { ADDR: addr, GUESTS: guests }));
    return notice(
      pickR([L("22B_NIGHTLIFE_PARTY_ANIMAL"), L("ROYALTY_AND_RAGING_SUCCESS"), L("ROYALTY_AND_WHAT_A_NIGHT")]),
      L("ROYALTY_AND_YOU_THREW_A_PARTY_AT", { ADDR: addr, GUESTS: guests }),
      back,
      true,
    );
  }
  fx(
    {
      Happiness: -rint(1, 4),
    },
    "",
  );
  say(L("ROYALTY_AND_I_THREW_A_PARTY_AT_2", { ADDR: addr }));
  notice(L("ROYALTY_AND_PARTY_POOPER"), L("ROYALTY_AND_YOU_THREW_A_PARTY_AT_2", { ADDR: addr }), back, true);
}
// =================================================================================================
// 12. RENOVATIONS AND HOME PARTIES
// =================================================================================================
function renovateCard(prop) {
  if (state.age < 18) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("ROYALTY_AND_YOU_MUST_BE_AT_LEAST"), null, true);
  }
  const newValue = Math.round(prop.price * (0.8 + prop.cond / 250));
  const round = hRound;
  const rates = [0.0326, 0.0978, 0.163, 0.228, 0.326].map((rate) => round(newValue * rate));
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("HOUSING_CARS_PROPERTY")}</div>
      <h4><img src="houses/${prop.sprite}.png" alt=""><span>${prop.addr}</span></h4>
      <div class="lead">${FL_I18N.L("ROYALTY_AND_RENOVATE_YOUR_TODAY", { TO_LOWER_CASE: prop.name.toLowerCase() })}</div>
      <table><tbody><tr><td><b>${FL_I18N.L("HOUSING_CARS_TYPE")}</b> ${prop.name}</td></tr><tr><td><b>${FL_I18N.L("HOUSING_CARS_SIZE")}</b> ${prop.br}br/${prop.ba}ba</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${FL_I18N.L("HOUSING_CARS_YEARS", { BUILT: prop.built })}</td></tr>
        <tr><td><b>${FL_I18N.L("WAR_AND_ESTIMATED_VALUE_2")}</b> ${usd(newValue)}</td></tr></tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("HOUSING_CARS_CONDITION")}</b><i><u style="width:${Math.max(2, prop.cond)}%;background:${barCol(prop.cond)}"></u></i></div>
      <label class="hr-lab">${FL_I18N.L("ROYALTY_AND_PICK_YOUR_BUDGET")}</label><div class="hr-sel"><select id="renoSel">${rates.map((cost, value) => `<option value="${value}">${usd(cost)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="renoGo">${FL_I18N.L("ROYALTY_AND_RENOVATE_IT")}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = () => {
    play("dismiss");
    close();
  };
  document.getElementById("renoGo").onclick = () => {
    const pick = +document.getElementById("renoSel").value;
    const cost = rates[pick];
    close();
    if (state.money < cost) {
      return notice(L("HOUSING_CARS_FLAT_BROKE"), L("ROYALTY_AND_YOU_CAN_T_AFFORD_A", { USD: usd(cost) }), null, true, brokeRows(cost));
    }
    state.money -= cost;
    renderStats();
    const [lo, hi] = [
      [4, 10],
      [8, 18],
      [14, 28],
      [22, 38],
      [32, 55],
    ][pick];
    const boost = prop.cond;
    prop.cond = Math.min(100, prop.cond + rint(lo, hi));
    say(L("ROYALTY_AND_I_SPENT_RENOVATING_MY", { USD: usd(cost), TO_LOWER_CASE: prop.name.toLowerCase() }));
    notice(
      prop.cond >= 95 ? L("HOUSING_CARS_GOOD_AS_NEW") : FL_I18N.L("ROYALTY_AND_RENOVATED"),
      L("ROYALTY_AND_YOUR_RENOVATION_OF_YOUR_IS", { TO_LOWER_CASE: prop.name.toLowerCase(), BOOST: boost, COND: prop.cond }),
      () => openPropertyScreen(prop),
      true,
    );
  };
  evWrap.classList.add("open");
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    for (const prop of state.props) {
      prop.paid ||= prop.price;
      prop.price = prop.old
        ? oldHomeGrow(prop)
        : hRound(prop.price * (chance(0.85) ? 1.01 + Math.random() * 0.06 : 1 - Math.random() * 0.04)) ||
          prop.price;
      prop.expense = prop.old ? cents(Math.max(0.01, prop.price * 0.0008)) : Math.round(prop.price * 0.0009);
    }
    if (!state.prison) {
      for (const prop of state.props.filter((other) => other.forSale)) {
        const forSale = prop.forSale;
        const years = state.age - forSale.since;
        const odds = Math.min(0.95, saleOdds(prop, forSale.price) + years * 0.05);
        const buyer = houseBuyer();
        if (chance(odds)) {
          queuePopup(() => soldHome(prop, forSale.price, buyer));
        } else if (chance(0.45)) {
          const pct = 0.7 + Math.random() * 0.22;
          queuePopup(() => {
            if (!state.props.includes(prop) || prop.forSale !== forSale) {
              return;
            }
            const fair = isOldEra()
              ? hRound(forSale.price * pct)
              : Math.max(1000, Math.round((forSale.price * pct) / 1000) * 1000);
            jCard({
              tag: FL_I18N.L("HOUSING_CARS_PROPERTY"),
              iconSrc: `houses/${prop.sprite}.png`,
              title: FL_I18N.L("WAR_AND_OFFER"),
              surprise: true,
              lead: `${FL_I18N.L("ROYALTY_AND_HAS_OFFERED_YOU_FOR_YOUR", { VALUE: buyer[0].toUpperCase() + buyer.slice(1), USD: usd(fair), TO_LOWER_CASE: prop.name.toLowerCase(), ADDR: prop.addr })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
              rows: [
                [FL_I18N.L("WAR_AND_OFFER"), usd(fair)],
                [L("ROYALTY_AND_ASKING_PRICE"), usd(forSale.price)],
                [L("ROYALTY_AND_TIME_ON_MARKET"), FL_I18N.L("CRIME_AND_YEAR", { YEARS: years, VALUE: years === 1 ? "" : "s" })],
              ],
              choices: [
                [L("PRISON_EVENTS_ACCEPT_THE_OFFER"), () => soldHome(prop, fair, buyer)],
                [
                  L("ROYALTY_AND_COUNTER_AT", { USD: usd(forSale.price) }),
                  () => {
                    if (chance(Math.max(0.12, 0.55 - (forSale.price / homeValue(prop) - 1)))) {
                      return soldHome(prop, forSale.price, buyer);
                    }
                    say(
                      L("ROYALTY_AND_I_COUNTERED_S_OFFER_ON", { BUYER: buyer, TO_LOWER_CASE: prop.name.toLowerCase() }),
                    );
                    notice(
                      L("KID_SOCIAL_NO_DEAL"),
                      L("ROYALTY_AND_WALKED_AWAY_FROM_THE_DEAL", { VALUE: buyer[0].toUpperCase() + buyer.slice(1) }),
                      null,
                      true,
                    );
                  },
                ],
                [
                  L("ROYALTY_AND_REJECT_IT"),
                  () => say(L("ROYALTY_AND_I_REJECTED_AN_OFFER_OF", { USD: usd(fair), TO_LOWER_CASE: prop.name.toLowerCase() })),
                ],
                [
                  L("ACCOUNT_MARKET_TAKE_IT_OFF_THE_MARKET"),
                  () => {
                    prop.forSale = null;
                    say(L("ROYALTY_AND_I_TOOK_MY_OFF_THE", { TO_LOWER_CASE: prop.name.toLowerCase() }));
                  },
                ],
              ],
            });
          });
        } else if (years >= 2) {
          say(L("ROYALTY_AND_MY_IS_STILL_ON_THE", { TO_LOWER_CASE: prop.name.toLowerCase() }));
        }
      }
    }
  }
});
// =================================================================================================
// 13. GHOSTS
// =================================================================================================
const GHOST_NAMES = [
  L("ROYALTY_AND_THE_GREY_LADY"),
  L("22B_NIGHTLIFE_BLOODY_MARY"),
  L("ROYALTY_AND_THE_HEADLESS_HORSEMAN"),
  L("ROYALTY_AND_THE_WEEPING_WIDOW"),
  L("ROYALTY_AND_OLD_MAN_WITHERS"),
  L("ROYALTY_AND_THE_PHANTOM_BUTLER"),
  L("ROYALTY_AND_LITTLE_AGNES"),
  L("ROYALTY_AND_SIR_REGINALD_THE_RESTLESS"),
  L("ROYALTY_AND_THE_HOODED_MONK"),
  L("ROYALTY_AND_CAPTAIN_BLACKWOOD"),
  L("ROYALTY_AND_LADY_ASHWORTH"),
  L("ROYALTY_AND_THE_DRUMMER_BOY"),
  L("ROYALTY_AND_THE_LADY_IN_WHITE"),
  L("ROYALTY_AND_MAD_JACK_THE_MILLER"),
  L("ROYALTY_AND_THE_SCREAMING_SKULL"),
  L("ROYALTY_AND_COUNTESS_VESPERA"),
  L("ROYALTY_AND_THE_CELLAR_DWELLER"),
  L("ROYALTY_AND_BROTHER_AMBROSE"),
  L("ROYALTY_AND_THE_CHIMNEY_SWEEP"),
  L("ROYALTY_AND_ETHEL_THE_UNSEEN"),
];
function makeGhost(taken) {
  const name = any(GHOST_NAMES.filter((entry) => !taken.includes(entry)));
  const lady = /Lady|Mary|Widow|Agnes|Countess|Ethel/.test(name)
    ? "f"
    : /Sir|Old Man|Butler|Horseman|Monk|Captain|Boy|Jack|Brother|Sweep/.test(name) || chance(0.5)
      ? "m"
      : "f";
  const age = /Little|Boy|Sweep/.test(name) ? rint(8, 12) : rint(25, 80);
  const look = randomLook(lady, age);
  Object.assign(look, {
    skin: "#8fb2d8",
    hair: "#5d7fae",
    eyes: "#2e4d7c",
    accRoll: 1,
    hatRoll: 1,
    beard: 0,
  });
  return {
    name: name,
    g: lady,
    age: age,
    look: look,
    friend: rint(5, 95),
    active: rint(25, 95),
  };
}
function ensureGhosts(prop) {
  if (!isHaunted(prop)) {
    return [];
  }
  if (!prop.ghosts) {
    prop.ghosts = [];
    for (let count = rint(1, 3); count > 0; count--) {
      prop.ghosts.push(makeGhost(prop.ghosts.map((ghost) => ghost.name)));
    }
  }
  return prop.ghosts;
}
const haunt = (prop) => {
  const ghosts = ensureGhosts(prop);
  if (ghosts.length) {
    return Math.round(ghosts.reduce((sum, ghost) => sum + ghost.active, 0) / ghosts.length);
  } else {
    return 0;
  }
};
