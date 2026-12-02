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
  panel.innerHTML = `\n      <div class="tm-x" id="tmX"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="tm-panel">\n        <h3><img src="ui/tm-tornado.png" alt=""><span>Time Machine</span></h3>\n        <p>Travel back in time today!</p>\n        ${options.map((age) => `<div class="tm-row" data-n="${age}"><i class="tm-box"></i><span><b>${age} year${age > 1 ? "s" : ""} ago</b> (Age ${state.age - age})</span></div>`).join("")}\n      </div>\n      <button class="tm-go" id="tmGo"><img src="ui/tm-infinity.png" alt=""><span>Do it!</span></button>`;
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
    "I fell through a wormhole and ended up back in the past!",
    "I found a time machine and traveled back to the past!",
    "I was struck by lightning and woke up in the past!",
    "I stumbled through a glowing portal and came out in the past!",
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
  "Crocker",
  "Hamilton",
  "Ashford",
  "Bexley",
  "Wexford",
  "Kingsbury",
  "Ravenscroft",
  "Thornbury",
  "Aldridge",
  "Belmont",
  "Coldwater",
  "Dunmore",
  "Easton",
  "Fairhaven",
  "Glenmore",
  "Harrowgate",
  "Ivybridge",
  "Lockwood",
  "Marlow",
  "Northcliffe",
  "Oakhurst",
  "Pembroke",
  "Queensbury",
  "Redcliffe",
  "Somerton",
  "Tewkesbury",
  "Umberleigh",
  "Westmoor",
  "Yarmouth",
  "Ellesmere",
  "Brackley",
  "Stanmore",
];
const ROY_HONORIFICS = [
  "Your excellency",
  "Your grace",
  "Your highness",
  "Your majesty",
  "Your royal highness",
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
  `${royWord(rank, place)} of ${rank === "monarch" ? (state.country === "gb" ? "England" : theLand()) : gender}`;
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
    profile.job = "Royalty";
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
  const estate = `${pickR(ROY_PLACES.filter((other) => other !== place))} ${royal === "prince" || royal === "duke" ? "Palace" : pickR(["Castle", "Manor", "Hall", "House"])}`;
  state.royal = {
    rank: royal,
    place: place,
    title: royTitle(royal, gender2, place),
    respect: rint(55, 75),
    honorific:
      royal === "prince" ? "Your royal highness" : royal === "duke" ? "Your grace" : "Your excellency",
    acquired: "Birth",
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
      ? ["house22", "Palace", 15, 80, 28, 40]
      : royal === "earl" || royal === "marquess"
        ? ["house21", "Grand Estate", 6, 25, 14, 22]
        : ["house14", "Victorian Manor", 2.5, 10, 8, 14];
  const haunted = chance(0.35);
  const price = Math.round(((lo + Math.random() * (hi - lo)) * 1000000) / 1000) * 1000;
  const beds = rint(minBed, maxBed);
  state.props.push({
    sprite: haunted ? house + "-haunted" : house,
    name: haunted ? "Haunted " + houseName : houseName,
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
    `<p>I was born into royalty as the ${state.royal.title}.</p><p>My parents are ${relName(parents, SURNAME)} and ${relName(parentsList, SURNAME)}.</p>`,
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
        role: kid.g === "f" ? "Mother" : "Father",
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
          ? "Your majesty"
          : heirRank === "prince"
            ? "Your royal highness"
            : heirRank === "duke"
              ? "Your grace"
              : "Your excellency",
      acquired: "Birth",
      years: 0,
      salary: Math.round(heirInfo.pay * (0.9 + Math.random() * 0.2)),
      estate: `${pickR(ROY_PLACES.filter((place) => place !== heirPlace))} ${pickR(["Castle", "Manor", "Hall", "House", "Palace"])}`,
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
  log.innerHTML = `<div class="year"><h3>Age: ${heir.age} years<span class="yr"> (${state.birthYear + heir.age})</span></h3></div>`;
  say(`My name is ${state.first} ${SURNAME}. I am ${heir.age} years old.`);
  (heir.intro || []).forEach(say);
  if (state.school) {
    say(`I attend ${state.school.name}.`);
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
      "WELCOME TO YOURLIFE!",
      "NaBlooLife is a <b>FREE</b> life simulator with no in-game purchases, made for entertainment and heavily inspired by BitLife. It was recoded from scratch by a single person. NaBlooLife isn't made for profit: it's entirely self-funded by one person.<br><br>NaBlooLife will never charge you for in-game features or show ads. If you'd like to support the project and get your name on the site and in the Discord, click the button below. You may also get early access to features being tested.",
      null,
      true,
      '<button class="jm-apply ev-btn" id="flSupport" style="margin-top:20px;width:100%">Support NaBlooLife</button>',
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
  royal.acquired = "Inheritance";
  royal.salary = ROY_RANKS.monarch.pay;
  royal.years = 0;
  state.art.fameOn = true;
  state.art.fame = Math.max(state.art.fame, ROY_RANKS.monarch.fame);
  const parentWord = parent ? (parent.role === "Mother" ? "mother" : "father") : "parent";
  say(`I succeeded my ${parentWord} and became the ${royal.title}.`);
  renderAvatar();
  queuePopup(() => {
    royalFanfare();
    jCard({
      tag: "You",
      person: {
        name: royal.title,
        look: state.look,
        g: gender,
        age: state.age,
      },
      iconSrc: "royal/monarch.png",
      title: "Royal Succession",
      lead: `You have succeeded your ${parentWord} and become the ${royal.title}.`,
      rows: [["Coronation Viewers", (rint(8, 60) * 1000000 + rint(0, 999) * 500).toLocaleString("en-US")]],
      ok: () => {
        if (!achSeen.has("Monarch")) {
          setTimeout(() => showAchievement("Monarch", "Become a monarch"), 400);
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
      queuePopup(() => royalOutrage(royal.backlashFor || "denouncing your critics"));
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
        showAchievement("Rich", "Achieve a net worth of $20m");
      }
    }, 700);
  }
};
const ROY_ACTS = [
  ["abdicate", "royal/abdicate.png", "Abdicate", "Relinquish your title", 18],
  ["celebrity", "royal/celebrity.png", "Celebrity", "Mingle with the stars", 13],
  ["execute", "royal/execute.png", "Execute", "Have someone executed", 18],
  ["honorific", "royal/honorific.png", "Honorific", "Choose how to be addressed", 7],
  ["law", "royal/law.png", "Law Review", "Support a new law", 7],
  ["shoot", "royal/photoshoot.png", "Photo Shoot", "Pose for a magazine", 18],
  ["disservice", "royal/disservice.png", "Public Disservice", "Cause some chaos", 7],
  ["service", "royal/service.png", "Public Service", "Perform royal duties", 7],
  ["talk", "royal/talkshow.png", "Talk Show", "Appear on a talk show", 16],
  ["book", "royal/book.png", "Write a Book", "Become a royal author", 16],
];
const ROY_MOVIES = [
  "Attack of the Killer Tomatoes",
  "The Room",
  "Sharknado",
  "Cats",
  "Plan 9 from Outer Space",
  "Battlefield Earth",
  "Gigli",
  "The Love Guru",
];
const ROY_LAWS = [
  ["Protect Bigfoot from being killed if he is ever discovered", "s", "normal"],
  ["Ban editing job application photos with Photoshop", "s", "normal"],
  ["Require airline passengers to applaud every safe landing", "s", "minor"],
  ["Ban parents from giving their children unusual or ridiculous names", "d", "normal"],
  ["Require government permission before reincarnating", "d", "normal"],
  ["Ban camouflage-patterned clothing", "d", "minor"],
  ["Require criminals to notify the police 24 hours before committing a crime", "d", "normal"],
  ["Ban profanity among children younger than eight", "d", "normal"],
  ["Tax children's lemonade stands", "d", "normal", 1],
  ["Ban sharing streaming service passwords", "d", "normal"],
  ["Ban certain facial hair on Sundays", "d", "minor"],
  ["Make forgetting an immediate family member's birthday a crime", "d", "normal"],
  ["Require coffee shops to serve only decaf after 8 PM", "d", "normal"],
  ["Limit virtual reality gaming sessions to six consecutive hours", "d", "normal"],
  ["Require every citizen to donate at least one body part after death, where possible", "d", "major", 1],
  ["Legalize recreational drugs", "d", "major", 1],
  ["Require adult children to visit their parents every week", "d", "normal"],
  [() => `Ban the movie "${pickR(ROY_MOVIES)}" nationwide`, "d", "normal", 1],
];
const royFame = (bonus) => {
  const art = state.art;
  if (art && art.fameOn) {
    art.fame = clamp(art.fame + bonus);
  }
};
const ROY_SERVICE = [
  [
    "Good karma",
    "You decreed that all living mothers be honored by all living children no less than once per week.",
  ],
  ["A warm welcome", "You visited a children's hospital and read bedtime stories to the patients."],
  ["Ribbon cutting", "You officially opened a brand new public library."],
  ["Feeding the masses", "You served soup at a homeless shelter for the afternoon."],
  ["Green thumb", "You planted the first tree in a new national forest."],
  ["Royal visit", "You toured a retirement home and shook hands with every resident."],
  ["Good karma", "You donated a royal painting to be auctioned for charity."],
  ["Honoring heroes", "You presented medals to the nation's bravest firefighters."],
  ["A royal decree", "You decreed that every school gets a free ice cream day."],
  ["Patron saint", "You became the royal patron of an animal rescue charity."],
  ["Champion of the people", "You gave a moving speech at a veterans' memorial."],
  ["Smile for the cameras", "You christened a new ship at the docks with a bottle of champagne."],
];
const ROY_CHAOS = [
  [
    "You officially cut the ribbon at a sperm bank's grand opening, helping it get off to an explosive start. So many people came!",
    "cutting the ribbon at a new sperm bank's grand opening",
  ],
  [
    "You knighted your pet goldfish in a lavish ceremony paid for by taxpayers.",
    "knighting a goldfish with taxpayer money",
  ],
  ["You showed up to a state funeral wearing a clown nose.", "wearing a clown nose to a state funeral"],
  ["You declared a national holiday for your own hangover.", "declaring a national holiday for a hangover"],
  [
    "You rode a horse through a five-star restaurant during dinner service.",
    "riding a horse through a crowded restaurant",
  ],
  [
    "You challenged a foreign ambassador to an arm-wrestling match on live TV.",
    "challenging an ambassador to arm-wrestling on live TV",
  ],
  ["You had the palace guards do the macarena for tourists.", "making the palace guards dance for tourists"],
  [
    'You sold the crown jewels on an online auction site as a "joke".',
    "listing the crown jewels for sale online",
  ],
  [
    "You replaced the national anthem with a song about yourself for a day.",
    "replacing the national anthem with a song about yourself",
  ],
];
const ROY_CELEB_JOBS = [
  "actor",
  "pop star",
  "rapper",
  "supermodel",
  "pro athlete",
  "movie director",
  "TV host",
  "reality star",
  "rock star",
  "YouTuber",
];
const ROY_CELEB_OUTINGS = [
  ["go pop off some rounds at a shooting range", "went to a shooting range"],
  ["go yachting off the coast", "went yachting"],
  ["a private screening of their new movie", "went to a private movie screening"],
  ["go skydiving", "went skydiving"],
  ["a charity polo match", "went to a charity polo match"],
  ["play a round of golf", "played a round of golf"],
  ["an exclusive rooftop party", "went to a rooftop party"],
  ["go deep-sea fishing", "went deep-sea fishing"],
  ["a five-star dinner", "had a five-star dinner"],
  ["go to a music festival", "went to a music festival"],
  ["go go-karting", "went go-karting"],
  ["a ski trip in the Alps", "went skiing in the Alps"],
];
// =================================================================================================
// 4. ROYAL NEWS, PRAISE AND RESPECT
// =================================================================================================
function royalNews() {
  const royal = state.royal;
  if (!royal || royal.abdicated || state.dead) {
    return;
  }
  const paper = `${state.city || COUNTRIES[state.country][1]} Today`;
  const reporter = person(30, 70);
  const objPronoun = reporter.g === "m" ? "him" : "her";
  const possessive = reporter.g === "m" ? "his" : "her";
  const story = pickR([
    `suggests that ${reporter.full}, author of a bestselling vampire romance series, is your favorite author, and you intend to grant ${objPronoun} the nation's highest honor for ${possessive} contribution to literature`,
    "claims that you secretly sleep in a coffin in the palace basement",
    "suggests that you plan to replace the national anthem with a polka",
    `claims that you were spotted buying ${pickR(["300 rubber ducks", "a lifetime supply of glitter", "a pet alligator", "a gold-plated toilet"])} with taxpayer money`,
    "alleges that you still can't tie your own shoes",
    `suggests that you are secretly engaged to ${reporter.full}, a reality TV star`,
    "claims that you have the palace corgis taste your food for poison",
    "suggests that you cheated your way through school",
  ]);
  jCard({
    tag: "Royalty",
    iconSrc: "royal/newspaper.png",
    title: paper,
    surprise: true,
    lead: `The ${paper} published an outrageous story which ${story}.<br><br>What will you do?`,
    choices: [
      [
        "Find and punish the writer",
        () => {
          royRespect(-rint(1, 3));
          say(`I had the writer of a story in the ${paper} punished.`);
          notice(
            "Lesson learned",
            "You had the writer of the story thrown in the dungeon for a week.",
            royRefresh,
          );
        },
      ],
      ...(royal.rank === "monarch"
        ? [
            [
              "Find and execute the writer",
              () => {
                royRespect(-rint(6, 12));
                say(`I had the writer of a story in the ${paper} executed.`);
                notice(
                  "Off with their head!",
                  "You had the writer of the story executed. The press is terrified of you now.",
                  () => {
                    royRefresh();
                    royalExecuted(`a journalist from the ${paper}`);
                  },
                );
              },
            ],
          ]
        : []),
      [
        "Ignore it",
        () => {
          royRespect(rint(0, 1));
          notice(
            "Water off a duck's back",
            "You ignored the story. It was forgotten within a week.",
            royRefresh,
          );
        },
      ],
      [
        "Insult the writer",
        () => {
          royRespect(-rint(0, 2));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          say(`I publicly insulted the writer of a story in the ${paper}.`);
          notice(
            "Pen is mightier",
            `You called the writer ${pickR(["a talentless hack", "a gutter rat with a keyboard", "the worst writer in the kingdom"])} in front of the cameras.`,
            royRefresh,
          );
        },
      ],
      [
        "Denounce the newspaper",
        () => {
          const good = chance(0.5);
          royRespect(good ? rint(1, 3) : -rint(1, 3));
          say(`I publicly denounced the ${paper}.`);
          notice(
            good ? "Fake news" : "Streisand effect",
            good
              ? `The public sided with you against the ${paper}.`
              : `Denouncing the ${paper} only made more people read the story.`,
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
    "While watching a premiere showing at a historic theater",
    "While touring a children's hospital",
    "During a royal parade",
    "While cutting the ribbon at a new bridge",
    "While leaving a state banquet",
    "While waving from the palace balcony",
  ]);
  const praise = `shouted out that you are the greatest ${rankWord} of all time`;
  jCard({
    tag: "Royalty",
    iconSrc: "found/mouse.png",
    title: "Respect",
    surprise: true,
    lead: `${lead}, a common ${noun} ${praise}.<br><br>What will you do?`,
    choices: [
      [
        `Compliment ${objWord}`,
        () => {
          if (chance(0.85)) {
            royRespect(rint(1, 3));
            say(`I complimented a commoner who called me the greatest ${rankWord} of all time.`);
            return notice("Charming", "You complimented the commoner, who nearly fainted.");
          }
          royRespect(-rint(1, 3));
          adjustFame(-rint(1, 3));
          say("My compliment to a commoner was taken the wrong way.");
          notice(
            "Awkward",
            "Your compliment came out wrong, and the press says you were flirting with a commoner.",
          );
        },
      ],
      [
        `Punish ${objWord}`,
        () => {
          royRespect(-rint(4, 8));
          adjustFame(chance(0.5) ? -rint(1, 4) : rint(1, 3));
          say(`I had a commoner punished for calling me the greatest ${rankWord} of all time.`);
          notice(
            "Off to the dungeon",
            "You had the commoner thrown in the dungeon for speaking out of turn.",
          );
        },
      ],
      [
        `Ignore ${objWord}`,
        () => {
          if (chance(0.7)) {
            say("I ignored a commoner who sang my praises.");
          } else {
            royRespect(-rint(2, 5));
            adjustFame(-rint(1, 4));
            say("I ignored a commoner who praised me, and the press called me heartless.");
            notice(
              "Cold shoulder",
              "The press caught you ignoring an adoring commoner and called you cold and heartless.",
            );
          }
        },
      ],
      [
        `Reward ${objWord}`,
        () => {
          if (chance(0.7)) {
            royRespect(rint(2, 5));
            adjustFame(rint(1, 3));
            say(`I rewarded a commoner who ${praise.replace("you are", "I am")}.`);
            return notice(
              "You shall be rewarded",
              `You rewarded a commoner with ${any(["a giant bear hug", "a bag of gold coins", "a royal knighthood", "a tour of the palace"])} after ${subj} ${praise}.`,
            );
          }
          royRespect(-rint(3, 8));
          adjustFame(-rint(3, 8));
          say("A commoner I rewarded turned out to be a tabloid reporter.");
          notice(
            "Played for a fool",
            "The commoner you rewarded turned out to be a tabloid reporter, and the story made you look like a fool.",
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
  sTitle.textContent = "ROYALTY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = `<div class="row" data-rinfo="1"><img src="${ROY_RANKS[royal.rank].ico}"><div class="t"><b>${royal.title}</b>${sBar("Respect", royal.respect)}</div>${DOTS}</div>\n      <div class="sec">Activities</div>${ROY_ACTS.map(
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
    tag: "You",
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
      ["Title", royal.title],
      ["Country", COUNTRIES[state.country][0]],
      ["Acquired", royal.acquired],
      ["Royal Salary", usd(royal.salary)],
      ["Years Served", royal.years],
      ["Estate", royal.estate],
    ],
    bars: [["Respect", royal.respect]],
  });
}
const ROY_DO = {
  book: () => royalBook(),
  shoot: () => royalMagazine(),
  talk: () => royalTalkShow(),
  honorific() {
    const royal = state.royal;
    jCard({
      tag: "Royalty",
      iconSrc: "royal/honorific.png",
      title: "Honorific",
      close: true,
      lead: `Choose how you want to be addressed today!<div class="roy-pick"><label>Pick your honorific:</label><select id="royHon">${ROY_HONORIFICS.map((hon) => `<option${hon === royal.honorific ? " selected" : ""}>${hon}</option>`).join("")}</select></div>`,
      choices: [
        [
          "That sounds right",
          () => {
            const chosen2 = (document.getElementById("royHon") || {}).value || royal.honorific;
            const tooHigh = chosen2 === "Your majesty" && royal.rank !== "monarch";
            royal.honorific = chosen2;
            if (tooHigh) {
              royRespect(-rint(1, 3));
            }
            say(`I asked to be addressed as "${chosen2}".`);
            notice(
              tooHigh ? "Delusions of grandeur" : "As you wish",
              tooHigh
                ? `You demanded to be called "${chosen2}". People are rolling their eyes.`
                : `From now on, everyone will address you as "${chosen2}".`,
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
      return notice("Law Review", "You've already weighed in on a proposed law this year.", null, true);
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
        `I ${support ? "supported" : "denounced"} a proposed law to ${lawTitle[0].toLowerCase() + lawTitle.slice(1)}. ${agree ? "The public agreed with me." : "The public disagreed with me."}`,
      );
    };
    jCard({
      tag: "Royalty",
      iconSrc: "royal/law.png",
      title: "Law",
      close: true,
      lead: `Offer your support for a new law that has been proposed in ${theLand()}.<br><br>What will you do?`,
      rows: [["Proposed Law", lawTitle]],
      choices: [
        ["Support it", () => vote(true)],
        ["Denounce it", () => vote(false)],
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
    iosConfirm("Confirm", "Are you sure you want to perform a public disservice?", () => {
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
        "Watching the world burn",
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
      return notice("Celebrity", "You've already mingled with the stars this year.", null, true);
    }
    royal.celebAt = state.age;
    const celeb = person(25, 70);
    const celebName = celeb.full;
    const possessive2 = celeb.g === "m" ? "His" : "Her";
    const [outing, doing] = pickR(ROY_CELEB_OUTINGS);
    state.art;
    jCard({
      tag: "Royalty",
      iconSrc: "royal/celebrity.png",
      title: celebName,
      surprise: true,
      lead: `${celebName} invites you to ${outing}.<br><br>What will you say?`,
      choices: [
        [
          "I'd love to",
          () => {
            const enjoyment = rint(15, 100);
            const enjoymentTwo = rint(15, 100);
            fx(
              {
                Happiness: Math.round((enjoyment - 40) / 10),
              },
              "",
            );
            say(`I ${doing} with the ${pickR(ROY_CELEB_JOBS)} ${celebName}.`);
            notice(
              pickR([
                "No autographs, okay?",
                "Star-studded",
                "Paparazzi everywhere",
                "Living the dream",
                "Brush with fame",
              ]),
              `You ${doing} with ${celebName}.`,
              royRefresh,
              true,
              `<div class="ev-bars nb">${[
                ["Your Enjoyment", enjoyment],
                [`${possessive2} Enjoyment`, enjoymentTwo],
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
          "Absolutely not",
          () => {
            if (chance(0.3)) {
              fx(
                {
                  Happiness: -1,
                },
                "",
              );
            }
            say(`I bluntly turned down an invitation from ${celebName}.`);
            notice("Hard pass", `You turned down ${celebName}'s invitation.`, royRefresh, true);
          },
        ],
        [
          "Maybe some other time",
          () => {
            notice("Rain check", `You told ${celebName} you'd love to some other time.`, royRefresh, true);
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
      return notice("Execute", "There's nobody you can have executed right now.", null, true);
    }
    jCard({
      tag: "Royalty",
      iconSrc: "royal/execute.png",
      title: "Execute",
      close: true,
      lead: "Who would you like to have executed?",
      choices: relatives.map((entry) => [
        `${entry.name} (${capFirst(entry.label)})`,
        () =>
          iosConfirm("Confirm", `Are you sure you want to have ${entry.name} executed?`, () => {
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
            say(`I had my ${entry.label}, ${entry.name}, executed.`);
            notice(
              "Off with their head!",
              `${entry.name} was executed by order of the crown.`,
              () => {
                royRefresh();
                royalExecuted(`your own ${entry.label}, ${entry.name},`, true);
              },
              true,
            );
          }),
      ]),
    });
  },
  abdicate() {
    iosConfirm("Confirm", "Are you sure you want to abdicate your title?", () => {
      const royal = state.royal;
      say(`I abdicated my title as the ${royal.title}.`);
      royal.abdicated = true;
      royal.respect = 0;
      royal.salary = 0;
      notice(
        "Abdicated",
        `You relinquished your title. You are no longer the ${royal.title}.`,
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
    tag: "Royalty",
    iconSrc: "emoji/1f92c.png",
    title: "Public Outrage",
    surprise: true,
    lead: `${isText ? reason : always ? `The public is denouncing you for ${reason}.` : `Journalists across the country have spoken out about you for ${reason}.`}<br><br>What will you do?`,
    bars: [["Their Anger", Math.min(100, heat), "#b3261e"]],
    choices: [
      [
        isText || always ? "Apologize" : "Apologize for my actions",
        () => {
          const lucky = chance(heat < 50 ? 0.65 : 0.35);
          const lost = rint(...tabloid);
          royRespect(-(lucky ? Math.ceil(lost / 2) : lost));
          royFame(-rint(...press));
          renderStats();
          if (lucky) {
            royalNow.trust = state.age;
            say("I publicly apologized, and the public began to forgive me.");
            notice(
              "Apology accepted",
              "The public accepted your apology, but some damage has been done.",
              royRefresh,
              true,
            );
          } else {
            say("I publicly apologized, but nobody bought it.");
            notice("Too little, too late", "Nobody believed your apology.", royRefresh, true);
          }
        },
      ],
      [
        "Denounce the criticism",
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
              "denouncing the people who criticized you" + (isText ? "" : ` for ${reason}`);
          }
          say("I publicly denounced my critics.");
          notice(
            "Nobody asked what you thought",
            "You publicly denounced your critics. The public is angrier than ever.",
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
    "Behind the Palace Doors",
    "Crowned and Confused",
    "My Royal Life",
    "The Spare Heir",
    "Tiaras and Tears",
    "Off With Their Heads",
  ],
  kids: [
    "The Little Corgi Who Wanted a Crown",
    "Princess Pickle Goes to School",
    "The Royal Bedtime Book",
    "Teddy Bears at the Palace",
  ],
  cook: ["Fit for a King", "The Palace Kitchen", "Royal Roasts", "Tea Time at the Castle"],
};
const royPay = (lo, hi) =>
  Math.round((rint(lo, hi) * (1 + (state.art.fameOn ? state.art.fame : 0) / 50)) / 1000) * 1000;
const once = (key, text) => {
  const royal = state.royal;
  if (royal[key] === state.age) {
    notice(text, "You've already done that this year.", null, true);
    return false;
  } else {
    royal[key] = state.age;
    royal.activeAt = state.age;
    return true;
  }
};
function royalBook() {
  state.royal;
  if (!once("bookAt", "Write a Book")) {
    return;
  }
  const publish = (kind, lo, hi) => {
    const title = pickR(ROY_BOOKS[kind]);
    const pay = royPay(lo, hi);
    const kindWord = kind === "memoir" ? "tell-all memoir" : kind === "kids" ? "children's book" : "cookbook";
    state.money += pay;
    royFame(kind === "memoir" ? rint(3, 6) : rint(1, 2));
    if (kind === "kids") {
      royRespect(rint(1, 3));
    }
    renderStats();
    say(`I published a ${kindWord}, "${title}", and earned ${usd(pay)}.`);
    const memoir = kind === "memoir" && chance(0.8);
    notice(
      kind === "memoir" ? "Bestseller" : "Published",
      `Your ${kindWord}, "${title}", was published and earned you ${usd(pay)}.`,
      () => {
        royRefresh();
        if (memoir) {
          queuePopup(() =>
            royalOutrage(
              `Journalists across the country have condemned you for profiting from your royal celebrity with your new book, "${title}".`,
              "book",
            ),
          );
        }
      },
      true,
    );
  };
  jCard({
    tag: "Royalty",
    iconSrc: "royal/book.png",
    title: "Write a Book",
    close: true,
    lead: "Publishers are lining up to sign a royal author.<br><br>What kind of book will you write?",
    choices: [
      ["A tell-all memoir", () => publish("memoir", 200000, 2000000)],
      ["A children's book", () => publish("kids", 20000, 150000)],
      ["A royal cookbook", () => publish("cook", 30000, 250000)],
    ],
  });
}
const ROY_MAGS = ["Playboy", "Vanity Fair", "Rolling Stone", "GQ", "Esquire", "Vogue", "Tatler"];
function royalMagazine() {
  if (!once("shootAt", "Photo Shoot")) {
    return;
  }
  const mag = pickR(ROY_MAGS.filter((name) => name !== "Playboy"));
  const pick = pickR(["Playboy", mag]);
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
        ? "a nude photo shoot"
        : kind === "swim"
          ? "a swimsuit photo shoot"
          : "a royal portrait";
    say(`I posed for ${shootName} in ${where} and was paid ${usd(fee)}.`);
    const wantsPopup = kind === "nude" || (kind === "swim" && chance(0.25));
    notice(
      "Cover star",
      `You posed for ${shootName} in ${where} and were paid ${usd(fee)}.`,
      () => {
        royRefresh();
        if (wantsPopup) {
          queuePopup(() =>
            royalOutrage(
              kind === "nude"
                ? `The public is outraged that a member of the royal family posed nude in ${where}.`
                : `The public thinks your swimsuit shoot in ${where} was beneath a member of the royal family.`,
              "magazine",
            ),
          );
        }
      },
      true,
    );
  };
  jCard({
    tag: "Royalty",
    iconSrc: "royal/photoshoot.png",
    title: "Photo Shoot",
    close: true,
    lead: `${mag} wants you for a photo shoot.<br><br>What kind of shoot will you do?`,
    choices: [
      ["A classy royal portrait", () => shoot("classy")],
      ["A swimsuit shoot", () => shoot("swim")],
      ["A nude shoot", () => shoot("nude")],
    ],
  });
}
const ROY_SHOWS = [
  "Late Night Live",
  "The Morning Couch",
  "Tonight with Tyler",
  "The Chat Show",
  "Weekend Gossip Hour",
  "Sunday Night Talk",
];
function royalTalkShow() {
  if (!once("talkAt", "Talk Show")) {
    return;
  }
  const show = pickR(ROY_SHOWS);
  jCard({
    tag: "Royalty",
    iconSrc: "royal/talkshow.png",
    title: show,
    close: true,
    lead: `You've been invited to appear on ${show}.<br><br>What will you talk about?`,
    choices: [
      [
        "Your charity work",
        () => {
          royRespect(rint(1, 3));
          royFame(rint(1, 3));
          renderStats();
          say(`I talked about my charity work on ${show}.`);
          notice("Good press", "You talked about your charity work. Viewers loved it.", royRefresh, true);
        },
      ],
      [
        "Embarrassing royal stories",
        () => {
          royFame(rint(2, 5));
          royRespect(-rint(0, 3));
          renderStats();
          say(`I told embarrassing royal stories on ${show}.`);
          notice(
            "Ratings gold",
            "You told embarrassing stories about the royal family. The audience howled, but the palace is not amused.",
            royRefresh,
            true,
          );
        },
      ],
      [
        "Promote your royal agenda",
        () => {
          royFame(rint(1, 3));
          renderStats();
          say(`I promoted my royal agenda on ${show}.`);
          notice(
            "Soapbox",
            `You used your time on ${show} to push your royal agenda.`,
            () => {
              royRefresh();
              if (chance(0.7)) {
                queuePopup(() => royalOutrage("promoting your royal agenda on a talk show", true));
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
          `The public is horrified that you had ${what} executed${royal.executions > 1 ? `. It is the ${["", "", "second", "third", "fourth", "fifth"][royal.executions] || `${royal.executions}th`} execution you have ordered` : ""}.`,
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
      "Long live the crown",
      `${text.replace(/^I /, "You ").replace(/\bmy\b/g, "your")}`,
      royRefresh,
      true,
    );
  };
  const overthrow = (exiled, prefix) => {
    say(`I was overthrown as the ${royal.title}${exiled ? ` and exiled from ${land}` : ""}.`);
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
      exiled ? "Exiled" : "Overthrown",
      exiled
        ? `${prefix} You were stripped of your title and fortune and sent into exile.`
        : `${prefix} You were stripped of your title and most of your fortune.`,
      royRefresh,
      true,
    );
  };
  const pacify = (text) => {
    say(text);
    notice(
      "Off with your head!",
      text.replace(/^I /, "You ").replace(/\bmy\b/g, "your"),
      () => die("an angry mob"),
      true,
    );
  };
  jCard({
    tag: "Royalty",
    iconSrc: "emoji/1f451.png",
    title: "Royal Revolt",
    surprise: true,
    lead: `A crowd of ${crowd} angry citizens has surrounded the palace. They are demanding that you surrender power immediately.<br><br>What will you do?`,
    bars: [
      ["Respect", royal.respect],
      ["Their Anger", rint(80, 100), "#b3261e"],
    ],
    choices: [
      [
        "Apologize",
        () => {
          const roll = Math.random();
          if (roll < 0.35) {
            return apology("I apologized to my people from the palace balcony, and the crowd went home.");
          } else if (roll < 0.9) {
            return overthrow(chance(0.4), "Your apology fell on deaf ears.");
          } else {
            pacify("I apologized to the mob, but they stormed the palace anyway.");
            return;
          }
        },
      ],
      [
        "Insult the people",
        () => {
          const roll = Math.random();
          if (roll < 0.12) {
            return apology("I insulted the mob from the balcony, and they were too scared to stay.");
          } else if (roll < 0.55) {
            return overthrow(true, "Your insults only made the crowd angrier.");
          } else {
            pacify("I insulted the angry mob, and they stormed the palace.");
            return;
          }
        },
      ],
      [
        "Accept your fate",
        () => {
          if (chance(0.92)) {
            return overthrow(chance(0.5), "You gave up the throne without a fight.");
          }
          pacify("I surrendered to the mob, but they showed me no mercy.");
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
    `a waiter named ${commoner.full}`,
    `a palace guard named ${commoner.full}`,
    `a reporter named ${commoner.full}`,
    `a tourist named ${commoner.full}`,
    `a shopkeeper named ${commoner.full}`,
    `the mayor, ${commoner.full}`,
  ]);
  jCard({
    tag: "Royalty",
    iconSrc: "emoji/1f621.png",
    title: "Incorrect Honorific",
    surprise: true,
    lead: `${pickR(["At a state banquet", "During a ribbon-cutting ceremony", "While touring a local factory", "On a royal walkabout", "At a charity gala"])}, ${setting} addressed you as "${honorific}" instead of "${royal.honorific}".<br><br>What will you do?`,
    choices: [
      [
        "Ignore it",
        () => {
          royRespect(rint(0, 2));
          say(`I let it slide when someone called me "${honorific}".`);
          notice(
            "Gracious",
            `You let the mistake slide. ${capFirst(commoner.he)} was very relieved.`,
            royRefresh,
            true,
          );
        },
      ],
      [
        `Insult ${pronoun}`,
        () => {
          royRespect(-rint(1, 3));
          say(`I insulted ${commoner.full} for calling me "${honorific}".`);
          notice(
            "Royal tantrum",
            `You told ${commoner.full} that ${commoner.he} ${pickR(["has the manners of a goat", "should go back to school", "is a disgrace to the kingdom"])}.`,
            royRefresh,
            true,
          );
        },
      ],
      [
        `Have ${pronoun} imprisoned`,
        () => {
          royRespect(-rint(4, 8));
          say(`I had ${commoner.full} imprisoned for calling me "${honorific}".`);
          notice(
            "To the dungeon",
            `You had ${commoner.full} thrown in the dungeon for getting your title wrong. People think you're a tyrant.`,
            royRefresh,
            true,
          );
        },
      ],
      ...(royal.rank === "monarch"
        ? [
            [
              `Have ${pronoun} executed`,
              () => {
                royRespect(-rint(10, 18));
                say(`I had ${commoner.full} executed for calling me "${honorific}".`);
                notice(
                  "Off with their head!",
                  `${commoner.full} was executed for getting your title wrong. The whole kingdom is horrified.`,
                  () => {
                    royRefresh();
                    royalExecuted(`${commoner.full} for getting your title wrong`, true);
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
    `you are the coolest ${noun} in the whole world`,
    `you have the nicest crown ${subj} has ever seen`,
    `it must be amazing being a real ${noun}`,
    `you are ${chum.g === "m" ? "his" : "her"} favorite member of the royal family`,
    "you are way smarter than everyone else in class",
  ]);
  jCard({
    tag: "Classmate",
    person: {
      name: chum.full,
      look: chum.look,
      g: chum.g,
      age: chum.age,
      mood: "happy",
    },
    iconSrc: "emoji/1f3eb.png",
    title: "Royal Classmate",
    surprise: true,
    lead: `Your classmate ${chum.full} told you that ${line}.<br><br>What will you do?`,
    choices: [
      [
        `Compliment ${pronoun}`,
        () => {
          royRespect(rint(1, 2));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          say(`I complimented my classmate ${chum.full}.`);
          notice(
            "Friendly royal",
            `You told ${chum.full} that ${subj} ${pickR(["has great taste", "is very kind", "is the best in class at art"])}. ${capFirst(subj)} beamed all day.`,
            royRefresh,
            true,
          );
        },
      ],
      [
        `Ignore ${pronoun}`,
        () => {
          if (chance(0.6)) {
            return say(`I ignored my classmate ${chum.full}.`);
          }
          royRespect(-rint(1, 2));
          say(`I ignored my classmate ${chum.full}, and the whole school called me stuck-up.`);
          notice(
            "Stuck-up",
            `You ignored ${chum.full}. Now the whole school thinks you're stuck-up.`,
            royRefresh,
            true,
          );
        },
      ],
      [
        `Reward ${pronoun}`,
        () => {
          royRespect(rint(2, 5));
          say(
            `I rewarded my classmate ${chum.full} with ${pickR(["a tour of the palace", "a ride in the royal carriage", "a signed royal portrait"])}.`,
          );
          notice(
            "Royal favor",
            `You rewarded ${chum.full}. ${capFirst(subj)} told everyone at school how generous you are.`,
            royRefresh,
            true,
          );
        },
      ],
      [
        `Punish ${pronoun}`,
        () => {
          royRespect(-rint(3, 6));
          fx(
            {
              Happiness: 1,
            },
            "",
          );
          say(`I had my classmate ${chum.full} punished for sucking up to me.`);
          notice(
            "Teacher's pet",
            `You had ${chum.full} sent to detention for "flattering the royal family". The other kids are scared of you now.`,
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
  sTitle.textContent = "PROPERTIES";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  sList.innerHTML =
    '<div class="sec">Owned</div>' +
    (state.props.length
      ? state.props
          .map(
            (prop, id) =>
              `<div class="row" data-own="${id}">${houseRowImg(prop)}<div class="t"><b>${propLabel(prop)}</b><div class="rel">Condition <i><u style="width:${Math.max(2, prop.cond)}%;background:${barCol(prop.cond)}"></u></i></div></div>${CHEV}</div>`,
          )
          .join("")
      : '<div class="row dis"><div class="t"><b>No properties</b><span>You don\'t own any real estate</span></div></div>');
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
  sList.innerHTML = `<div class="row" data-pa="card">${houseRowImg(prop)}<div class="t"><b>${prop.title || prop.name}</b><span>View your ${prop.br}br/${prop.ba}ba ${prop.name.toLowerCase()}</span></div>${DOTS}</div>\n      <div class="sec">Activities</div>${isPenthouse(prop) ? item("amenities", "amenity/amenities.png", "Amenities", "<span>Enjoy your penthouse amenities</span>", CHEV) : ""}${item("party", "ghost/party.png", "Party", "<span>Throw a house party</span>")}${item("renovate", "ghost/renovate.png", "Renovate", "<span>Undertake a renovation project</span>")}${isHaunted(prop) ? item("spirits", "ghost/ghost.png", "Spirits", sBar("Hauntedness", haunt(prop)), CHEV) : ""}${item("sell", "pets/ui-sell.png", prop.forSale ? "For Sale" : "Sell", `<span>${prop.forSale ? `Listed for ${usd(prop.forSale.price)}` : "Put it on the market"}</span>`)}`;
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
    "Fire Pit",
    "Get toasty next to open flames",
    [
      "You roasted marshmallows by the fire pit under the stars.",
      "You sat by the fire pit and watched the flames dance.",
    ],
  ],
  [
    "gym",
    "Gym",
    "Work out in your home gym",
    ["You crushed a workout in your home gym.", "You hit a new personal record on the bench press."],
    {
      Health: [2, 5],
    },
  ],
  [
    "patio",
    "Patio",
    "Enjoy the outside on your patio",
    ["You sipped lemonade on your patio and soaked up the view.", "You had brunch out on the patio."],
  ],
  [
    "hottub",
    "Hot Tub",
    "Sit and soak in your hot tub",
    ["You soaked in the hot tub until your fingers wrinkled.", "You relaxed in the bubbling hot tub."],
    {
      Health: [1, 2],
    },
  ],
  [
    "theater",
    "Home Theater",
    "Watch a movie at home",
    [
      "You watched a blockbuster on the big screen in your home theater.",
      "You had a movie marathon in your home theater.",
    ],
  ],
  [
    "yoga",
    "Yoga Studio",
    "Get zen in your yoga studio",
    [
      "You found your inner peace in your yoga studio.",
      "You held a perfect tree pose for five whole minutes.",
    ],
    {
      Health: [1, 3],
    },
  ],
  [
    "pool",
    "Swimming Pool",
    "Take a dip in your swimming pool",
    ["You swam laps in your swimming pool.", "You floated around your pool on an inflatable flamingo."],
    {
      Health: [1, 3],
    },
  ],
  [
    "studio",
    "Recording Studio",
    "Lay down tracks in your home studio",
    [
      "You laid down a fresh track in your recording studio.",
      "You spent the night freestyling in your home studio.",
    ],
  ],
  [
    "gameroom",
    "Game Room",
    "Challenge friends to your favorite games",
    [
      "You challenged your friends in the game room and won.",
      "You spent hours playing video games in your game room.",
    ],
  ],
  [
    "basketball",
    "Basketball Court",
    "Shoot hoops on your private court",
    ["You shot hoops on your private court.", "You sank a buzzer-beater on your own court."],
    {
      Health: [1, 3],
    },
  ],
  [
    "tennis",
    "Tennis Court",
    "Practice your serve at home",
    ["You practiced your serve on your tennis court.", "You aced a friendly match on your court."],
    {
      Health: [1, 3],
    },
  ],
  [
    "bowling",
    "Bowling Alley",
    "Roll a strike in your own lane",
    ["You rolled a strike in your private bowling alley!", "You bowled a few games in your own lane."],
  ],
  [
    "sauna",
    "Sauna",
    "Unwind in your private sauna",
    ["You sweated out your stress in the sauna.", "You unwound in your private sauna."],
    {
      Health: [1, 2],
    },
  ],
  [
    "library",
    "Library",
    "Get lost in a good book",
    [
      "You got lost in a good book in your library.",
      "You read a classic novel cover to cover in your library.",
    ],
    {
      Smarts: [1, 3],
    },
  ],
  [
    "wine",
    "Wine Cellar",
    "Store your favorite vintage wines",
    ["You uncorked a vintage bottle from your wine cellar.", "You added a rare bottle to your wine cellar."],
  ],
  [
    "rooftop",
    "Rooftop Lounge",
    "Relax above it all",
    [
      "You watched the sunset from your rooftop lounge.",
      "You relaxed above the city lights in your rooftop lounge.",
    ],
  ],
  [
    "greenhouse",
    "Greenhouse",
    "Grow plants all year round",
    ["You tended to the plants in your greenhouse.", "You harvested fresh tomatoes from your greenhouse."],
  ],
  [
    "aquarium",
    "Aquarium",
    "Enjoy your own underwater world",
    ["You watched the fish swim around your aquarium.", "You fed the fish in your aquarium."],
  ],
  [
    "spa",
    "Private Spa",
    "Treat yourself to a day of relaxation",
    ["You treated yourself to a full day at your private spa.", "You got a massage in your private spa."],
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
  sTitle.textContent = "AMENITIES";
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
      : '<div class="row dis"><div class="t"><b>No amenities</b><span>You demolished all of your amenities</span></div></div>') +
    (list.length
      ? '<div class="amen-demo" data-demo><img src="amenity/demolish.png" alt=""><span>Demolish Amenity...</span></div>'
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
      `You already enjoyed your ${amenity.toLowerCase()} this year. Try again next year!`,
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
    `<div class="ev-bars nb">${((label = "Enjoyment"), (bar = looks), `<b>${label}</b><i><u style="width:${Math.max(3, bar)}%;background:${barCol(bar)}"></u></i>`)}</div>`,
  );
}
function demolishCard(prop) {
  const list = AMENITIES.filter((pair) => prop.amen.includes(pair[0]));
  jCard({
    tag: "Property",
    iconSrc: "amenity/demolish.png",
    title: "Demolish Amenity",
    close: () => openAmenities(prop),
    lead: `Which amenity do you want to tear out of your ${prop.name.toLowerCase()}?`,
    choices: list.map(([name, amenity]) => [
      amenity,
      () =>
        iosConfirm(
          "Demolish",
          `Are you sure you want to demolish your ${amenity.toLowerCase()}? This can't be undone.`,
          () => {
            prop.amen = prop.amen.filter((other) => other !== name);
            new Audio("sounds/a16_sndAmenityRenovation.wav").play().catch(() => {});
            say(`I demolished the ${amenity.toLowerCase()} in my ${prop.name.toLowerCase()}.`);
            notice(
              "Demolished",
              `You demolished the ${amenity.toLowerCase()} in your ${prop.name.toLowerCase()}.`,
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
  "a retired sea captain",
  "a young farming couple",
  "a railroad man",
  "a widow with five children",
  "a wealthy merchant",
  "a schoolteacher",
  "a banker",
  "a blacksmith",
  "a newlywed couple",
  "a gold rush millionaire",
  "an immigrant family",
  "a country doctor",
  "a cattle baron",
  "a riverboat gambler",
  "a parson and his family",
  "a mill owner",
  "a land speculator",
  "a retired colonel",
];
const houseBuyer = () => pickR(isOldEra() ? OLD_HOUSE_BUYERS : HOUSE_BUYERS);
const HOUSE_BUYERS = [
  "a crypto trader",
  "a retired old man",
  "a mafia boss",
  "a family of 5",
  "a young couple",
  "a famous rapper",
  "a tech startup founder",
  "a divorced dentist",
  "a pro wrestler",
  "a widow and her 3 cats",
  "a real estate flipper",
  "a professional poker player",
  "a soap opera actress",
  "a newlywed couple",
  "an eccentric billionaire",
  "a retired NFL player",
  "a group of college roommates",
  "a heavy metal drummer",
  "a nervous first-time buyer",
  "a TikTok influencer",
  "a doomsday prepper",
  "a family of 8",
  "a Hollywood stuntman",
  "a mysterious woman who paid in cash",
  "a retired schoolteacher",
  "a reality TV star",
  "a single dad of twins",
  "a foreign prince",
  "a lottery winner",
  "a cult leader",
  "a surgeon",
  "a pastor and his family",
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
    say(`I sold my ${prop.name.toLowerCase()} at ${prop.addr} to ${where} for ${usd(price)}.`);
    notice(
      "Sold!",
      `You sold your ${prop.name.toLowerCase()} at ${prop.addr} to ${where} for ${usd(price)}!${owed ? `<br><br>${usd(owed)} went to paying off the mortgage.` : ""}`,
      null,
      true,
    );
  }
}
function sellHouseCard(prop) {
  if (prop.forSale) {
    return iosConfirm(
      "For Sale",
      `Your ${prop.name.toLowerCase()} is listed for ${usd(prop.forSale.price)}. Take it off the market?`,
      () => {
        prop.forSale = null;
        say(`I took my ${prop.name.toLowerCase()} off the market.`);
        openPropertyScreen(prop);
      },
    );
  }
  const value = homeValue(prop);
  const owed = homeOwe(prop);
  const multipliers = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.75].map((mult) => hRound(value * mult));
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="jm-tag" style="margin-top:12px">Property</div>\n      <h4><img src="houses/${prop.sprite}.png" alt=""><span>${prop.addr}</span></h4>\n      <div class="lead">Sell your ${prop.br}br/${prop.ba}ba ${prop.name.toLowerCase()} today!</div>\n      <table><tbody><tr><td><b>Type:</b> ${prop.name}</td></tr><tr><td><b>Purchase Price:</b> ${usd(prop.paid || prop.price)}</td></tr>\n        <tr><td><b>Estimated Value:</b> ${usd(value)}</td></tr>${owed ? `<tr><td><b>Mortgage Owed:</b> ${usd(owed)}</td></tr>` : ""}</tbody></table>\n      <div class="ev-bars"><b>Condition</b><i><u style="width:${Math.max(2, prop.cond)}%;background:${barCol(prop.cond)}"></u></i></div>\n      <label class="hr-lab">Pick your asking price:</label><div class="hr-sel"><select id="hsSel">${multipliers.map((price, opt) => `<option value="${opt}"${opt === 2 ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hsGo">List it for sale</button>`;
  const close = () => evWrap.classList.remove("open");
  document.getElementById("propX").onclick = close;
  document.getElementById("hsGo").onclick = () => {
    const price = multipliers[+document.getElementById("hsSel").value];
    close();
    prop.forSale = {
      price: price,
      since: state.age,
    };
    say(`I listed my ${prop.name.toLowerCase()} at ${prop.addr} for ${usd(price)}.`);
    if (chance(saleOdds(prop, price) * 0.45)) {
      screen.classList.remove("open");
      return soldHome(prop, price, houseBuyer());
    }
    notice(
      "Listed",
      `You listed your ${prop.name.toLowerCase()} for ${usd(price)}.<br><br>You'll hear from your realtor when a buyer comes along.`,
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
    return notice("Too young", "You're too young to throw a house party.", null, true);
  }
  if (prop.partyAt === state.age) {
    return notice("Party", `You already threw a party at your ${addr} this year.`, null, true);
  }
  const cost = isOldEra()
    ? eraCash(rint(5, 20) * 0.2 * Math.max(1, prop.br / 3))
    : Math.round(rint(5, 20) * 100 * Math.max(1, prop.br / 3));
  if (state.money < cost) {
    return notice("Flat broke", "You can't afford to throw a party right now.", null, true, brokeRows(cost));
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
    say(`${host.name} haunted my house party and scared everyone away.`);
    return notice(
      "Uninvited guest",
      `${host.name} crashed your party at your ${addr}, and your guests ran out screaming!`,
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
    say(`I threw a party at my ${addr}. ${guests} people came!`);
    return notice(
      pickR(["Party animal", "Raging success", "What a night"]),
      `You threw a party at your ${addr}. ${guests} people showed up and had a blast!`,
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
  say(`I threw a party at my ${addr}, but hardly anyone came.`);
  notice("Party pooper", `You threw a party at your ${addr}, but hardly anyone showed up.`, back, true);
}
// =================================================================================================
// 12. RENOVATIONS AND HOME PARTIES
// =================================================================================================
function renovateCard(prop) {
  if (state.age < 18) {
    return notice("Too young", "You must be at least 18 to renovate a property.", null, true);
  }
  const newValue = Math.round(prop.price * (0.8 + prop.cond / 250));
  const round = hRound;
  const rates = [0.0326, 0.0978, 0.163, 0.228, 0.326].map((rate) => round(newValue * rate));
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="jm-tag" style="margin-top:12px">Property</div>\n      <h4><img src="houses/${prop.sprite}.png" alt=""><span>${prop.addr}</span></h4>\n      <div class="lead">Renovate your ${prop.name.toLowerCase()} today!</div>\n      <table><tbody><tr><td><b>Type:</b> ${prop.name}</td></tr><tr><td><b>Size:</b> ${prop.br}br/${prop.ba}ba</td></tr><tr><td><b>Age:</b> ${prop.built} Years</td></tr>\n        <tr><td><b>Estimated Value:</b> ${usd(newValue)}</td></tr></tbody></table>\n      <div class="ev-bars"><b>Condition</b><i><u style="width:${Math.max(2, prop.cond)}%;background:${barCol(prop.cond)}"></u></i></div>\n      <label class="hr-lab">Pick your budget:</label><div class="hr-sel"><select id="renoSel">${rates.map((cost, value) => `<option value="${value}">${usd(cost)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="renoGo">Renovate it</button>`;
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
      return notice("Flat broke", `You can't afford a ${usd(cost)} renovation.`, null, true, brokeRows(cost));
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
    say(`I spent ${usd(cost)} renovating my ${prop.name.toLowerCase()}.`);
    notice(
      prop.cond >= 95 ? "Good as new" : "Renovated",
      `Your renovation of your ${prop.name.toLowerCase()} is complete. Its condition went from ${boost}% to ${prop.cond}%.`,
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
              tag: "Property",
              iconSrc: `houses/${prop.sprite}.png`,
              title: "Offer",
              surprise: true,
              lead: `${buyer[0].toUpperCase() + buyer.slice(1)} has offered you ${usd(fair)} for your ${prop.name.toLowerCase()} at ${prop.addr}.<br><br>What will you do?`,
              rows: [
                ["Offer", usd(fair)],
                ["Asking Price", usd(forSale.price)],
                ["Time on Market", `${years} Year${years === 1 ? "" : "s"}`],
              ],
              choices: [
                ["Accept the offer", () => soldHome(prop, fair, buyer)],
                [
                  `Counter at ${usd(forSale.price)}`,
                  () => {
                    if (chance(Math.max(0.12, 0.55 - (forSale.price / homeValue(prop) - 1)))) {
                      return soldHome(prop, forSale.price, buyer);
                    }
                    say(
                      `I countered ${buyer}'s offer on my ${prop.name.toLowerCase()}, and they walked away.`,
                    );
                    notice(
                      "No deal",
                      `${buyer[0].toUpperCase() + buyer.slice(1)} walked away from the deal.`,
                      null,
                      true,
                    );
                  },
                ],
                [
                  "Reject it",
                  () => say(`I rejected an offer of ${usd(fair)} for my ${prop.name.toLowerCase()}.`),
                ],
                [
                  "Take it off the market",
                  () => {
                    prop.forSale = null;
                    say(`I took my ${prop.name.toLowerCase()} off the market.`);
                  },
                ],
              ],
            });
          });
        } else if (years >= 2) {
          say(`My ${prop.name.toLowerCase()} is still on the market.`);
        }
      }
    }
  }
});
// =================================================================================================
// 13. GHOSTS
// =================================================================================================
const GHOST_NAMES = [
  "The Grey Lady",
  "Bloody Mary",
  "The Headless Horseman",
  "The Weeping Widow",
  "Old Man Withers",
  "The Phantom Butler",
  "Little Agnes",
  "Sir Reginald the Restless",
  "The Hooded Monk",
  "Captain Blackwood",
  "Lady Ashworth",
  "The Drummer Boy",
  "The Lady in White",
  "Mad Jack the Miller",
  "The Screaming Skull",
  "Countess Vespera",
  "The Cellar Dweller",
  "Brother Ambrose",
  "The Chimney Sweep",
  "Ethel the Unseen",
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
