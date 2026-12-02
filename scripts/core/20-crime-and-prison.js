/* ============================================================================================
 * CRIME, JUSTICE AND PRISON
 * ============================================================================================
 * Everything about breaking the law, in one file (moved here from 19, 20 and 21):
 *   1. The Crime menu, victims, murder and hiring a hitman
 *   2. Charges and sentences (how long each crime can put you away)
 *   3. Arrest, lawyers, plea, verdict, executions and infamy
 *   4. Prison: going in, getting out, the Prison menu and its activities
 *   5. Prison minigames: escape maze, yard fights, riot; prison events and parole
 *   6. The crimes themselves: hacking, car theft, burglary, arson, kidnapping, drugs,
 *      vandalism, bank robbery, identity theft, and the random crime events
 * Loaded right after 19-fertility-and-art.js. Many names here are used by other files
 * (arrest, goToPrison, release, openCrime, CHARGES, crimeSnd, ...): search before renaming.
 * Player-facing text must stay exactly as written (the translations match it word for word).
 * ============================================================================================ */

// CONTENTS
//  1. The crime menu, victims, murder and hitmen
//  2. Charges and sentences: [min years, max years, death penalty possible]
//  3. Arrest, lawyers, plea, verdict, executions and infamy
//  4. Prison: going in, getting out, the prison menu and activities
//  5. Prison minigames (escape, yard fights, riot), prison events and parole
//  6. The crimes: hacking, car theft, burglary, arson, kidnapping, drugs, bank robbery, id theft

// =================================================================================================
// 1. THE CRIME MENU, VICTIMS, MURDER AND HITMEN
// =================================================================================================
const CRIMES = [
  ["arson", "fire", "Arson", "Light up a fire", 12],
  ["bank", "bank", "Bank Robbery", "Rob a bank", 16],
  ["burglary", "raccoon", "Burglary", "Burgle a home", 10],
  ["buydrugs", "pill", "Buy Drugs", "Buy drugs for yourself", 14],
  ["embezzle", "money-flying", "Embezzle", "Embezzle funds from work", 16],
  ["gta", "car-front", "Grand Theft Auto", "Steal a car", 14],
  ["hack", "laptop", "Hack", "Hack into someone's computer", 13],
  ["hitman", "hitman", "Hitman", "Arrange a contract killing", 18],
  ["kidnap", "chains", "Kidnapping", "Kidnap someone", 18],
  ["mischief", "mischief", "Mischief", "Engage in some mischief", 8],
  ["murder", "knife", "Murder", "Kill someone", 14],
  ["pickpocket", "jeans", "Pickpocket", "Pickpocket a stranger", 8],
  ["porch", "jolly-roger", "Porch Pirate", "Steal a neighbor's mail", 8],
  ["shoplift", "shopbags", "Shoplifting", "Steal merchandise from a store", 8],
  ["vandal", "palette", "Vandalism", "Deface someone's property", 8],
  ["jewel", "jewel", "Jewel Heist", "Attempt a jewelry store heist", 16],
  ["art", "artframe", "Art Theft", "Steal a valuable masterpiece", 18],
  ["counterfeit", "counterfeit", "Counterfeiting", "Deal in fake currency", 0],
  ["identity", "idcard.png", "Identity Theft", "Assume a stolen identity", 16],
  ["fraud", "fraud", "Fraud", "Run a dishonest scheme", 0],
  ["smuggle", "smuggle", "Smuggling", "Move forbidden goods", 0],
  ["launder", "launder", "Money Laundering", "Conceal illicit profits", 0],
  ["betting", "betting", "Illegal Betting", "Wager in an underground ring", 0],
  ["trespass", "trespass", "Trespassing", "Enter a restricted property", 0],
  ["streetrace", "streetrace", "Street Racing", "Enter an illegal street race", 0],
  ["drugs", "pill", "Sell Drugs", "Sell drugs on the black market", 13],
  ["train", "locomotive", "Train Robbery", "Rob a train", 16],
];
state.record = 0;
const CRIMES_OFF = new Set(["train"]);
const CRIMES_TAB_ONLY = new Set(["fraud", "launder", "betting", "trespass", "streetrace"]);
const CRIME_MODS = {
  drugs: "crimeDrugs",
};
function openCrime() {
  sTitle.textContent = "CRIME";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = CRIMES.filter(
    ([id]) =>
      (!CRIME_MODS[id] || mods[CRIME_MODS[id]]) && (!isOldEra() || (id !== "gta" && id !== "streetrace")),
  )
    .map(([id, icon, label, desc, minAge]) => {
      const locked =
        CRIMES_OFF.has(id) ||
        state.age < minAge ||
        (id === "embezzle" && !state.job) ||
        (isOldEra() && /^(launder|identity|art|counterfeit|jewel)$/.test(id));
      return `<div class="row${locked ? " dis" : ""}" data-cr="${id}"><img src="crime/${/\.(png|svg|webp)$/.test(icon) ? icon : icon + ".png"}"><div class="t"><b>${label}</b><span>${desc}</span></div>${locked ? "" : DOTS}</div>`;
    })
    .join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-cr]").forEach(
    (row) =>
      (row.onclick = () => {
        if (isOldEra() && /^(launder|identity|art|counterfeit|jewel)$/.test(row.dataset.cr)) {
          return notice(
            "Not available",
            `${CRIMES.find((entry) => entry[0] === row.dataset.cr)[2]} isn't available in the 1800s.`,
            null,
            true,
          );
        }
        if (CRIMES_OFF.has(row.dataset.cr)) {
          return notice(
            "Error",
            `${CRIMES.find((entry) => entry[0] === row.dataset.cr)[2]} is not available right now.`,
            null,
            true,
          );
        }
        if (row.classList.contains("dis") || CRIMES_TAB_ONLY.has(row.dataset.cr)) {
          return;
        }
        const crime = CRIMES.find((entry) => entry[0] === row.dataset.cr);
        if (crime[0] === "buydrugs" && state.age >= crime[4] && window.DRUG_USE) {
          play("choice");
          return DRUG_USE.open();
        } else if (state.age < crime[4]) {
          return notice(crime[2], `You're too young to ${crime[3][0].toLowerCase() + crime[3].slice(1)}.`);
        } else {
          play("choice");
          crimeEvent(crime);
          return;
        }
      }),
  );
}
function busted(crime) {
  state.record++;
  arrest(crime);
}
const attempt = (odds, after, crimeName, note) => {
  if (chance(odds)) {
    return after();
  }
  busted(crimeName, note);
  return `I tried to commit ${crimeName}, but I got caught.`;
};
const victims = () => [
  ...state.parents
    .filter((person) => !person.dead)
    .map((person) => ({
      name: `${person.first} ${SURNAME}`,
      rel: `your ${person.role.toLowerCase()}`,
      title: person.role,
      g: person.gender,
      look: person.look,
      age: person.ageAtBirth + state.age,
      love: person.rel,
      parent: true,
      kill: () => {
        person.dead = true;
        person.diedAt = state.age;
      },
    })),
  ...state.family
    .filter((person) => !person.dead && relAge(person) >= 1 && famOn(person))
    .map((person) => ({
      name: `${person.first} ${person.last}`,
      rel: `your ${relLabel(person)}`,
      title: relTitle(person),
      g: person.g,
      look: person.look,
      age: relAge(person),
      love: person.rel,
      kill: () => {
        person.dead = true;
        person.diedAt = state.age;
        person.diedAge = relAge(person);
      },
    })),
  ...state.friends.map((person) => ({
    name: `${person.first} ${person.last}`,
    rel: "your friend",
    title: "Friend",
    g: person.g,
    look: person.look,
    age: friendAge(person),
    love: person.rel,
    kill: () => state.friends.splice(state.friends.indexOf(person), 1),
  })),
];
const MURDER_METHODS = [
  ["Drive-By", "performed a drive-by shooting on {v}"],
  ["Electrocute Them", "electrocuted {v}"],
  ["Burn Them", "set {v} on fire"],
  ["Push Down Stairs", "pushed {v} down the stairs"],
  ["Bear Trap", "caught {v} in a bear trap"],
  ["Strangle Them", "strangled {v}"],
  ["Poison Them", "poisoned {v}"],
  ["Stab Them", "stabbed {v}"],
  ["Drown Them", "drowned {v}"],
  ["Run Them Over", "ran over {v} with a car"],
  ["Hit Them With a Bat", "beat {v} with a baseball bat"],
];
function victimDies(victim, cause) {
  victim.kill();
  [...state.parents, ...state.family, ...state.friends].forEach((person) => {
    if (!person.dead) {
      person.rel = rint(0, 3);
    }
  });
  renderStats();
  deathQueue.push({
    name: victim.name,
    title: victim.title,
    age: victim.age,
    look: victim.look,
    g: victim.g,
    rel: victim.love,
    parent: victim.parent,
    murdered: true,
  });
  setTimeout(showDeaths, 400);
  return cause;
}
function tagCard({
  tag = "Crime",
  iconSrc: iconSrc,
  title: title,
  lead: lead,
  rows = [],
  choices: choices,
  surprise = true,
}) {
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${tag}</div>\n      <h4><img src="${iconSrc}" alt=""><span>${title}</span></h4>\n      <div class="lead">${lead}</div>\n      ${rows.length ? `<table class="jc"><tbody>${rows.map(([key, value]) => `<tr><td><b>${key}:</b> ${value}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${choices.map((choice, index) => `<button class="jm-apply ev-btn" data-c="${index}">${choice[0]}</button>`).join("")}\n      ${surprise ? '<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>' : ""}</div>`;
  const pick = (index) => {
    evWrap.classList.remove("open");
    choices[index][1]();
  };
  ev.querySelectorAll("[data-c]").forEach((button) => (button.onclick = () => pick(+button.dataset.c)));
  const surpriseBtn = ev.querySelector(".ev-surprise");
  if (surpriseBtn) {
    surpriseBtn.onclick = () => pick(rint(0, choices.length - 1));
  }
  evWrap.classList.add("open");
}
const HITMEN = [
  ["Al Capone", "m"],
  ["Shao Kahn", "m"],
  ["Jango Fett", "m"],
  ["Arya Stark", "f"],
  ["Jane Smith", "f"],
  ["John Wick", "m"],
  ["Agent 47", "m"],
  ["Boba Fett", "m"],
  ["Anton Chigurh", "m"],
  ["Elektra", "f"],
  ["The Bride", "f"],
  ["Leon", "m"],
  ["Mr. Smith", "m"],
  ["Villanelle", "f"],
  ["Hanzo", "m"],
  ["La Femme Nikita", "f"],
  ["Deadshot", "m"],
  ["Black Widow", "f"],
];
const HIT_WEAPONS = [
  "a bow & arrow",
  "a sniper rifle",
  "a sickle",
  "a poison dart",
  "a katana",
  "piano wire",
  "a car bomb",
  "a crossbow",
  "a chainsaw",
  "a pencil",
  "a frying pan",
  "a pillow",
  "a nail gun",
  "a garden hoe",
  "a golf club",
];
function hitmanCard(relatives) {
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/hitman.png" alt=""><span>Hitman</span></h4>\n      <div class="lead">You're thinking about hiring a hitman to take care of someone.</div>\n      <label class="hr-lab">Pick your victim:</label>\n      <div class="hr-sel"><select id="hVictim">${relatives.map((person, index) => `<option value="${index}">${person.name} (${person.title})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hGo">Look for a hitman</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("hGo").onclick = () => {
    const victim = relatives[+document.getElementById("hVictim").value];
    close();
    screen.classList.remove("open");
    const [hitman, gender] = pickR(HITMEN);
    const pronoun = gender === "f" ? "She" : "He";
    const objPronoun = gender === "f" ? "her" : "him";
    const price = rint(10, 45) * 1000 + rint(0, 9) * 100;
    const firstName = victim.name.split(" ")[0];
    const relation = victim.rel.replace("your ", "my ");
    say(
      `I contacted a hitman named ${hitman} to explore the possibility of whacking out ${relation}, ${firstName}. ${pronoun} quoted me ${usd(price)} to get the job done.`,
    );
    setTimeout(
      () =>
        tagCard({
          iconSrc: "crime/hitman.png",
          title: hitman,
          lead: `You found a hitman going by the name of ${hitman} who is willing to pull off the hit on ${victim.rel}, ${firstName}.<br><br>What will you do?`,
          rows: [["Cost", usd(price)]],
          choices: [
            [`Hire ${objPronoun}`, () => hireHitman(victim, hitman, gender, price)],
            ["Actually, never mind", () => say(`I decided not to hire ${hitman}.`)],
          ],
        }),
      250,
    );
  };
  evWrap.classList.add("open");
}
function hireHitman(victim, hitman, gender, price) {
  if (state.money < price) {
    say(`I couldn't afford to hire ${hitman}.`);
    return notice(
      "Not enough",
      `You don't have enough money to hire ${hitman}.<br><br>You are ${usd(price - state.money)} short.`,
    );
  }
  state.money -= price;
  renderStats();
  say("I agreed to go through with it.");
  const objPronoun = gender === "f" ? "her" : "him";
  const pronoun = gender === "f" ? "Her" : "His";
  const roll = Math.random();
  if (roll < 0.55) {
    const hitWeapon = pickR(HIT_WEAPONS);
    say(`${hitman} pulled off the hit on ${victim.rel.replace("your ", "my ")} using ${hitWeapon}!`);
    victimDies(victim, "");
    if (chance(0.12)) {
      setTimeout(() => arrest("arranging a contract killing"), 900);
    }
    return notice(
      "Job done",
      `Your hitman, ${hitman}, pulled off the hit on ${victim.rel} using ${hitWeapon}!`,
    );
  }
  if (roll < 0.7) {
    say(`${hitman} ran off with my money!`);
    return notice(
      "Call the cops!",
      `Your hitman, ${hitman}, ran off with your money without pulling off the hit on ${victim.rel}!`,
    );
  }
  if (roll < 0.85) {
    say(`${hitman} turned out to be an undercover cop!`);
    notice("Killer cop", `Your hitman, ${hitman}, turned out to be an undercover cop!`);
    return busted("conspiracy to commit murder", 4);
  }
  const fee = rint(3, 12) * 1000 + rint(0, 9) * 100;
  const weapon = pickR(HIT_WEAPONS);
  setTimeout(
    () =>
      tagCard({
        iconSrc: "crime/hitman.png",
        title: hitman,
        lead: `Your hitman, ${hitman}, is now threatening to kill you with ${weapon} too unless you pay ${objPronoun} another ${usd(fee)}!<br><br>What will you do?`,
        choices: [
          [
            `Tell ${objPronoun} a deal is a deal`,
            () => {
              if (chance(0.5)) {
                say(`I told ${hitman} a deal is a deal. ${pronoun} threat was a bluff.`);
                victimDies(victim, "");
                return notice("Job done", `${hitman} backed down and pulled off the hit on ${victim.rel}!`);
              }
              state.stats.Health = clamp(state.stats.Health - rint(20, 40));
              renderStats();
              hurt();
              say(`${hitman} attacked me with ${weapon}!`);
              notice(
                "Attacked!",
                `${hitman} attacked you with ${weapon}! You barely escaped with your life.`,
              );
            },
          ],
          [
            "Call the police",
            () => {
              say(`I called the police on my hitman, ${hitman}.`);
              notice("Call the cops!", `The police arrested ${hitman}… and questioned you about the hit.`);
              if (chance(0.5)) {
                busted("arranging a contract killing", 4);
              }
            },
          ],
          [
            "Run for my life",
            () => {
              say(`I ran for my life from my hitman, ${hitman}.`);
              notice(
                "Run!",
                `You ran for your life and ${hitman} lost track of you. ${She2(gender)} also kept your money.`,
              );
            },
          ],
          [
            `Pay ${objPronoun} the extra ${usd(fee)}`,
            () => {
              if (state.money < fee) {
                return notice("Not enough", `You can't afford to pay ${hitman} ${usd(fee)}!`);
              }
              state.money -= fee;
              renderStats();
              const hitWeapon = pickR(HIT_WEAPONS);
              say(`I paid ${hitman} another ${usd(fee)}. ${hitman} pulled off the hit using ${hitWeapon}!`);
              victimDies(victim, "");
              notice(
                "Job done",
                `Your hitman, ${hitman}, pulled off the hit on ${victim.rel} using ${hitWeapon}!`,
              );
            },
          ],
        ],
      }),
    250,
  );
}
const She2 = (gender) => (gender === "f" ? "She" : "He");
const ATTACK_WEAPONS = [
  "a baseball bat",
  "a kitchen knife",
  "a hammer",
  "a frying pan",
  "a crowbar",
  "a golf club",
  "a lamp",
  "a wrench",
  "a broken bottle",
  "a chair",
  "a fire poker",
  "a shovel",
  "their bare hands",
  "a tire iron",
];
function survivorAttack(attacker) {
  const weapon = pickR(ATTACK_WEAPONS);
  const relation = attacker.rel.replace("your ", "my ");
  const respond = () => {
    hurt();
    if (chance(0.5)) {
      setTimeout(
        () => die(`injuries from being attacked by ${relation}, ${attacker.name}, with ${weapon}`),
        900,
      );
      return `${attacker.name} attacked me with ${weapon}.`;
    } else {
      state.stats.Health = clamp(state.stats.Health - rint(35, 60));
      state.stats.Happiness = clamp(state.stats.Happiness - 10);
      renderStats();
      return `${attacker.name} attacked me with ${weapon}! I was seriously injured.`;
    }
  };
  openEvent({
    kind: attacker.title,
    make: () => ({
      who: attacker.name,
      av: "1f4a5",
      icon: "1f4a5",
      title: "Attacked!",
      feedback: true,
      angry: true,
      person: {
        look: attacker.look,
        g: attacker.g,
        age: attacker.age,
      },
      desc: `${attacker.rel[0].toUpperCase() + attacker.rel.slice(1)}, ${attacker.name.split(" ")[0]}, survived your attack and is coming after you with ${weapon}!<br><br>What will you do?`,
      choices: [
        ["Fight back", respond],
        ["Try to run", respond],
        ["Beg for mercy", respond],
      ],
    }),
  });
}
function murderCard(relatives) {
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/knife.png" alt=""><span>Murder</span></h4>\n      <div class="lead">You're really feeling like you shouldn't be doing this.</div>\n      <label class="hr-lab">Pick your victim:</label>\n      <div class="hr-sel"><select id="mVictim">${relatives.map((person, index) => `<option value="${index}">${person.name} (${person.title})</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your method:</label>\n      <div class="hr-sel"><select id="mMethod">${MURDER_METHODS.map(([label], value) => `<option value="${value}">${label}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="mGo">Commit the murder</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("mGo").onclick = () => {
    const victim = relatives[+document.getElementById("mVictim").value];
    const [, method] = MURDER_METHODS[+document.getElementById("mMethod").value];
    const pronoun = victim.g === "f" ? "She" : "He";
    const relation = victim.rel.replace("your ", "my ");
    close();
    screen.classList.remove("open");
    mischief();
    const blade = !!window.FL_PERKS && !!FL_PERKS.owns("blade");
    const // [Perks pack]
      roll = blade ? 0 : mods.neverCaught ? Math.random() * 0.85 : Math.random();
    if (roll < 0.45) {
      say(`I ${method.replace("{v}", relation)}! ${pronoun} died.`);
      state.stats.Happiness = clamp(state.stats.Happiness - 8);
      victimDies(victim, "");
      if (!mods.neverCaught && chance(0.3)) {
        setTimeout(() => arrest("murder"), 900);
      }
      return notice("Don't tell a soul", `You ${method.replace("{v}", victim.rel)}!<br><br>${pronoun} died.`);
    } else if (roll < 0.85) {
      say(`I tried to murder ${relation}, ${victim.name}, but ${pronoun.toLowerCase()} survived.`);
      notice("Botched", `You ${method.replace("{v}", victim.rel)}, but ${pronoun.toLowerCase()} survived!`);
      return queuePopup(() => survivorAttack(victim));
    } else {
      say(`I tried to murder ${relation}, ${victim.name}.`);
      busted("attempted murder", 4);
      return;
    }
  };
  evWrap.classList.add("open");
}

// =================================================================================================
// 2. CHARGES AND SENTENCES: [min years, max years, death penalty possible]
// =================================================================================================
const CHARGES = {
  murder: [15, 40, true],
  "attempted murder": [6, 18],
  "arranging a contract killing": [12, 30, true],
  "conspiracy to commit murder": [8, 20],
  "bank robbery": [5, 15],
  "train robbery": [6, 16],
  "grand theft auto": [2, 6],
  burglary: [1, 5],
  embezzlement: [2, 8],
  hacking: [1, 4],
  shoplifting: [1, 2],
  arson: [2, 10],
  kidnapping: [8, 25],
  "drug dealing": [2, 10],
  vandalism: [1, 2],
  "identity theft": [1, 6],
  pickpocketing: [1, 2],
  "mail theft": [1, 2],
  trespassing: [1, 1],
  "making prank calls": [1, 1],
  extortion: [1, 5],
  racketeering: [5, 20],
  "escaping prison": [3, 8],
  assault: [1, 6],
  desertion: [2, 5],
  "selling a Medal of Honor": [1, 1],
  "dereliction of duty": [1, 3],
  "disobeying orders": [1, 4],
  "starting a prison riot": [2, 5],
  "account theft": [1, 4],
  "drug possession": [1, 2],
  "making threats": [1, 4],
  "making terroristic threats": [2, 10],
  "wire fraud": [1, 5],
  bribery: [1, 5],
  blackmail: [1, 6],
  robbery: [2, 8],
  "solicitation of murder": [5, 20],
};
const CHARGES_1800 = {
  murder: [20, 40, "cap"],
  "attempted murder": [5, 15],
  "arranging a contract killing": [15, 30, "cap"],
  "conspiracy to commit murder": [7, 20],
  "solicitation of murder": [5, 15],
  "bank robbery": [10, 25, "west"],
  "train robbery": [10, 30, "west"],
  robbery: [5, 15, "west"],
  burglary: [2, 10],
  embezzlement: [3, 10],
  shoplifting: [1, 2],
  arson: [5, 20, "rare"],
  kidnapping: [10, 30, "rare"],
  vandalism: [1, 1],
  pickpocketing: [1, 3],
  "mail theft": [2, 5],
  trespassing: [1, 1],
  extortion: [2, 7],
  blackmail: [2, 7],
  bribery: [1, 5],
  "escaping prison": [3, 8],
  assault: [1, 5],
  desertion: [2, 5, "mil"],
  "disobeying orders": [1, 4, "mil"],
  "dereliction of duty": [1, 3],
  "horse theft": [5, 15, "west"],
  "cattle rustling": [3, 10, "west"],
  counterfeiting: [5, 15],
  "starting a prison riot": [2, 6],
  "making threats": [1, 3],
};
const DP_ODDS_1800 = {
  cap: 0.5,
  west: 0.07,
  mil: 0.15,
  rare: 0.04,
};
const PRISONS_1800 = () =>
  state.country === "us"
    ? [
        ["Eastern State Penitentiary", 1829],
        ["Sing Sing Prison", 1826],
        ["Auburn State Prison", 1817],
        ["Joliet Penitentiary", 1858],
        ["San Quentin State Prison", 1852],
        ["Yuma Territorial Prison", 1876],
        ["Huntsville State Penitentiary", 1849],
        ["Newgate State Prison", 1800],
      ]
    : [
        ["Newgate Prison", 1800],
        ["Pentonville Prison", 1842],
        ["Dartmoor Prison", 1809],
        ["Millbank Penitentiary", 1816],
        ["Wandsworth Prison", 1851],
      ];
const LAW_FIRMS = [
  "Wright & Associates",
  "Phelps & Associates",
  "Lukes & Williamson",
  "Ito & Matsuda",
  "Castillo Law Group",
  "Hammond & Pierce",
  "Goldberg Legal",
];
const PRISON_WORDS = [
  "Glacier",
  "Iron Ridge",
  "Blackwater",
  "Red Rock",
  "Stonegate",
  "Pine Hollow",
  "Dusty Creek",
  "Granite Falls",
  "Shadow Valley",
  "Coldwater",
  "Riverbend",
  "Eagle Peak",
];
const EXEC_METHODS = ["Electric Chair", "Lethal Injection", "Firing Squad", "Gas Chamber", "Hanging"]; // =============================================================================================
// =================================================================================================
// 3. ARREST, LAWYERS, PLEA, VERDICT, EXECUTIONS AND INFAMY
// =================================================================================================
const brokeRows = (cost) =>
  `<div class="brk"><div><b>Cost:</b> ${usd(cost)}</div><div><b>Bank Balance:</b> ${usd(state.money)}</div></div>`;
const mischief = () => {
  if (!achSeen.has("Mischief Managed")) {
    setTimeout(() => showAchievement("Mischief Managed", "Commit a crime"), 700);
  }
};
function arrest(crime, custom) {
  if (state.dead || state.prison) {
    return;
  }
  const oldEra = isOldEra();
  const [lo, hi, leanRaw] = custom || (oldEra && CHARGES_1800[crime]) || CHARGES[crime] || [1, 4];
  const lean = oldEra ? (leanRaw === true ? "cap" : leanRaw || null) : null;
  const charge = {
    crime: crime,
    lo: lo,
    hi: hi,
    dp: oldEra
      ? !!lean && (lean !== "west" || state.country === "us") && state.age >= 16
      : !!leanRaw && state.age >= 18,
    dpKind: lean,
    lean: 0,
  };
  if (state.age < 18) {
    charge.hi = Math.min(charge.hi, 3);
    charge.lo = Math.min(charge.lo, charge.hi);
  }
  say(`I was arrested for ${crime}!`);
  whenClear(() => {
    if (oldEra) {
      play("gunCock");
    } else {
      crimeSnd("Cops");
    }
    const count = rint(2, 12);
    const detectives = rint(0, 6);
    const skill = rint(25, 95);
    const copTitle = state.country === "us" ? "sheriff" : "constable";
    const detectiveText = `${detectives} detective${detectives > 1 ? "s" : ""}`;
    const copText = charge.dp
      ? `${NUM_WORDS[count]} police officers${detectives ? `, ${detectiveText}, ` : " "}and the chief of police are all on the scene.`
      : `${NUM_WORDS[count]} police officers${detectives ? ` and ${detectiveText}` : ""} are all on the scene.`;
    const arrestLine = oldEra
      ? pickR([
          `The ${copTitle} levels a revolver at you and tells you to raise your hands.`,
          `The ${copTitle} clamps a pair of iron shackles on your wrists.`,
          `Two deputies drag you toward the ${copTitle === "sheriff" ? "jailhouse" : "lockup"}.`,
          `A crowd gathers to watch the ${copTitle} haul you off.`,
        ])
      : charge.dp && chance(0.5)
        ? copText
        : pickR([
            "An officer tells you to put your hands behind your back.",
            "An officer slaps a pair of handcuffs on your wrists.",
            "Two officers pin you against the squad car.",
            copText,
          ]);
    const step = () =>
      jCard({
        iconSrc: "prison/police.png",
        title: oldEra ? `The ${capFirst(copTitle)}` : "Police",
        surprise: true,
        lead: oldEra
          ? `You are being arrested by the ${copTitle}!<br><br>${arrestLine}<br><br>How will you behave?`
          : `You are being arrested by the police!<br><br>${arrestLine}<br><br>How will you behave?`,
        rows: [["Crime", capFirst(crime)]],
        bars: [["Their Professionalism", skill]],
        choices: [
          [
            "Cooperate with them",
            () => {
              say("I cooperated with the police during my arrest.");
              charge.lean += 0.08;
              charges(charge);
            },
          ],
          [
            "Flirt with them",
            () => {
              if (chance((100 - skill) / 300)) {
                say("I flirted with the arresting officer, who let me go!");
                return notice(
                  "Smooth criminal",
                  "You flirted with the arresting officer, who decided to let you go!",
                );
              }
              say("I flirted with the police during my arrest. It did not work.");
              charge.lean -= 0.04;
              notice("Not amused", "The officers were not amused by your flirting.", () => charges(charge));
            },
          ],
          [
            "Run for it",
            () => {
              if (chance(0.18)) {
                say("I ran from the police and got away!");
                return notice("Got away!", "You outran the police and got away!");
              }
              say("I tried to run from the police, but they tackled me.");
              charge.lean -= 0.08;
              charge.lo++;
              charge.hi += 2;
              notice(
                "Tackled",
                "You tried to run, but the officers tackled you to the ground. Resisting arrest won't look good in court.",
                () => charges(charge),
              );
            },
          ],
          ["Try to bribe them", () => setTimeout(finish, 50)],
          ...(state.royal && !state.royal.abdicated
            ? [
                [
                  "Disregard with royal power",
                  () => {
                    const royal = state.royal;
                    say(`I used my royal power to get out of being arrested for ${crime}.`);
                    const leak = chance(charge.dp ? 0.4 : 0.15);
                    if (leak) {
                      royRespect(-rint(2, 5));
                      royFame(-rint(1, 3));
                      say("The story of my royal get-out-of-jail card leaked to the press.");
                    }
                    notice(
                      "Royal privilege",
                      `"${royal.honorific || "Your highness"}," the officer says, stepping back. The police recognized the ${royal.title} and let you go.${leak ? "<br><br>Word of it leaked to the press, and people are not impressed." : ""}`,
                      null,
                      true,
                    );
                  },
                  "gold",
                ],
              ]
            : []),
        ],
      });
    const finish = () => {
      const scale = oldEra ? 1 : 100;
      const cost = oldEra
        ? Math.max(eraCash(300), Math.ceil(state.money))
        : Math.max(50000, Math.round(state.money / 100) * 100);
      const amount = oldEra
        ? Math.max(1, Math.min(Math.round(state.money / 2), cost) || eraCash(20))
        : Math.max(100, Math.min(Math.round(state.money / 2 / 100) * 100, cost) || 5000);
      ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Justice</div>\n          <h4><img src="prison/bribe.png" alt=""><span>Bribe</span></h4>\n          <div class="lead">How much will you offer the police as a bribe to let you go?</div>\n          <div class="gm-row"><span class="hr-lab" style="margin:0">Bribe</span><b id="brAmt">${usd(amount)}</b></div>\n          <input type="range" class="gm-range" id="brRange" min="${scale}" max="${cost}" step="${scale}" value="${amount}">\n          <button class="jm-apply ev-btn" id="brGo">Offer the bribe</button><button class="jm-apply ev-btn" id="brNo">Actually, never mind</button>\n          <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`;
      const slider = document.getElementById("brRange");
      slider.oninput = () => (document.getElementById("brAmt").textContent = usd(+slider.value));
      const closeCard = () => evWrap.classList.remove("open");
      const pay = (sum) => {
        closeCard();
        const fee =
          (oldEra ? eraCash(charge.dp ? 600 : charge.hi * 40) : charge.dp ? 60000 : charge.hi * 4000) *
          (0.4 + skill / 100);
        if (state.money < sum) {
          say("I tried to bribe the police with money I didn't have.");
          charge.lean -= 0.06;
          return notice("Broke", "You don't have that kind of money. The officers laughed at you.", () =>
            charges(charge),
          );
        } else if (chance(Math.min(0.85, (sum / fee) * (1.1 - skill / 100)))) {
          state.money -= sum;
          renderStats();
          chaChing();
          say(`I bribed the police ${usd(sum)} to let me go.`);
          return notice("Money talks", `You bribed the police ${usd(sum)}. They let you go!`);
        } else {
          say(`I tried to bribe the police ${usd(sum)}, but they arrested me anyway.`);
          charge.lean -= 0.1;
          notice(
            "Now they wanna be righteous",
            `You tried to bribe the police ${usd(sum)}!<br><br>They arrested you anyway!`,
            () => charges(charge),
          );
          return;
        }
      };
      document.getElementById("brGo").onclick = () => pay(+slider.value);
      document.getElementById("brNo").onclick = () => {
        closeCard();
        setTimeout(step, 50);
      };
      ev.querySelector(".ev-surprise").onclick = () => {
        if (chance(0.5)) {
          return pay(rint(1, Math.max(1, cost / scale)) * scale);
        }
        closeCard();
        return setTimeout(step, 50);
      };
      evWrap.classList.add("open");
    };
    step();
  });
}
function charges(info) {
  if (!info.opts && isOldEra()) {
    const base = info.dp ? 150 : 10 + info.hi * 6;
    const squire = ulast(state.country);
    const lawA = ulast(state.country);
    const lawB = ulast(state.country);
    info.opts = [
      [`Squire ${squire}, Country Lawyer`, eraCash(base * (0.6 + Math.random() * 0.4)), 0.3],
      [`${lawA} & ${lawB}, Trial Lawyers`, eraCash(base * (4 + Math.random() * 3)), 0.58],
      info.dp ? ["Court-Appointed Counsel", 0, 0.14] : ["Defend yourself", 0, 0.07],
    ];
  }
  if (!info.opts) {
    const [firstLawyer, secondLawyer] = [...LAW_FIRMS].sort(() => Math.random() - 0.5);
    const bill = info.dp ? 45000 : info.hi * 1200;
    const retainer = Math.round((bill * (0.8 + Math.random() * 0.6)) / 10) * 10;
    const extra = Math.round((retainer * (5 + Math.random() * 6)) / 10) * 10;
    info.opts = [
      [firstLawyer, ep(retainer), 0.33],
      [secondLawyer, ep(extra), 0.6],
      ["Public Defender", 0, 0.12],
    ];
  }
  // [Lawyers pack] a retained lawyer joins the case for free
  if (!isOldEra() && !info.retainerOpt && window.FL_LAWYERS && FL_LAWYERS.retained && FL_LAWYERS.retained()) {
    const lawyer = FL_LAWYERS.retained();
    info.retainerOpt = true;
    info.opts.unshift([`${lawyer.name} (on retainer)`, 0, Math.min(0.86, 0.42 + lawyer.skill / 250)]);
  }
  const fugitive = state.fugitive;
  if (!info.said) {
    info.said = true;
    say(`I was charged with ${info.crime}!`);
    if (fugitive) {
      say(`The police identified me as an escaped convict from ${fugitive.from}.`);
    }
  }
  const dpLine = isOldEra()
    ? info.dp
      ? "could " + (info.dpKind === "mil" ? "face a firing squad" : "hang for it")
      : `are facing up to ${yrs(info.hi)} of hard labor in ${state.age < 18 ? "a reform school" : "the penitentiary"}`
    : info.dp
      ? "are facing the death penalty"
      : `are facing up to ${yrs(info.hi)} in ${state.age < 18 ? "juvenile detention" : "prison"}`;
  const fugitiveLine = fugitive
    ? `<br><br>The police also identified you as an escaped convict. ${fugitive.death ? "You still have a death sentence" : `You still owe ${yrs(fugitive.left)}`} for ${fugitive.crime}, plus extra time for escaping.`
    : "";
  jCard({
    iconSrc: "prison/scale.png",
    title: "Criminal Charges",
    lead: `You've been charged with ${info.crime} and ${dpLine}!${fugitiveLine}<br><br>${isOldEra() ? "Who will speak for you before the judge and a jury of twelve?" : "Which local law firm will you hire to defend you in court?"}`,
    rows: info.opts.map(([text, cost]) => [text, usd(cost)]),
    choices: info.opts.map(([label, price, quality]) => [
      label,
      () => {
        if (state.money < price) {
          return notice(
            "Flat broke",
            `You don't have enough money to hire ${label}.<br><br>${state.money ? "You can't afford them." : "You are broke."}`,
            () => charges(info),
            false,
            brokeRows(price),
          );
        }
        if (price) {
          state.money -= price;
          renderStats();
          chaChing();
        }
        info.q = quality;
        info.pd = !price;
        say(
          price
            ? `I hired ${label} to represent me in court.`
            : label === "Defend yourself"
              ? "I decided to defend myself in court."
              : isOldEra()
                ? "The court appointed a lawyer to defend me."
                : "I hired a public defender to represent me in court.",
        );
        plea(info);
      },
    ]),
  });
}
function plea(info) {
  jCard({
    iconSrc: "prison/scale.png",
    title: "Plea",
    surprise: true,
    lead: `The judge has asked you to make a plea surrounding your charge for ${info.crime}. If you plead guilty, you may receive a shorter sentence than if you are convicted in a trial.<br><br>How will you plea?`,
    rows: [
      ["Possible Sentence", info.dp ? "Death" : yrs(info.hi)],
      ...(state.fugitive
        ? [["Escaped Sentence", state.fugitive.death ? "Death" : yrs(state.fugitive.left)]]
        : []),
    ],
    choices: [
      ["Guilty", () => verdict(info, "guilty")],
      ["Not guilty", () => verdict(info, "not")],
      ["No contest", () => verdict(info, "nc")],
    ],
  });
}
function verdict(info, answer) {
  say(
    answer === "guilty" ? "I plead guilty." : answer === "nc" ? "I plead no contest." : "I plead not guilty.",
  );
  crimeSnd("Stamp");
  const fugitive = state.fugitive;
  const extraYears = fugitive ? rint(2, 5) : 0;
  let escCrime = null;
  if (
    mods.alwaysWinCourt ||
    (answer === "not" &&
      chance(
        Math.max(
          0.03,
          Math.min(
            0.9,
            info.q + info.lean + (window.FL_LAWYERS && FL_LAWYERS.bonus ? FL_LAWYERS.bonus() : 0),
          ),
        ),
      ))
  ) {
    const dismissed = answer !== "not";
    say(
      dismissed ? `The judge dismissed my ${info.crime} case!` : `I was found not guilty of ${info.crime}!`,
    );
    if (!fugitive) {
      return setTimeout(
        () =>
          jCard({
            iconSrc: "prison/gavel.png",
            title: dismissed ? "Case Dismissed" : "Not Guilty",
            lead: dismissed
              ? `The judge threw out your ${info.crime} case and dropped all charges!<br><br>You are free to go.`
              : `The jury found you not guilty of ${info.crime}!<br><br>You are free to go.`,
            ok: () => {},
          }),
        350,
      );
    }
    escCrime = dismissed ? "Case Dismissed" : "Not Guilty";
  }
  let years = 0;
  let life = false;
  const minor = state.age < 18;
  if (!escCrime) {
    years = rint(info.lo, info.hi);
    if (answer === "guilty") {
      years *= 0.6;
    } else if (answer === "nc") {
      years *= 0.75;
    }
    years = Math.max(
      1,
      Math.round(
        years *
          (1 -
            info.q * 0.35 -
            info.lean -
            (window.FL_LAWYERS && FL_LAWYERS.sentenceCut ? FL_LAWYERS.sentenceCut() : 0)),
      ),
    );
    life =
      info.dp &&
      chance(
        (isOldEra()
          ? (DP_ODDS_1800[info.dpKind] || 0.05) * (answer === "not" ? 1 : answer === "nc" ? 0.8 : 0.6)
          : answer === "not"
            ? 0.08
            : answer === "nc"
              ? 0.06
              : 0.05) *
          (info.pd ? 1.4 : 1) *
          (1 - info.q * 0.5),
      );
    if (minor) {
      years = Math.min(years, rint(1, 3));
    }
  }
  const sentenceYears = years;
  if (fugitive) {
    years = Math.min(99, years + fugitive.left + extraYears);
    if (fugitive.death) {
      life = true;
    }
  }
  const prisonLevel = life || years >= 15 ? "Maximum" : years >= 5 || fugitive ? "Medium" : "Minimum";
  const yearNow = state.birthYear + state.age;
  const oldEra = isOldEra();
  const sentenceLabel = oldEra
    ? minor
      ? yearNow >= 1825
        ? `${state.city || "the County"} House of Refuge`
        : "the County Workhouse"
      : years <= 1 && !life
        ? `the ${ulast(state.country)} County ${state.country === "us" ? "Jail" : "Gaol"}`
        : pickR(
            PRISONS_1800()
              .filter(([, startYear]) => yearNow >= startYear)
              .map(([value]) => value),
          )
    : minor
      ? `${state.city || any(PRISON_WORDS)} Juvenile Detention Facility`
      : `${any(PRISON_WORDS)} ${prisonLevel === "Maximum" ? "Max" : prisonLevel} Security Prison`;
  const howLabel = oldEra
    ? info.dpKind === "mil" || (state.country === "us" && chance(0.1))
      ? "Firing Squad"
      : "Hanging"
    : any(EXEC_METHODS);
  const result = {
    crime: fugitive ? `${escCrime ? fugitive.crime : info.crime} and escaping prison` : info.crime,
    years: years,
    served: 0,
    name: sentenceLabel,
    sec: prisonLevel,
    juv: minor,
    behavior: rint(fugitive ? 20 : 45, fugitive ? 45 : 70),
    respect: rint(4, 20),
    gang: null,
    job: null,
    recap: !!escCrime,
    death: life
      ? fugitive && fugitive.death
        ? {
            age: Math.max(state.age + 1, fugitive.death.age),
            how: fugitive.death.how,
          }
        : {
            age: state.age + (oldEra ? 1 : rint(2, 6)),
            how: howLabel,
          }
      : null,
    did: {},
  };
  const numWords = ["zero", "one", "two", "three", "four", "five"];
  const story = life
    ? oldEra
      ? result.death.how === "Hanging"
        ? "hang by the neck until dead"
        : "death by firing squad"
      : `death by ${result.death.how.toLowerCase()}`
    : minor
      ? oldEra
        ? `${numWords[years] || years} year${years > 1 ? "s" : ""} in ${sentenceLabel}`
        : `${numWords[years] || years} year${years > 1 ? "s" : ""} at a juvenile detention center`
      : oldEra
        ? `${yrs(years)} of hard labor at ${sentenceLabel}`
        : `${yrs(years)} in prison`;
  say(
    escCrime
      ? `As an escaped convict, I was sent back to prison to serve ${story}.`
      : `I have been convicted of ${info.crime} and sentenced to ${story}!`,
  );
  const rowList = life
    ? [
        ["Execution Date", `${ordN(result.death.age)} Birthday`],
        ["Sentence", `Death (${result.death.how})`],
      ]
    : [["Sentence", minor ? `${years} Year${years > 1 ? "s" : ""}` : yrs(years)]];
  if (fugitive && !life) {
    if (!escCrime) {
      rowList.push([capFirst(info.crime), yrs(sentenceYears)]);
    }
    rowList.push(["Escaped Sentence", yrs(fugitive.left)], ["Escape Penalty", yrs(extraYears)]);
  }
  rowList.push(["Prison", sentenceLabel]);
  if (!minor) {
    rowList.push(["Prison Security", prisonLevel]);
  }
  const droppedOut = state.school ? state.school.level.toLowerCase() : null;
  const detail = fugitive
    ? "<br><br>" +
      (fugitive.death
        ? `Your death sentence for ${fugitive.crime} still stands.`
        : `That includes the ${yrs(fugitive.left)} you still owed for ${fugitive.crime} and ${yrs(extraYears)} for escaping prison.`)
    : "";
  const outcomeLine = escCrime
    ? `${escCrime === "Case Dismissed" ? `The judge threw out your ${info.crime} case` : `The jury found you not guilty of ${info.crime}`}, but you're still an escaped convict from ${fugitive.from}.<br><br>You've been sent back to serve ${story}.${detail}`
    : `You have been convicted of ${info.crime} and sentenced to ${story}!${detail}`;
  setTimeout(
    () =>
      jCard({
        brick: true,
        iconSrc: escCrime ? "prison/gavel.png" : "prison/sentence.png",
        title: escCrime ? "Back to Prison" : "Guilty",
        lead: `${outcomeLine}${droppedOut ? `<br><br>You have been forced to drop out of ${droppedOut}.` : ""}`,
        rows: rowList,
        ok: () => {
          goToPrison(result);
          if (window.crimeFamily) {
            crimeFamily(info.crime, result);
          }
        },
      }),
    350,
  );
}
function executionScene(record) {
  const hanging = record.death.how === "Hanging";
  const where = record.name.replace(/^the /, "");
  const speak = (text, cause) => {
    say(text);
    evWrap.classList.remove("open");
    if (hanging) {
      play("trapdoor");
      setTimeout(() => play("ropeCreak"), 250);
      setTimeout(() => play("crowdJeer"), 1100);
    } else {
      [0, 60, 110, 170, 240, 330].forEach((delay) => setTimeout(() => play("gunshot"), delay));
    }
    setTimeout(
      () => {
        state.prison = null;
        die(cause);
      },
      hanging ? 3200 : 1600,
    );
  };
  if (hanging) {
    play("crowdJeer");
    return jCard({
      brick: true,
      tag: "The Gallows",
      iconSrc: "prison/sentence.png",
      title: "Hanging Day",
      lead: `A crowd has packed the yard at ${where} to watch you hang. Pie sellers shout over the noise, children sit on their fathers' shoulders, and the hangman checks the knot on the noose.<br><br>You climb the thirteen steps to the trapdoor.`,
      choices: [
        [
          "Say your last words",
          () => speak(`I said my last words on the gallows at ${where} as the crowd jeered.`, "hanging"),
        ],
        [
          "Pray for forgiveness",
          () => speak(`I prayed for forgiveness on the gallows at ${where}.`, "hanging"),
        ],
        ["Curse the crowd", () => speak(`I cursed the crowd from the gallows at ${where}.`, "hanging")],
        ["Stand in silence", () => speak(`I stood in silence on the gallows at ${where}.`, "hanging")],
      ],
    });
  }
  play("gunCock");
  jCard({
    brick: true,
    tag: "Firing Squad",
    iconSrc: "prison/sentence.png",
    title: "Execution at Dawn",
    lead: `At dawn you are marched into the yard at ${where} and tied to a wooden post. Six riflemen stand in a line. One of them has a blank, so none of them will ever know who fired the fatal shot.<br><br>"Ready! Aim!"`,
    choices: [
      [
        "Refuse the blindfold",
        () => speak(`I refused the blindfold and faced the firing squad at ${where}.`, "a firing squad"),
      ],
      [
        "Accept the blindfold",
        () => speak(`I was blindfolded and shot by a firing squad at ${where}.`, "a firing squad"),
      ],
      [
        "Shout your last words",
        () => speak(`I shouted my last words at the firing squad at ${where}.`, "a firing squad"),
      ],
    ],
  });
}
function murderCount(text) {
  const murderText = String(text || "");
  if (/attempted murder/i.test(murderText) && !/\d+ counts? of murder/i.test(murderText)) {
    return 0;
  }
  const match = murderText.match(/(\d+) counts? of murder/i);
  if (match) {
    return +match[1];
  } else if (/murder|contract killing/i.test(murderText)) {
    return 1;
  } else {
    return 0;
  }
}
function infamyFromConviction(text) {
  const count = murderCount(text);
  if (!mods.infamousKillers || !count) {
    return;
  }
  const infamy = (state.infamy ||= {
    kills: 0,
    level: 0,
    hold: 0,
    floor: 0,
  });
  infamy.kills += count;
  const kills = infamy.kills;
  const level = Math.min(100, kills <= 2 ? 16 + kills * 4 : 24 + (kills - 2) * 6);
  infamy.level = Math.max(infamy.level, level);
  infamy.floor = Math.max(infamy.floor, Math.min(35, 4 + kills * 2));
  if (kills >= 15) {
    infamy.hold = Math.max(infamy.hold, state.age + rint(3, 5));
  } else if (kills >= 8) {
    infamy.hold = Math.max(infamy.hold, state.age + rint(1, 2));
  }
  const art = state.art;
  const fameOff = !art.fameOn;
  art.fameOn = true;
  infamy.extra = fameOff
    ? Math.max(0, (art.fame || 0) - infamy.level)
    : Math.max(0, (infamy.extra || 0) + (art.fame - (infamy.shown ?? art.fame)));
  art.fame = clamp(infamy.level + (infamy.extra || 0));
  infamy.shown = art.fame;
  renderStats();
  say(
    fameOff
      ? "My murder conviction made headlines and I became infamous."
      : "My latest murder conviction made me even more infamous.",
  );
  setTimeout(
    () =>
      whenClear(() =>
        notice(
          "Infamous",
          fameOff
            ? "Your murder conviction made headlines across the country.<br><br>Everyone knows your name now."
            : "Your latest conviction put your name back in every headline.",
          null,
          true,
        ),
      ),
    900,
  );
}

// =================================================================================================
// 4. PRISON: GOING IN, GETTING OUT, THE PRISON MENU AND ACTIVITIES
// =================================================================================================
function goToPrison(record) {
  state.prison = record;
  record.inmates = null;
  state.fugitive = null;
  if (!record.recap) {
    infamyFromConviction(record.crime);
  }
  state.felony ||= {
    crime: record.crime,
    age: state.age,
  };
  if (state.job) {
    say(`I lost my job as ${/^[aeiou]/i.test(state.job.t) ? "an" : "a"} ${state.job.t}.`);
    state.job = null;
  }
  if (state.partJob) {
    say(`I lost my part-time job as ${/^[aeiou]/i.test(state.partJob.t) ? "an" : "a"} ${state.partJob.t}.`);
    state.partJob = null;
  }
  if (state.school) {
    record.prevSchool = {
      type: state.school.type,
      grades: state.school.grades,
    };
    state.school = null;
  }
  say(
    `They sent me to ${record.name}, a ${record.sec.toLowerCase()} security ${record.juv ? "facility" : "prison"}.`,
  );
  if (phoneEl.classList.contains("flui")) {
    setTimeout(() => new Audio("freelife/sounds/jail-bars.wav").play().catch(() => {}), 150);
  }
  jailUI();
}
function jailUI() {
  phoneEl.classList.toggle("jailed", !!state.prison);
  updateDockTab();
  renderAvatar();
  renderStats();
}
function release(text, title = "Released") {
  const prison = state.prison;
  if (prison) {
    state.prisonYears = (state.prisonYears || 0) + (prison.served || 0);
  }
  if (prison && /Escap/i.test(title)) {
    state.fugitive = {
      crime: prison.crime.replace(/ and escaping prison$/i, ""),
      left: Math.max(1, prison.years - prison.served),
      death: prison.death,
      from: prison.name,
    };
  }
  state.prison = null;
  say(text);
  let out = "";
  if (state.age < 18 && !state.school && !state.droppedOut && levelFor(state.age)) {
    const school = newSchool(prison && prison.prevSchool ? prison.prevSchool.type : null);
    if (school) {
      state.school = school;
      if (prison && prison.prevSchool) {
        school.grades = clamp(prison.prevSchool.grades - rint(3, 10));
      }
      say(`I went back to school at ${school.name}.`);
      out = `<br><br>You're back in school at ${school.name}.`;
    }
  }
  jailUI();
  screen.classList.remove("open");
  notice(title, toYou(text) + out);
}
document.getElementById("ageBtn").addEventListener("click", () =>
  setTimeout(() => {
    const infamy = state.infamy;
    const art = state.art;
    if (state.dead || !infamy || !mods.infamousKillers || !art.fameOn) {
      return;
    }
    if (state.age >= infamy.hold) {
      infamy.level = Math.max(infamy.floor, infamy.level - rint(2, 5));
    }
    const gain = art.fame - (infamy.shown ?? art.fame);
    if (gain > 6) {
      infamy.extra = (infamy.extra || 0) + gain;
    }
    art.fame = clamp(infamy.level + (infamy.extra || 0));
    infamy.shown = art.fame;
    renderStats();
  }, 60),
);
const PRISON_JOBS = [
  ["Boiler Room Maintenance", "j-wrench", 4],
  ["Commissary Stocker", "j-can", 3],
  ["Highway Sign Maker", "j-sign", 3],
  ["License Plate Maker", "j-car", 3],
  ["Line Server", "j-plate", 3],
  ["Military Shoe Maker", "j-boot", 3],
  ["Military Uniform Maker", "j-guard", 3],
  ["Plumber", "j-toilet", 4],
  ["Sanitation Worker", "j-trash", 3],
  ["Tutor", "j-tutor", 4],
];
const GANGS = [
  [
    "Bitizen Mafia",
    "gang-1mf",
    "An elite gang",
    92,
    "You must be extremely well-respected to join this gang.",
  ],
  [
    "Killbillies",
    "gang-3m",
    "A violent gang",
    85,
    "You must have a proven track record of violence to join this gang.",
    () => state.prison.fights >= 2,
  ],
  [
    "Hecks Angels",
    "gang-9m",
    "A feared gang",
    78,
    "You must be well-respected and feared to join this gang.",
  ],
  [
    "Cash Money Wreckers",
    "gang-7mf",
    "A wealthy gang",
    68,
    "You must be rich to join this gang.",
    () => state.money >= 100000,
  ],
  ["Blue Ball Bulls", "gang-8m", "A vicious gang", 60, "You must be vicious to join this gang."],
  [
    "Illegal Jailiens",
    "gang-6m",
    "A foreigner gang",
    50,
    "You must be from another country to join this gang.",
  ],
  [
    "Brain Brothas",
    "gang-5m",
    "An intelligent gang",
    42,
    "You must be smart to join this gang.",
    () => state.stats.Smarts >= 70,
  ],
  [
    "Beefcake Bandits",
    "gang-4m",
    "A good-looking gang",
    34,
    "You must be good-looking to join this gang.",
    () => state.stats.Looks >= 70,
  ],
  [
    "Wrinkly Sneaks",
    "gang-2m",
    "A senior gang",
    20,
    "You must be a senior citizen to join this gang.",
    () => state.age >= 60,
  ],
  ["Tattletale Squad", "gang-10m", "An unfeared gang", 5, "Anyone can join this gang. Nobody wants to."],
];
const INMATE_ADJ = [
  "Jizzy",
  "Fresh",
  "Simple",
  "Eager",
  "Lil",
  "Big",
  "Crazy",
  "Slim",
  "Smooth",
  "Dirty",
  "Sleepy",
  "Mad",
  "Shady",
  "Lucky",
  "Quiet",
  "Tiny",
];
const INMATE_NICK = [
  "Loads",
  "Snoop",
  "Crash",
  "Pierre",
  "Cameron",
  "Bones",
  "Tank",
  "Chopper",
  "Rocco",
  "Ghost",
  "Spider",
  "Biscuit",
  "Moose",
  "Knuckles",
  "Dice",
  "Razor",
];
const SEXUALITIES = ["Straight", "Straight", "Straight", "Gay", "Bisexual"];
const JUV_CRIMES = [
  "Keying a Car",
  "Shoplifting",
  "Vandalism",
  "Graffiti",
  "Assault",
  "Underage Drinking",
  "Joyriding",
  "Arson",
  "Burglary",
  "Pickpocketing",
  "Breaking and Entering",
  "Petty Theft",
  "Car Theft",
  "Bullying",
  "Trespassing",
  "Possession",
  "Setting Off Fireworks",
  "Egging a Police Car",
];
const inmateAge = (inmate) =>
  inmate.juv
    ? Math.max(12, Math.min(17, state.age + inmate.ageOffset))
    : Math.max(18, state.age + inmate.ageOffset);
function newInmate() {
  if (state.prison && state.prison.juv) {
    const gender = "m";
    const juvAge = Math.max(12, Math.min(17, state.age + rint(-3, 3)));
    return {
      name: `${uname(gender)} ${ulast()}`,
      g: gender,
      juv: true,
      ageOffset: juvAge - state.age,
      look: randomLook(gender, juvAge),
      rel: rint(0, 10),
      crazy: rint(5, 98),
      size: rint(10, 80),
      respect: rint(5, 70),
      sexuality: any(SEXUALITIES),
      gang: null,
      crime: any(JUV_CRIMES),
    };
  }
  const age = Math.max(18, state.age + rint(-12, 25));
  const name = uname("m");
  return {
    name: chance(0.35) ? any(INMATE_NICK) : chance(0.5) ? `${any(INMATE_ADJ)} ${name}` : name,
    g: "m",
    ageOffset: age - state.age,
    look: randomLook("m", age),
    rel: rint(2, 12),
    crazy: rint(5, 98),
    size: rint(10, 95),
    respect: rint(5, 90),
    sexuality: any(SEXUALITIES),
    gang: chance(0.6) ? any(GANGS.filter((pair) => age >= 60 || pair[0] !== "Wrinkly Sneaks"))[0] : null,
    crime: capFirst(
      any([
        "voluntary manslaughter",
        "armed robbery",
        "murder",
        "arson",
        "drug trafficking",
        "grand theft auto",
        "burglary",
        "assault",
        "fraud",
        "kidnapping",
        "tax evasion",
        "extortion",
      ]),
    ),
  };
}
const yardCrowd = () => {
  const crowd = [];
  while (crowd.length < 11) {
    const inmate = newInmate();
    if (!crowd.some((other) => other.name === inmate.name)) {
      crowd.push(inmate);
    }
  }
  return crowd;
};
function openPrison() {
  const prison = state.prison;
  if (!prison) {
    return;
  }
  syncProfile();
  sTitle.textContent = prison.juv ? "JUVIE" : "PRISON";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const lover = (state.lovers || []).find((person) => !person.dead);
  const rowHtml = (key, icon, label, desc, dots = DOTS, locked) =>
    `<div class="row${locked ? " dis locked" : ""}" data-p="${key}"><img src="prison/${icon}.png"><div class="t"><b>${label}</b>${desc}</div>${locked ? "" : dots}</div>`;
  const note = (text) => `<span>${text}</span>`;
  sList.innerHTML =
    rowHtml("sentence", "sentence", "Sentence", sBar("Behavior", prison.behavior)) +
    (state.jailCardUsed
      ? ""
      : rowHtml("card", "card", "Get Out Of Jail Free Card", note("Get out of jail whenever you want!"))) +
    '<div class="sec">Activities</div>' +
    rowHtml("appeal", "appeal", "Appeal", note("Appeal your sentence")) +
    rowHtml("bribe", "bribe", "Bribe", note("Bribe the guards")) +
    (prison.juv
      ? ""
      : rowHtml("conjugal", "conjugal", "Conjugal Visit", note("Arrange a conjugal visit"), DOTS, !lover)) +
    rowHtml("cry", "cry", "Cry", note("Let it all out")) +
    rowHtml("escape", "escape", "Escape", note("Attempt to escape")) +
    rowHtml(
      "gangs",
      "gangs",
      "Gangs",
      note(prison.gang ? `Member of the ${prison.gang}` : "Join a gang"),
      CHEV,
    ) +
    rowHtml("infirmary", "infirmary", "Infirmary", note("Seek medical attention")) +
    rowHtml("letter", "letter", "Letter", note("Send someone a letter"), CHEV) +
    rowHtml("mind", "mind", "Mind & Body", note("Pass some time productively"), CHEV) +
    rowHtml("jobs", "jobs", "Prison Jobs", note(prison.job ? prison.job[0] : "Get a prison job"), CHEV) +
    rowHtml("yard", "yard", "Prison Yard", sBar("Respect", prison.respect), CHEV) +
    rowHtml("riot", "riot", "Riot", note("Start a riot")) +
    rowHtml("tm", "tm", "Time Machine", note("Travel back in time")) +
    '<div class="act-surrender" id="prSurrender"><img src="prison/surrender.png" alt=""><span>Surrender...</span></div>';
  sList.querySelectorAll("[data-p]").forEach(
    (row) =>
      (row.onclick = () => {
        if (!row.classList.contains("dis")) {
          prisonAction(row.dataset.p);
        }
      }),
  );
  document.getElementById("prSurrender").onclick = () =>
    tagCard({
      tag: "Surrender",
      iconSrc: "prison/surrender.png",
      title: "Surrender",
      lead: "Are you sure you want to give up on this life?",
      surprise: false,
      choices: [
        [
          "Surrender",
          () => {
            screen.classList.remove("open");
            die("surrender");
          },
        ],
        ["Never mind", () => {}],
      ],
    });
  sList.scrollTop = 0;
  screen.classList.add("open");
}
const prRes = (text, body, quote) => {
  if (quote) {
    say(quote);
  }
  screen.classList.remove("open");
  renderStats();
  notice(text, body);
};
function prisonAction(tab) {
  const prison = state.prison;
  const stats = state.stats;
  const tryOnce = (key) => prison.did[key] !== state.age && ((prison.did[key] = state.age), true);
  if (tab === "sentence") {
    return jCard({
      tag: "Prison",
      brick: true,
      iconSrc: "prison/sentence.png",
      title: "Sentence",
      close: true,
      rows: [
        ["Crime", capFirst(prison.crime)],
        ["Sentence", prison.death ? `Death (${prison.death.how})` : yrs(prison.years)],
        ["Time Served", yrs(prison.served)],
        prison.death
          ? ["Execution Date", `${ordN(prison.death.age)} Birthday`]
          : ["Time Left", yrs(Math.max(1, prison.years - prison.served))],
        ["Prison", prison.name],
        ["Prison Security", prison.sec],
      ],
      bars: [["Behavior", prison.behavior]],
    });
  }
  if (tab === "card") {
    return iosConfirm(
      "Get Out Of Jail Free",
      "Use your Get Out Of Jail Free Card to walk out of prison right now?",
      () => {
        state.jailCardUsed = true;
        release("I used my Get Out Of Jail Free Card and walked out of prison!", "Freedom!");
      },
    );
  }
  if (tab === "appeal") {
    if (prison.did.appeal === state.age) {
      return prRes("Appeal", "You've already appealed your sentence this year.");
    }
    const base = Math.max(1000, (prison.death ? 30 : prison.years) * 400);
    const firms = [...LAW_FIRMS].sort(() => Math.random() - 0.5).slice(0, 3);
    const quotes = [
      [firms[0], ep(Math.round(base * (0.8 + Math.random() * 0.4))), 0.1],
      [firms[1], ep(Math.round(base * (3 + Math.random()))), 0.2],
      [firms[2], ep(Math.round(base * (20 + Math.random() * 10))), 0.38],
    ];
    return jCard({
      tag: "Prison",
      brick: true,
      iconSrc: "prison/appeal.png",
      title: "Appeal",
      close: true,
      lead: "Which local law firm will you hire to appeal your sentence?",
      rows: quotes.map(([text, cost]) => [text, usd(cost)]),
      choices: quotes.map(([label, price, odds]) => [
        label,
        () => {
          if (state.money < price) {
            return notice(
              "Flat broke",
              `You don't have enough money to hire ${label}.<br><br>${state.money ? "You can't afford them." : "You are broke."}`,
              null,
              false,
              brokeRows(price),
            );
          }
          state.money -= price;
          prison.did.appeal = state.age;
          chaChing();
          crimeSnd("Stamp");
          if (chance(odds + (prison.behavior - 50) / 400)) {
            if (prison.death) {
              prison.death = null;
              prison.years = prison.served + rint(15, 30);
              prison.sec = "Maximum";
              return prRes(
                "Sentence commuted",
                `${label} got your death sentence commuted to ${yrs(prison.years - prison.served)} in prison!`,
                "My death sentence was commuted on appeal.",
              );
            }
            addSuit({
              name: `${state.city || COUNTRIES[state.country][1]} Police Department`,
              who: "Police Department",
              reason: "wrongful imprisonment",
              org: true,
              strength: 0.5,
              scale: localPrice(Math.max(50000, prison.served * 60000)),
            });
            release(
              `I hired ${label} to appeal my sentence, and my conviction was overturned!`,
              "Appeal granted",
            );
            return;
          }
          return prRes(
            "Appeal denied",
            `${label} appealed your sentence, but the judge denied it.`,
            `I hired ${label} to appeal my sentence. It was denied.`,
          );
        },
      ]),
    });
  }
  if (tab === "bribe") {
    if (prison.death) {
      return prRes(
        "Bribe",
        "The guards on death row laughed at your bribe.",
        "I tried to bribe a guard on death row. He laughed at me.",
      );
    }
    const cap = Math.max(50000, Math.round(state.money / 100) * 100);
    const floor = Math.max(100, Math.min(Math.round(state.money / 2 / 100) * 100, cap) || 5000);
    ev.innerHTML = `<div class="jcw"><div class="jm-tag brick" style="margin-top:12px">Prison</div>\n        <h4><img src="prison/bribe.png" alt=""><span>Bribe</span></h4>\n        <div class="lead">How much will you offer the guards as a bribe to let you go?</div>\n        <div class="gm-row"><span class="hr-lab" style="margin:0">Bribe</span><b id="brAmt">${usd(floor)}</b></div>\n        <input type="range" class="gm-range" id="brRange" min="100" max="${cap}" step="100" value="${floor}">\n        <button class="jm-apply ev-btn" id="brGo">Offer the bribe</button><button class="jm-apply ev-btn" id="brNo">Actually, never mind</button>\n        <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`;
    const slider = document.getElementById("brRange");
    slider.oninput = () => (document.getElementById("brAmt").textContent = usd(+slider.value));
    const closeCard = () => evWrap.classList.remove("open");
    const payBail = (sum) => {
      closeCard();
      if (state.money < sum) {
        return prRes(
          "Broke",
          "You don't have that kind of money. The guards laughed at you.",
          "I tried to bribe a prison guard with money I didn't have.",
        );
      }
      const tier =
        {
          Minimum: 5000,
          Medium: 40000,
          Maximum: 200000,
        }[prison.sec] *
        (prison.years / 5 + 0.5);
      if (chance(Math.min(0.85, sum / tier) * 0.7)) {
        state.money -= sum;
        chaChing();
        crimeSnd("BribeReleaseJailedCartelMember");
        return release(`I bribed a guard with ${usd(sum)} and walked out of prison!`, "Bribe accepted");
      }
      prison.behavior = clamp(prison.behavior - 15);
      prison.years += chance(0.5) ? 1 : 0;
      prRes(
        "Now they wanna be righteous",
        `You tried to bribe the guards ${usd(sum)}!<br><br>They reported you to the warden!`,
        `I tried to bribe a prison guard with ${usd(sum)}, but I was reported.`,
      );
    };
    document.getElementById("brGo").onclick = () => payBail(+slider.value);
    document.getElementById("brNo").onclick = closeCard;
    ev.querySelector(".ev-surprise").onclick = () =>
      chance(0.5) ? payBail(rint(1, Math.max(1, cap / 100)) * 100) : closeCard();
    return evWrap.classList.add("open");
  }
  if (tab === "conjugal") {
    const lover = (state.lovers || []).find((person) => !person.dead);
    if (tryOnce("conjugal")) {
      stats.Happiness = clamp(stats.Happiness + rint(8, 15));
      return prRes(
        "Conjugal Visit",
        `You had a conjugal visit with ${lover.first}. You feel a lot better.`,
        `I had a conjugal visit with ${lover.first}.`,
      );
    } else {
      return prRes("Conjugal Visit", "You've already had a conjugal visit this year.");
    }
  }
  if (tab === "cry") {
    stats.Happiness = clamp(stats.Happiness + rint(1, 4));
    prison.respect = clamp(prison.respect - rint(0, 4));
    return prRes(
      "Cry",
      any([
        "You cried yourself to sleep in your cell.",
        "You sobbed into your pillow. A few inmates heard you.",
        "You let it all out. You feel a little better.",
      ]),
      "I cried in my prison cell.",
    );
  }
  if (tab === "escape") {
    if (tryOnce("escape")) {
      return escapeGame();
    } else {
      return prRes(
        "Escape",
        "You've already tried to escape this year. The guards are watching you closely.",
      );
    }
  }
  if (tab === "gangs") {
    return openGangs();
  }
  if (tab === "infirmary") {
    const patched = stats.Health < 80;
    if (patched) {
      stats.Health = clamp(stats.Health + rint(5, 15));
    }
    return prRes(
      "Infirmary",
      patched
        ? "The prison doctor patched you up. You feel a little better."
        : "The prison doctor said there is nothing wrong with you and sent you back to your cell.",
      "I went to the prison infirmary.",
    );
  }
  if (tab === "letter") {
    return openLetter();
  } else if (tab === "mind") {
    return openMindBody();
  } else if (tab === "jobs") {
    return openPrisonJobs();
  } else if (tab === "yard") {
    return openYard();
  } else if (tab === "riot") {
    return iosConfirm("Confirm", "Are you sure you want to try to start a riot?", () => {
      if (!tryOnce("riot")) {
        return prRes("Riot", "The prison is still on lockdown from your last riot.");
      }
      riotGame();
    });
  } else if (tab === "tm") {
    screen.classList.remove("open");
    return openTimeMachine();
  } else {
    return undefined;
  }
}

// =================================================================================================
// 5. PRISON MINIGAMES (ESCAPE, YARD FIGHTS, RIOT), PRISON EVENTS AND PAROLE
// =================================================================================================
function makeMaze(size) {
  for (let tries = 0; tries < 400; tries++) {
    const vWalls = Array.from(
      {
        length: size,
      },
      () => Array(size).fill(false),
    );
    const hWalls = Array.from(
      {
        length: size,
      },
      () => Array(size).fill(false),
    );
    const want = Math.round(size * size * (0.3 + Math.random() * 0.12));
    for (let made = 0; made < want; made++) {
      const horiz = chance(0.5);
      const count = rint(1, 3);
      let row = rint(0, size - 1);
      let col = rint(0, size - 1);
      for (let k = 0; k < count; k++) {
        if (horiz) {
          if (col < size - 1 && row < size) {
            vWalls[row][col] = true;
          }
          row++;
        } else {
          if (row < size - 1 && col < size) {
            hWalls[row][col] = true;
          }
          col++;
        }
      }
    }
    const kind = rint(0, 3);
    const edge = chance(0.5) ? 0 : size - 1;
    const ex =
      kind === 0
        ? {
            r: 0,
            c: edge,
            dr: -1,
            dc: 0,
          }
        : kind === 1
          ? {
              r: size - 1,
              c: edge,
              dr: 1,
              dc: 0,
            }
          : kind === 2
            ? {
                r: edge,
                c: 0,
                dr: 0,
                dc: -1,
              }
            : {
                r: edge,
                c: size - 1,
                dr: 0,
                dc: 1,
              };
    const maze = {
      N: size,
      vW: vWalls,
      hW: hWalls,
      ex: ex,
    };
    const start = {
      r: rint(0, size - 1),
      c: rint(0, size - 1),
    };
    const guard = {
      r: rint(0, size - 1),
      c: rint(0, size - 1),
    };
    if (
      Math.abs(start.r - ex.r) + Math.abs(start.c - ex.c) < size - 1 ||
      Math.abs(start.r - guard.r) + Math.abs(start.c - guard.c) < 3
    ) {
      continue;
    }
    const path = solveMaze(maze, start, guard);
    if (path && path >= size + 1 && path <= size * 4) {
      return {
        ...maze,
        p: start,
        g: guard,
      };
    }
  }
  return null;
}
const mzBlocked = (maze, row0, c, dr, dc) => {
  const nr = row0 + dr;
  const nc = c + dc;
  return (
    nr < 0 ||
    nc < 0 ||
    nr >= maze.N ||
    nc >= maze.N ||
    (dc ? maze.vW[row0][Math.min(c, nc)] : maze.hW[Math.min(row0, nr)][c])
  );
};
const guardStep = (maze, cell, target) => {
  if (cell.c !== target.c) {
    const dc = target.c > cell.c ? 1 : -1;
    if (!mzBlocked(maze, cell.r, cell.c, 0, dc)) {
      return {
        r: cell.r,
        c: cell.c + dc,
      };
    }
  }
  if (cell.r !== target.r) {
    const dr = target.r > cell.r ? 1 : -1;
    if (!mzBlocked(maze, cell.r, cell.c, dr, 0)) {
      return {
        r: cell.r + dr,
        c: cell.c,
      };
    }
  }
  return cell;
};
function solveMaze(maze, sr, sc) {
  const keyOf = (left, right) => `${left.r},${left.c},${right.r},${right.c}`;
  const seen = new Set([keyOf(sr, sc)]);
  let queue = [[sr, sc]];
  let steps = 0;
  while (queue.length && steps < 80) {
    steps++;
    const path = [];
    for (const [pos, guardPos] of queue) {
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        if (pos.r === maze.ex.r && pos.c === maze.ex.c && dr === maze.ex.dr && dc === maze.ex.dc) {
          return steps;
        }
        if (mzBlocked(maze, pos.r, pos.c, dr, dc)) {
          continue;
        }
        const next = {
          r: pos.r + dr,
          c: pos.c + dc,
        };
        if (next.r === guardPos.r && next.c === guardPos.c) {
          continue;
        }
        let guardNext = guardStep(maze, guardPos, next);
        if (guardNext.r === next.r && guardNext.c === next.c) {
          continue;
        }
        guardNext = guardStep(maze, guardNext, next);
        if (guardNext.r === next.r && guardNext.c === next.c) {
          continue;
        }
        const nextKey = keyOf(next, guardNext);
        if (!seen.has(nextKey)) {
          seen.add(nextKey);
          path.push([next, guardNext]);
        }
      }
    }
    queue = path;
  }
  return 0;
}
function escapeGame() {
  const prison = state.prison;
  const size = prison.juv
    ? 6
    : {
        Minimum: 6,
        Medium: 7,
        Maximum: 8,
      }[prison.sec] + (prison.death ? 1 : 0); // death row gets a bigger, harder maze
  const maze = makeMaze(size);
  if (!maze) {
    return prRes("Escape", "The guards are on high alert. There is no way out this year.");
  }
  let player = {
    ...maze.p,
  };
  let guard = {
    ...maze.g,
  };
  let won = false;
  let caught = false;
  screen.classList.remove("open");
  const dark = phoneEl.classList.contains("dark");
  ev.innerHTML = `<div class="jcw esc">\n      <div class="jm-tag brick" style="margin-top:12px">Prison</div>\n      <h4><img src="prison/sentence.png" alt=""><span>Escape</span></h4>\n      <div class="lead">The guard moves twice for every move you make! He will only make moves towards you and will try to walk horizontally first.</div>\n      <canvas class="esc-board" width="640" height="640"></canvas>\n      <div class="esc-pad" style="background-image:url(prison/esc/${dark ? "pad-dm" : "pad"}.png)">\n        <img data-d="up" src="prison/esc/btn-up.png" alt="Up"><img data-d="left" src="prison/esc/btn-left.png" alt="Left">\n        <img data-d="right" src="prison/esc/btn-right.png" alt="Right"><img data-d="down" src="prison/esc/btn-down.png" alt="Down"></div>\n      <div class="esc-give">Surrender</div></div>`;
  ev.classList.remove("death18");
  ev.style.overflow = "";
  const ctx = ev.querySelector(".esc-board").getContext("2d");
  const cell = 640 / (size + 1.9);
  const offset = cell * 0.95;
  const images = {
    exit: new Image(),
    guard: new Image(),
  };
  images.exit.src = "prison/esc/Exit.png";
  images.guard.src = "prison/police.png";
  const avatar = document.querySelector(".phone > .profile canvas.avatar");
  const px = (col) => offset + col * cell;
  const py = (row) => offset + row * cell;
  function drawBoard(bad) {
    ctx.clearRect(0, 0, 640, 640);
    const exit = maze.ex;
    const exitX = px(exit.c) + exit.dc * cell;
    const exitY = py(exit.r) + exit.dr * cell;
    ctx.fillStyle = "#b4c8d3";
    ctx.fillRect(
      exitX + (exit.dc ? 0 : 4),
      exitY + (exit.dr ? 0 : 4),
      cell - (exit.dc ? 0 : 8),
      cell - (exit.dr ? 0 : 8),
    );
    for (let col = 0; col < size; col++) {
      for (let row = 0; row < size; row++) {
        ctx.fillStyle = (col + row) % 2 ? "#7f8d9a" : "#b4c8d3";
        ctx.fillRect(px(row), py(col), cell, cell);
      }
    }
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.lineWidth = 2;
    for (let col = 1; col < size; col++) {
      ctx.beginPath();
      ctx.moveTo(px(col), py(0));
      ctx.lineTo(px(col), py(size));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px(0), py(col));
      ctx.lineTo(px(size), py(col));
      ctx.stroke();
    }
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 6;
    ctx.lineCap = "square";
    const line = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    for (let col = 0; col < size; col++) {
      if (exit.dr !== -1 || exit.c !== col) {
        line(px(col), py(0), px(col + 1), py(0));
      }
      if (exit.dr !== 1 || exit.c !== col) {
        line(px(col), py(size), px(col + 1), py(size));
      }
      if (exit.dc !== -1 || exit.r !== col) {
        line(px(0), py(col), px(0), py(col + 1));
      }
      if (exit.dc !== 1 || exit.r !== col) {
        line(px(size), py(col), px(size), py(col + 1));
      }
    }
    ctx.lineWidth = 3;
    if (exit.dr) {
      const edgeY = exit.dr < 0 ? py(0) - cell : py(size) + cell;
      line(px(exit.c) + 4, py(exit.dr < 0 ? 0 : size), px(exit.c) + 4, edgeY);
      line(px(exit.c + 1) - 4, py(exit.dr < 0 ? 0 : size), px(exit.c + 1) - 4, edgeY);
      line(px(exit.c) + 4, edgeY, px(exit.c + 1) - 4, edgeY);
    } else {
      const edgeX = exit.dc < 0 ? px(0) - cell : px(size) + cell;
      line(px(exit.dc < 0 ? 0 : size), py(exit.r) + 4, edgeX, py(exit.r) + 4);
      line(px(exit.dc < 0 ? 0 : size), py(exit.r + 1) - 4, edgeX, py(exit.r + 1) - 4);
      line(edgeX, py(exit.r) + 4, edgeX, py(exit.r + 1) - 4);
    }
    ctx.lineWidth = 6;
    for (let col = 0; col < size; col++) {
      for (let row = 0; row < size; row++) {
        if (row < size - 1 && maze.vW[col][row]) {
          line(px(row + 1), py(col), px(row + 1), py(col + 1));
        }
        if (col < size - 1 && maze.hW[col][row]) {
          line(px(row), py(col + 1), px(row + 1), py(col + 1));
        }
      }
    }
    if (images.exit.complete) {
      ctx.drawImage(images.exit, exitX + cell * 0.18, exitY + cell * 0.18, cell * 0.64, cell * 0.64);
    }
    ctx.fillStyle = bad ? "#d9372b" : "#3fb549";
    ctx.fillRect(px(player.c) + 3, py(player.r) + 3, cell - 6, cell - 6);
    if (avatar) {
      ctx.drawImage(avatar, px(player.c) + cell * 0.1, py(player.r) + cell * 0.1, cell * 0.8, cell * 0.8);
    }
    if (images.guard.complete) {
      ctx.drawImage(
        images.guard,
        px(guard.c) + cell * 0.14,
        py(guard.r) + cell * 0.14,
        cell * 0.72,
        cell * 0.72,
      );
    }
  }
  images.exit.onload = images.guard.onload = () => drawBoard();
  drawBoard();
  const endGame = (win) => {
    caught = true;
    document.removeEventListener("keydown", onKey);
    setTimeout(
      () => {
        evWrap.classList.remove("open");
        if (win) {
          prison.respect = clamp(prison.respect + 30);
          crimeSnd("Footstep1");
          return release(`I escaped from ${prison.name}! I'm free.`, "Escaped!");
        }
        crimeSnd("Cops");
        prison.years += rint(1, 3);
        prison.behavior = clamp(prison.behavior - 25);
        prRes(
          "Caught",
          "The guard caught you trying to escape! Your sentence has been extended.",
          "I tried to escape from prison, but a guard caught me. My sentence was extended.",
        );
      },
      win ? 250 : 650,
    );
  };
  const move = (dir) => {
    if (won || caught) {
      return;
    }
    const [dr, dc] = {
      up: [-1, 0],
      down: [1, 0],
      left: [0, -1],
      right: [0, 1],
    }[dir];
    if (player.r === maze.ex.r && player.c === maze.ex.c && dr === maze.ex.dr && dc === maze.ex.dc) {
      player = {
        r: player.r + dr,
        c: player.c + dc,
      };
      drawBoard();
      return endGame(true);
    }
    if (!mzBlocked(maze, player.r, player.c, dr, dc)) {
      player = {
        r: player.r + dr,
        c: player.c + dc,
      };
      play("choice");
      if (player.r === guard.r && player.c === guard.c) {
        drawBoard(true);
        return endGame(false);
      }
      won = true;
      drawBoard();
      setTimeout(() => {
        guard = guardStep(maze, guard, player);
        drawBoard(guard.r === player.r && guard.c === player.c);
        if (guard.r === player.r && guard.c === player.c) {
          won = false;
          return endGame(false);
        }
        setTimeout(() => {
          guard = guardStep(maze, guard, player);
          const reached = guard.r === player.r && guard.c === player.c;
          drawBoard(reached);
          won = false;
          if (reached) {
            endGame(false);
          }
        }, 170);
      }, 170);
    }
  };
  const onKey = (event) => {
    const dirName = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
    }[event.key];
    if (dirName && evWrap.classList.contains("open")) {
      event.preventDefault();
      move(dirName);
    }
  };
  document.addEventListener("keydown", onKey);
  ev.querySelectorAll(".esc-pad img").forEach((button) => (button.onclick = () => move(button.dataset.d)));
  ev.querySelector(".esc-give").onclick = () => {
    if (!caught) {
      caught = true;
      document.removeEventListener("keydown", onKey);
      evWrap.classList.remove("open");
      prRes(
        "Surrendered",
        "You gave up on your escape and went back to your cell.",
        "I tried to escape from prison, but I gave up.",
      );
    }
  };
  evWrap.classList.add("open");
}
function openGangs() {
  const prison = state.prison;
  sTitle.textContent = "GANGS";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  sList.innerHTML = GANGS.map(
    ([name, icon, note], index) =>
      `<div class="row" data-g="${index}"><img class="gang" src="prison/${icon}.png"><div class="t"><b>${name}</b><span>${prison.gang === name ? "Your gang" : note}</span></div>${DOTS}</div>`,
  ).join("");
  sList.querySelectorAll("[data-g]").forEach(
    (row) =>
      (row.onclick = () => {
        const [gang, icon, , notoriety, joinText, canJoin] = GANGS[+row.dataset.g];
        if (prison.gang === gang) {
          return jCard({
            tag: "Prison",
            brick: true,
            iconSrc: `prison/${icon}.png`,
            title: gang,
            close: true,
            lead: `You are a member of the ${gang}.`,
            choices: [
              [
                `Leave the ${gang}`,
                () => {
                  prison.gang = null;
                  prison.respect = clamp(prison.respect - 10);
                  prRes("Left", `You left the ${gang}.`, `I left the ${gang} prison gang.`);
                },
              ],
            ],
          });
        }
        jCard({
          tag: "Prison",
          brick: true,
          iconSrc: `prison/${icon}.png`,
          title: gang,
          close: true,
          lead: `Attempt to join the ${gang} today!<br><br>${joinText}`,
          bars: [["Notoriety", notoriety, barCol(100 - notoriety)]],
          choices: [
            [
              `Join the ${gang}`,
              () => {
                if (prison.respect + rint(-4, 4) < notoriety || (canJoin && !canJoin())) {
                  return prRes(
                    "Rejected",
                    `The ${gang} rejected you. You aren't ${notoriety >= 60 ? "respected" : "impressive"} enough to join.`,
                    `I tried to join the ${gang} prison gang, but they rejected me.`,
                  );
                }
                prison.gang = gang;
                prison.respect = clamp(prison.respect + 8);
                crimeSnd("GangWar");
                prRes("Welcome", `You are now a member of the ${gang}!`, `I joined the ${gang} prison gang.`);
              },
            ],
          ],
        });
      }),
  );
  sList.scrollTop = 0;
}
function openPrisonJobs() {
  const prison = state.prison;
  sTitle.textContent = "PRISON JOBS";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  sList.innerHTML = PRISON_JOBS.map(
    ([jobName, icon, note], index) =>
      `<div class="row" data-j="${index}"><img src="prison/${icon}.png"><div class="t"><b>${jobName}</b><span class="pj-pay">${prison.job && prison.job[0] === jobName ? "Your job · " : ""}${cur()}${note}/day</span></div>${DOTS}</div>`,
  ).join("");
  sList.querySelectorAll("[data-j]").forEach(
    (row) =>
      (row.onclick = () => {
        const job = PRISON_JOBS[+row.dataset.j];
        if (prison.job && prison.job[0] === job[0]) {
          return jCard({
            tag: "Prison",
            brick: true,
            iconSrc: `prison/${job[1]}.png`,
            title: job[0],
            close: true,
            rows: [["Salary", `${cur()}${job[2]}/day`]],
            choices: [
              [
                "Quit",
                () => {
                  prison.job = null;
                  prRes(
                    "Quit",
                    `You quit your prison job as ${/^[aeiou]/i.test(job[0]) ? "an" : "a"} ${job[0].toLowerCase()}.`,
                    "I quit my prison job.",
                  );
                },
              ],
            ],
          });
        }
        jCard({
          tag: "Prison",
          brick: true,
          iconSrc: `prison/${job[1]}.png`,
          title: job[0],
          close: true,
          lead: `Apply for a job as ${/^[aeiou]/i.test(job[0]) ? "an" : "a"} ${job[0].toLowerCase()}?`,
          rows: [["Salary", `${cur()}${job[2]}/day`]],
          choices: [
            [
              "Apply",
              () => {
                if (job[0] === "Tutor" && state.stats.Smarts < 60) {
                  return prRes("Rejected", "You aren't smart enough to tutor other inmates.");
                }
                if (chance(0.35 + prison.behavior / 160)) {
                  prison.job = job;
                  prison.behavior = clamp(prison.behavior + 5);
                  prRes(
                    "Hired",
                    `You got the job! You are now a prison ${job[0].toLowerCase()}.`,
                    `I got a prison job as ${/^[aeiou]/i.test(job[0]) ? "an" : "a"} ${job[0].toLowerCase()}.`,
                  );
                  return;
                }
                return prRes(
                  "Rejected",
                  `The warden rejected your application for the ${job[0].toLowerCase()} job.`,
                  `I applied to be a prison ${job[0].toLowerCase()}, but I was rejected.`,
                );
              },
            ],
          ],
        });
      }),
  );
  sList.scrollTop = 0;
}
function openMindBody() {
  sTitle.textContent = "MIND & BODY";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  sList.innerHTML = [
    ["library", "m-book", "Library", "Read a book"],
    ["gym", "m-weights", "Workout", "Lift weights in the yard"],
    ["meditate", "mind", "Meditate", "Find inner peace"],
    ["pray", "m-pray", "Pray", "Talk to a higher power"],
  ]
    .map(
      ([key, icon, label, desc]) =>
        `<div class="row" data-m="${key}"><img src="prison/${icon}.png"><div class="t"><b>${label}</b><span>${desc}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.querySelectorAll("[data-m]").forEach(
    (row) =>
      (row.onclick = () => {
        const stats = state.stats;
        const prison = state.prison;
        const slot = row.dataset.m;
        if (prison.did["m" + slot] === state.age) {
          return prRes(row.querySelector("b").textContent, "You've already done that this year.");
        } else {
          prison.did["m" + slot] = state.age;
          if (slot === "library") {
            stats.Smarts = clamp(stats.Smarts + rint(2, 6));
            return prRes(
              "Library",
              `You read ${any(["a mystery novel", "a law textbook", "a book about birds", "an encyclopedia", "a self-help book"])} in the prison library.`,
              "I read a book in the prison library.",
            );
          } else if (slot === "gym") {
            stats.Health = clamp(stats.Health + rint(2, 6));
            stats.Looks = clamp(stats.Looks + rint(0, 3));
            prison.respect = clamp(prison.respect + rint(1, 5));
            return prRes(
              "Workout",
              "You pumped iron in the prison yard. The other inmates noticed.",
              "I worked out in the prison yard.",
            );
          } else if (slot === "meditate") {
            stats.Happiness = clamp(stats.Happiness + rint(3, 8));
            return prRes(
              "Meditate",
              "You meditated in your cell and found a little peace.",
              "I meditated in my prison cell.",
            );
          } else {
            stats.Happiness = clamp(stats.Happiness + rint(1, 5));
            prRes(
              "Pray",
              "You prayed in your cell. You feel a little more at peace.",
              "I prayed in my prison cell.",
            );
            return;
          }
        }
      }),
  );
  sList.scrollTop = 0;
}
function openLetter() {
  sTitle.textContent = "LETTER";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  const letters = victims();
  sList.innerHTML = letters.length
    ? letters
        .map(
          (person, index) =>
            `<div class="row" data-l="${index}"><img src="prison/letter.png"><div class="t"><b>${person.name}</b><span>${person.title}</span></div>${DOTS}</div>`,
        )
        .join("")
    : '<div class="row"><div class="t"><b>Nobody to write to</b><span>You have no one left on the outside.</span></div></div>';
  sList.querySelectorAll("[data-l]").forEach(
    (row) =>
      (row.onclick = () => {
        const victim = letters[+row.dataset.l];
        state.stats.Happiness = clamp(state.stats.Happiness + rint(1, 3));
        prRes(
          "Letter",
          `You sent a letter from prison to ${victim.rel}, ${victim.name.split(" ")[0]}.`,
          `I sent a letter to ${victim.rel.replace("your ", "my ")}, ${victim.name.split(" ")[0]}.`,
        );
      }),
  );
  sList.scrollTop = 0;
}
function openYard() {
  const prison = state.prison;
  prison.inmates ||= yardCrowd();
  sTitle.textContent = "PRISON YARD";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  const ageOf = inmateAge;
  sList.innerHTML = prison.inmates
    .map(
      (inmate, index) =>
        `<div class="row" data-y="${index}"><div class="inmate" data-f="${index}"><img src="prison/bars.png" alt=""></div><div class="t"><b>${inmate.name}</b>${sBar("Relationship", inmate.rel)}</div>${DOTS}</div>`,
    )
    .join("");
  sList.querySelectorAll(".inmate").forEach((row) => {
    const picked = prison.inmates[+row.dataset.f];
    row.prepend(npcFace(picked.look, picked.g, ageOf(picked), moodOf(picked.rel)));
  });
  sList
    .querySelectorAll("[data-y]")
    .forEach((button) => (button.onclick = () => inmateCard(prison.inmates[+button.dataset.y])));
  sList.scrollTop = 0;
}
function inmateCard(inmate) {
  const prison = state.prison;
  const stats = state.stats;
  const age = inmateAge(inmate);
  const objPronoun = inmate.g === "f" ? "her" : "him";
  const pronoun = inmate.g === "f" ? "She" : "He";
  const rows = inmate.juv
    ? [
        ["Name", inmate.name],
        ["Age", age],
        ["Crime", inmate.crime],
      ]
    : [
        ["Name", inmate.name],
        ["Age", age],
        ["Sexuality", inmate.sexuality],
      ];
  if (!inmate.juv) {
    if (inmate.gang) {
      rows.push(["Gang", inmate.gang]);
    }
    rows.push(["Crime", inmate.crime]);
  }
  const outcome = (title, text, extra) => {
    prRes(title, text, extra);
  };
  jCard({
    tag: "Prisoner",
    brick: true,
    person: {
      name: inmate.name,
      look: inmate.look,
      g: inmate.g,
      age: age,
      mood: moodOf(inmate.rel),
    },
    iconSrc: "prison/profile.png",
    title: "Profile",
    close: true,
    rows: rows,
    bars: inmate.juv
      ? [
          ["Relationship", inmate.rel],
          ["Craziness", inmate.crazy, barCol(100 - inmate.crazy)],
          ["Respect", inmate.respect],
        ]
      : [
          ["Relationship", inmate.rel],
          ["Craziness", inmate.crazy, barCol(100 - inmate.crazy)],
          ["Size", inmate.size],
          ["Respect", inmate.respect],
        ],
    choices: [
      [
        `Mess with ${objPronoun}`,
        () => {
          if (chance(inmate.crazy / 140)) {
            stats.Health = clamp(stats.Health - rint(5, 20));
            hurt();
            inmate.rel = Math.max(0, inmate.rel - 10);
            return outcome(
              "Bad idea",
              `You messed with ${inmate.name}, who snapped and beat you up!`,
              `I messed with ${inmate.name} in the prison yard. ${pronoun} beat me up.`,
            );
          }
          prison.respect = clamp(prison.respect + rint(1, 5));
          inmate.rel = Math.max(0, inmate.rel - 5);
          outcome(
            "Gotcha",
            `You ${any(["stole the pudding off the tray of", "tripped", "spat in the soup of", "hid the slippers of"])} ${inmate.name}. The other inmates laughed.`,
            `I messed with ${inmate.name} in the prison yard.`,
          );
        },
      ],
      [
        `Compliment ${objPronoun}`,
        () => {
          inmate.rel = Math.min(100, inmate.rel + rint(4, 12));
          const their = inmate.g === "f" ? "her" : "his";
          const they = inmate.g === "f" ? "she" : "he";
          outcome(
            "Compliment",
            `You told ${inmate.name} that ${any([`${their} tattoos are sick`, `${they} has a nice smile`, `${they} looks strong`, `${they} is a great cellmate`])}.`,
            `I complimented ${inmate.name}.`,
          );
        },
      ],
      [
        `Attack ${objPronoun}`,
        () =>
          setTimeout(
            () =>
              iosConfirm("Confirm", `Are you sure you want to attack ${inmate.name}?`, () =>
                yardAttack(inmate),
              ),
            60,
          ),
      ],
      [
        `Insult ${objPronoun}`,
        () => {
          inmate.rel = Math.max(0, inmate.rel - rint(5, 15));
          prison.respect = clamp(prison.respect + rint(0, 3));
          outcome(
            "Insult",
            `You called ${inmate.name} ${any(["a sad excuse for a criminal", "a snitch", "a waste of space", "a pathetic loser", "ugly"])}.`,
            `I insulted ${inmate.name}.`,
          );
        },
      ],
    ],
  });
}
const GANG_HITS = [
  "They snapped your adam's apple.",
  "They whacked your ankle.",
  "They cracked your ribs.",
  "They broke your nose.",
  "They stomped on your hand.",
  "They knocked out two of your teeth.",
  "They slammed your head into the wall.",
  "They kicked you in the kidneys.",
  "They dislocated your shoulder.",
];
function yardAttack(inmate) {
  const prison = state.prison;
  const stats = state.stats;
  const pronoun = inmate.g === "f" ? "her" : "him";
  const capPronoun = inmate.g === "f" ? "Her" : "His";
  const subject = inmate.g === "f" ? "she" : "he";
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag brick" style="margin-top:12px">Prison</div><h4><img src="kid/fist.png" alt=""><span>Attack</span></h4>\n      <div class="lead">How will you attack ${inmate.name}?</div>\n      <label class="hr-lab">Pick your move:</label><div class="hr-sel"><select id="yaMove">${CLUB_FIGHT_MOVES.map((item) => `<option>${item}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="yaTarget">${ATTACK_TARGETS.map((item) => `<option value="${item}">${capPronoun} ${item}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="yaGo">Attack ${pronoun}</button></div>`;
  evWrap.classList.add("open");
  document.getElementById("yaGo").onclick = () => {
    const move = document.getElementById("yaMove").value.toLowerCase();
    const target = document.getElementById("yaTarget").value;
    evWrap.classList.remove("open");
    screen.classList.remove("open");
    crimeSnd("GangWar");
    prison.fights = (prison.fights || 0) + 1;
    prison.behavior = clamp(prison.behavior - 8);
    if (inmate.gang && chance(0.35)) {
      const hitLines = [...GANG_HITS].sort(() => Math.random() - 0.5).slice(0, rint(2, 3));
      stats.Health = clamp(stats.Health - rint(30, 60));
      prison.respect = clamp(prison.respect - rint(3, 8));
      renderStats();
      [0, 380, 760].forEach((delay) => setTimeout(hurt, delay));
      say(`I attacked ${inmate.name} and got beaten by the ${inmate.gang} gang.`);
      return setTimeout(
        () =>
          notice(
            "Takes a whole gang, huh?",
            `You have been beaten by the ${inmate.gang} gang for messing with one of their members!<br><br>${hitLines.join("<br>")}`,
            () => {
              if (stats.Health <= 0 || chance(0.4)) {
                die(`a beating from the ${inmate.gang} gang`);
              }
            },
            true,
          ),
        900,
      );
    }
    if (chance(0.3)) {
      say(`I tried to ${move} ${inmate.name} but missed.`);
      return notice("You missed", `You tried to ${move} ${inmate.name} but missed!`, null, true);
    }
    if (
      chance(Math.max(0.1, Math.min(0.9, 0.5 + (stats.Health - inmate.size) / 200 + (prison.gang ? 0.1 : 0))))
    ) {
      const damage = rint(30, 100);
      prison.respect = clamp(prison.respect + rint(6, 14) + Math.round(inmate.respect / 15));
      inmate.rel = 0;
      say(`I attacked ${inmate.name} in the prison yard and won.`);
      return notice(
        "Take that",
        `You delivered a${/^[aeiou]/.test(move) ? "n" : ""} ${move} to ${inmate.name}'s ${target}!`,
        null,
        true,
        `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
      );
    }
    stats.Health = clamp(stats.Health - rint(10, 30));
    hurt();
    prison.respect = clamp(prison.respect - rint(3, 8));
    renderStats();
    say(`I attacked ${inmate.name} in the prison yard and lost.`);
    notice("Defeat", `You attacked ${inmate.name}, but ${subject} beat you to a pulp!`, null, true);
  };
}
function riotGame() {
  const prison = state.prison;
  screen.classList.remove("open");
  ev.classList.remove("death18");
  ev.innerHTML =
    '<div class="jcw riot"><div class="jm-tag brick" style="margin-top:12px">Prison</div><h4><img src="prison/riot.png" alt=""><span>Prison Riot</span></h4>\n      <div class="lead">Recruit as many prisoners as you can to join the riot! Don\'t run into the walls, the guards, or your chain of prisoners.<br><br>Move your mouse (or swipe) to change directions!</div>\n      <div class="riot-count">Prisoners recruited: <span id="rtN">0</span>/10</div><canvas class="riot-board" width="600" height="600"></canvas></div>';
  evWrap.classList.add("open");
  const board = ev.querySelector(".riot-board");
  const ctx = board.getContext("2d");
  const size = 600;
  const cell = 40;
  const img = new Image();
  img.src = "prison/snake-bg.png";
  const avatar = document.querySelector(".phone > .profile canvas.avatar");
  const guardImg = new Image();
  guardImg.src = `prison/officer-${PG()}.png`;
  const newNpc = () => {
    const npc = newInmate();
    return npcFace(npc.look, npc.g, inmateAge(npc), "angry");
  };
  const toPixel = (col, row) => ({
    x: 20 + (col + 0.5) * cell,
    y: 20 + (row + 0.5) * cell,
  });
  let guards = [
    {
      c: 7,
      r: 9,
    },
  ];
  let crowd = [
    {
      c: 7,
      r: 9,
    },
  ];
  let player = {
    c: 0,
    r: -1,
  };
  let nextMove = null;
  let moving = false;
  let over = false;
  let frame = 0;
  let startTime = 0;
  const trail = [];
  const nextGuards = [];
  const guardAt = (col, row) =>
    guards.some((who) => who.c === col && who.r === row) ||
    nextGuards.some((who) => who.c === col && who.r === row) ||
    (touched && touched.c === col && touched.r === row);
  const randomCell = () => {
    let spot;
    do {
      spot = {
        c: rint(1, 12),
        r: rint(1, 12),
      };
    } while (guardAt(spot.c, spot.r) || Math.abs(spot.c - guards[0].c) + Math.abs(spot.r - guards[0].r) < 4);
    return spot;
  };
  let touched = null;
  touched = {
    ...randomCell(),
    f: newNpc(),
  };
  nextGuards.push(randomCell());
  const onDown = (event) => {
    moving = true;
    const rect = board.getBoundingClientRect();
    const boardX = ((event.clientX - rect.left) / rect.width) * size;
    const boardY = ((event.clientY - rect.top) / rect.height) * size;
    const headPos = toPixel(guards[0].c, guards[0].r);
    const dx = boardX - headPos.x;
    const dy = boardY - headPos.y;
    if (Math.abs(dx) < 16 && Math.abs(dy) < 16) {
      return;
    }
    const step =
      Math.abs(dx) > Math.abs(dy)
        ? {
            c: Math.sign(dx),
            r: 0,
          }
        : {
            c: 0,
            r: Math.sign(dy),
          };
    if (step.c !== -player.c || step.r !== -player.r) {
      nextMove = step;
    }
  };
  board.addEventListener("pointermove", onDown);
  board.addEventListener("pointerdown", onDown);
  board._riot = {
    get food() {
      return touched;
    },
    get got() {
      return frame;
    },
    get head() {
      return guards[0];
    },
    get snake() {
      return guards;
    },
    get over() {
      return over;
    },
    guards: nextGuards,
    cell: toPixel,
  };
  const drawAt = (picture, cx, cy, tile = cell * 0.92) =>
    ctx.drawImage(picture, cx - tile / 2, cy - tile / 2, tile, tile);
  const drawAll = (progress) => {
    if (img.complete) {
      ctx.drawImage(img, 0, 0, size, size);
    } else {
      ctx.fillStyle = "#8c8c8c";
      ctx.fillRect(0, 0, size, size);
    }
    for (const lastCell of nextGuards) {
      const lastPos = toPixel(lastCell.c, lastCell.r);
      drawAt(guardImg, lastPos.x, lastPos.y);
    }
    const hitPos = toPixel(touched.c, touched.r);
    drawAt(touched.f, hitPos.x, hitPos.y);
    for (let k = guards.length - 1; k >= 0; k--) {
      const crowdPos = toPixel(crowd[k].c, crowd[k].r);
      const guardPos2 = toPixel(guards[k].c, guards[k].r);
      const ix = crowdPos.x + (guardPos2.x - crowdPos.x) * progress;
      const iy = crowdPos.y + (guardPos2.y - crowdPos.y) * progress;
      if (k === 0) {
        ctx.fillStyle = "#21c43a";
        ctx.fillRect(ix - 20, iy - 20, cell, cell);
        if (avatar) {
          drawAt(avatar, ix, iy);
        }
      } else {
        drawAt(trail[k - 1], ix, iy);
      }
    }
  };
  const fail = (message) => {
    over = true;
    drawAll(1);
    hurt();
    prison.behavior = clamp(prison.behavior - 10);
    say("I tried to start a prison riot, but it failed.");
    setTimeout(() => {
      evWrap.classList.remove("open");
      notice("Riot unsuccessful", message, null, true);
    }, 900);
  };
  const tick = () => {
    if (nextMove) {
      player = nextMove;
      nextMove = null;
    }
    const headNext = {
      c: guards[0].c + player.c,
      r: guards[0].r + player.r,
    };
    crowd = guards.map((piece) => ({
      ...piece,
    }));
    if (headNext.c < 0 || headNext.r < 0 || headNext.c >= 14 || headNext.r >= 14) {
      return fail("You ran into a wall. The guards broke up your riot before it started.");
    }
    if (nextGuards.some((g) => g.c === headNext.c && g.r === headNext.r)) {
      return fail("You ran right into a guard. The guards broke up your riot before it started.");
    }
    if (guards.some((g, index) => index < guards.length - 1 && g.c === headNext.c && g.r === headNext.r)) {
      return fail("You crashed into your own crew. The guards broke up your riot.");
    }
    guards.unshift(headNext);
    if (headNext.c === touched.c && headNext.r === touched.r) {
      trail.push(touched.f);
      crowd.push({
        ...guards[guards.length - 1],
      });
      frame++;
      document.getElementById("rtN").textContent = frame;
      if (frame >= 10) {
        drawAll(1);
        return (() => {
          over = true;
          crimeSnd("Riot");
          const dx = 300;
          const dy = 300;
          const before = guards.map((g2, idx) => toPixel(g2.c, g2.r));
          const start = performance.now();
          const timer = setInterval(() => {
            const elapsed = performance.now() - start;
            if (img.complete) {
              ctx.drawImage(img, 0, 0, size, size);
            }
            for (const pos of nextGuards) {
              const at = toPixel(pos.c, pos.r);
              drawAt(guardImg, at.x, at.y);
            }
            before.forEach((pt, index2) => {
              pt.x += (dx - pt.x) * 0.08 + (elapsed > 700 ? rint(-6, 6) : 0);
              pt.y += (dy - pt.y) * 0.08 + (elapsed > 700 ? rint(-6, 6) : 0);
              if (index2 === 0) {
                ctx.fillStyle = "#21c43a";
                ctx.fillRect(pt.x - 20, pt.y - 20, cell, cell);
                if (avatar) {
                  drawAt(avatar, pt.x, pt.y);
                }
              } else {
                drawAt(trail[index2 - 1], pt.x, pt.y);
              }
            });
            if (elapsed > 2600) {
              clearInterval(timer);
              closeRiot();
            }
          }, 16);
          const closeRiot = () => {
            evWrap.classList.remove("open");
            prison.respect = clamp(prison.respect + rint(10, 20));
            prison.behavior = clamp(prison.behavior - 20);
            if (chance(0.5)) {
              prison.years += 1;
            }
            say("I started a prison riot!");
            notice(
              "Riot!",
              "You started a riot in the prison! The other inmates respect you more now.",
              null,
              true,
            );
          };
        })();
      }
      crimeSnd("Riot");
      touched = {
        ...randomCell(),
        f: newNpc(),
      };
      if (frame % 3 == 0) {
        nextGuards.push(randomCell());
      }
    } else {
      guards.pop();
    }
    crowd = crowd.slice(0, guards.length);
    crowd[0] = crowd[0] || guards[0];
    startTime = performance.now();
  };
  const timerId = setInterval(() => {
    if (over) {
      return clearInterval(timerId);
    }
    if (!evWrap.classList.contains("open")) {
      over = true;
      return clearInterval(timerId);
    }
    if (!moving) {
      return drawAll(0);
    }
    if (!((performance.now() - startTime) / 230 >= 1) || !(tick(), over)) {
      drawAll(Math.min(1, (performance.now() - startTime) / 230));
    }
  }, 16);
}
function prisonEvent(event, prison) {
  const tag = prison.juv ? "Juvie" : "Prison";
  const place = prison.juv ? "juvie" : "prison";
  const stats = state.stats;
  const applyEffect = (effect) => {
    if (effect.h) {
      stats.Happiness = clamp(stats.Happiness + effect.h);
    }
    if (effect.he) {
      stats.Health = clamp(stats.Health + effect.he);
      if (effect.he < -5) {
        hurt();
      }
    }
    if (effect.r) {
      prison.respect = clamp(prison.respect + effect.r);
    }
    if (effect.b) {
      prison.behavior = clamp(prison.behavior + effect.b);
    }
    if (effect.y) {
      prison.years += effect.y;
    }
    renderStats();
  };
  const show = (title, text, spoken) => {
    say(spoken);
    notice(title, text, null, true);
  };
  if (event.special === "transfer") {
    prison.name = `${any(PRISON_WORDS)} ${prison.sec === "Maximum" ? "Max" : prison.sec} Security Prison`;
    prison.inmates = null;
    return show(
      "Transfer",
      `You have been transferred to ${prison.name} to finish your sentence.`,
      `I was transferred to ${prison.name}.`,
    );
  } else if (event.special === "deal") {
    return jCard({
      tag: tag,
      brick: true,
      iconSrc: "emoji/2696-fe0f.png",
      title: "Release Deal",
      lead: "The warden says he will release you if you give him information about another inmate.<br><br>What will you do?",
      surprise: true,
      choices: [
        [
          "Tell him everything",
          () => {
            prison.respect = clamp(prison.respect - 25);
            if (chance(0.45)) {
              return release(
                "I gave the warden information about another inmate in exchange for my release.",
                "Released",
              );
            }
            show(
              "Played",
              "You told the warden everything, but he decided to keep you locked up anyway. Word got around that you talked.",
              "I snitched to the warden, but he did not release me.",
            );
          },
        ],
        [
          "I ain't no snitch",
          () => {
            prison.respect = clamp(prison.respect + 8);
            show(
              "Loyal",
              "You refused to say a word. The other inmates respect that.",
              "I refused to snitch to the warden.",
            );
          },
        ],
      ],
    });
  } else {
    jCard({
      tag: tag,
      brick: true,
      iconSrc: /\//.test(event.ico) ? event.ico : `emoji/${event.ico}.png`,
      title: event.t,
      lead: `${event.d}<br><br>What will you do?`,
      surprise: true,
      choices: event.c.map(([label, choice, after, line, odds]) => [
        label,
        () => {
          if (odds && chance(odds[0])) {
            applyEffect(odds[1]);
            return show(event.t, odds[2], odds[3].replace(/\bprison\b/g, place));
          }
          applyEffect(choice);
          show(event.t, after, line.replace(/\bprison\b/g, place));
        },
      ]),
    });
    return;
  }
}
function paroleBoard(prisoner) {
  const questions = window.PAROLE_QUESTIONS || [];
  if (!questions.length) {
    return;
  }
  const [question, pool] = any(questions);
  const options = pool
    .slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);
  jCard({
    tag: prisoner.juv ? "Juvie" : "Prison",
    brick: true,
    iconSrc: "emoji/2696-fe0f.png",
    title: "Parole Board",
    lead: `You are standing in front of the parole board.<br><br>"${question}"`,
    surprise: true,
    choices: options.map(([label, delta]) => [
      label,
      () => {
        const odds = Math.max(
          0.03,
          Math.min(0.92, prisoner.behavior / 160 + delta * 0.12 + (prisoner.respect > 70 ? -0.05 : 0)),
        );
        if (chance(odds)) {
          return release(`I was granted parole after serving ${yrs(prisoner.served)}.`, "Parole");
        }
        say(`I was denied parole after serving ${yrs(prisoner.served)}.`);
        notice(
          "Parole Denied",
          `The parole board did not like your answer: "${label}"<br><br>Your parole was denied and your sentence will continue.`,
          null,
          true,
        );
      },
    ]),
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  const prison = state.prison;
  if (!prison || state.dead) {
    return;
  }
  prison.served++;
  if (prison.job) {
    state.money += prison.job[2] * 365;
    renderStats();
  }
  prison.behavior = clamp(prison.behavior + rint(-4, 6) + (prison.job ? 3 : 0));
  if (prison.inmates) {
    prison.inmates.forEach((newcomer, slot) => {
      if (chance(0.15)) {
        const fresh2 = newInmate();
        if (!prison.inmates.some((person) => person.name === fresh2.name)) {
          prison.inmates[slot] = fresh2;
        }
      }
    });
  }
  if (prison.death) {
    if (state.age >= prison.death.age) {
      const how = prison.death.how.toLowerCase();
      if (/^(Hanging|Firing Squad)$/.test(prison.death.how)) {
        return setTimeout(() => whenClear(() => executionScene(prison)), 400);
      } else {
        say(`I was executed by ${how} at ${prison.name}.`);
        return setTimeout(
          () =>
            whenClear(() =>
              jCard({
                brick: true,
                tag: "Prison",
                iconSrc: "prison/sentence.png",
                title: "Execution",
                lead: `Today is your execution date.<br><br>You have been executed by ${how} at ${prison.name}.`,
                ok: () => {
                  state.prison = null;
                  die(`execution by ${how}`);
                },
              }),
            ),
          400,
        );
      }
    }
    if (isOldEra() && !prison.death.commuteTried && chance(0.08)) {
      prison.death.commuteTried = true;
      prison.death = null;
      prison.years = Math.max(prison.served + 15, 20);
      say("The governor commuted my death sentence to life at hard labor.");
      setTimeout(
        () =>
          whenClear(() =>
            notice(
              "Commuted",
              "The governor has commuted your death sentence. You will spend the rest of your days at hard labor instead.",
              null,
              true,
            ),
          ),
        400,
      );
      return;
    }
    if (!prison.death.postponed && state.age >= prison.death.age - 1 && chance(0.25)) {
      const years = rint(1, 4);
      prison.death.age += years;
      prison.death.postponed = true;
      say(`My execution was postponed by ${yrs(years)}.`);
      setTimeout(
        () =>
          whenClear(() =>
            notice(
              "Postponement",
              `Your scheduled execution has been postponed by ${yrs(years)}.`,
              null,
              true,
            ),
          ),
        400,
      );
    }
    return;
  }
  if (prison.served >= prison.years) {
    return setTimeout(
      () => release(`I was released from ${prison.name} after serving ${yrs(prison.served)}.`),
      400,
    );
  }
  if (prison.served >= Math.ceil(prison.years / 2) && prison.paroleAt !== state.age && chance(0.4)) {
    prison.paroleAt = state.age;
    return setTimeout(() => whenClear(() => paroleBoard(prison)), 450);
  }
  if (prisonGift(prison)) {
    return;
  }
  const seen = (prison.evSeen ||= {});
  const events = (window.PRISON_EVENTS || []).filter((event) => !prison.juv || event.juv);
  const pool2 = [
    ["yard", 1],
    ...events.map((item) => [item.k, 0]),
    ...(prison.juv
      ? [
          ["call", 0],
          ["bully", 0],
        ]
      : []),
  ].filter(([key, fresh]) => fresh || !seen[key]);
  if (!chance(0.45) || !pool2.length) {
    return;
  }
  const [pick] = any(pool2);
  seen[pick] = state.age;
  const found = events.find((item) => item.k === pick);
  if (found) {
    return setTimeout(() => whenClear(() => prisonEvent(found, prison)), 450);
  } else if (pick !== "yard") {
    return setTimeout(() => whenClear(() => prisonMoment(pick, prison)), 450);
  } else {
    setTimeout(
      () =>
        whenClear(() => {
          prison.inmates ||= yardCrowd();
          const inmate = any(prison.inmates);
          jCard({
            tag: "Prison",
            brick: true,
            person: {
              name: inmate.name,
              look: inmate.look,
              g: inmate.g,
              age: inmateAge(inmate),
              mood: "angry",
            },
            iconSrc: "prison/riot.png",
            title: "Yard Fight",
            lead: `${inmate.name} is picking a fight with you in the prison yard!<br><br>What will you do?`,
            surprise: true,
            choices: [
              [
                "Fight back",
                () => {
                  if (chance(0.5 + (state.stats.Health - inmate.size) / 200)) {
                    prison.respect = clamp(prison.respect + rint(6, 12));
                    say(`${inmate.name} picked a fight with me. I won.`);
                    return notice("Victory", `You beat ${inmate.name} in the fight!`);
                  }
                  state.stats.Health = clamp(state.stats.Health - rint(10, 25));
                  hurt();
                  renderStats();
                  say(`${inmate.name} picked a fight with me and beat me up.`);
                  notice("Defeat", `${inmate.name} beat you up.`);
                },
              ],
              [
                "Walk away",
                () => {
                  prison.respect = clamp(prison.respect - rint(3, 8));
                  say(`I walked away from a fight with ${inmate.name}.`);
                  notice("Walked away", "You walked away. Some inmates think you are soft.");
                },
              ],
              [
                "Tell a guard",
                () => {
                  prison.behavior = clamp(prison.behavior + 6);
                  prison.respect = clamp(prison.respect - 12);
                  say(`I snitched on ${inmate.name} to a guard.`);
                  notice(
                    "Snitch",
                    `You told a guard about ${inmate.name}. The other inmates are calling you a snitch.`,
                  );
                },
              ],
            ],
          });
        }),
      450,
    );
    return;
  }
});
const PRISON_GIFTS = [
  "a care package",
  "a stack of books",
  "some homemade cookies",
  "a warm blanket",
  "a photo album",
  "a bag of snacks",
  "some new socks",
  "a crossword puzzle book",
  "a soft pillow",
  "a deck of cards",
  "a family photo",
  "a sketchbook and some pencils",
  "a handwritten letter and some stamps",
  "a box of candy",
];
function prisonGift(prison) {
  const living = [
    ...state.parents
      .filter((candidate) => !candidate.dead)
      .map((person) => ({
        p: person,
        first: person.first,
        last: SURNAME,
        g: person.gender,
        look: person.look,
        age: person.ageAtBirth + state.age,
        rel: person.role.toLowerCase(),
      })),
    ...state.family
      .filter((kin) => !kin.dead && /sibling/.test(kin.kind || "") && relAge(kin) >= 8)
      .map((kin) => ({
        p: kin,
        first: kin.first,
        last: kin.last,
        g: kin.g,
        look: kin.look,
        age: relAge(kin),
        rel: relLabel(kin).toLowerCase(),
      })),
  ].filter((kin) => (kin.p.rel ?? 50) >= 25);
  if (!living.length || prison.giftAt === state.age || !chance(0.25)) {
    return false;
  }
  prison.giftAt = state.age;
  const parent = any(living);
  const gift = any(PRISON_GIFTS);
  const sender = `my ${parent.rel}, ${parent.first}`;
  const from = `your ${parent.rel}, ${parent.first}`;
  const pronounCap = parent.g === "f" ? "She" : "He";
  const pronoun = parent.g === "f" ? "her" : "him";
  const addRel = (amount) => {
    parent.p.rel = clamp((parent.p.rel ?? 50) + amount);
  };
  const report = (title, text, quote) => {
    say(quote);
    renderStats();
    notice(title, text, null, true);
  };
  const resolve = (ok) => {
    if (chance(prison.respect < 30 ? 0.25 + (30 - prison.respect) / 50 : 0)) {
      state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 10));
      if (ok) {
        addRel(rint(3, 6));
      }
      return report(
        "Confiscated",
        `The guards confiscated ${gift.replace(/^(a|an|some) /, "the ")} from ${from}, at mail call.${ok ? `<br><br>You still sent ${pronoun} a thank-you note.` : ""}<br><br>Nobody respects you enough in here to keep it off limits.`,
        `${capFirst(sender)}, sent me ${gift} in ${prison.juv ? "juvie" : "prison"}, but the guards confiscated it.`,
      );
    }
    state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 10));
    addRel(ok ? rint(6, 12) : rint(2, 5));
    report(
      "Gift",
      `You accepted ${gift} from ${from}.${ok ? `<br><br>You wrote ${pronoun} a heartfelt thank-you note. ${pronounCap} was really touched.` : ""}`,
      `${capFirst(sender)}, sent me ${gift} in ${prison.juv ? "juvie" : "prison"}.${ok ? ` I sent ${pronoun} a thank-you note.` : ""}`,
    );
  };
  setTimeout(
    () =>
      whenClear(() =>
        jCard({
          tag: prison.juv ? "Juvie" : "Prison",
          brick: true,
          person: {
            name: `${parent.first} ${parent.last}`,
            look: parent.look,
            g: parent.g,
            age: parent.age,
          },
          iconSrc: "emoji/1f381.png",
          title: "Gift",
          lead: `${capFirst(from)}, sent you ${gift}.<br><br>What will you do?`,
          surprise: true,
          choices: [
            ["Accept it", () => resolve(false)],
            [
              "Send it back",
              () => {
                addRel(-rint(5, 12));
                state.stats.Happiness = clamp(state.stats.Happiness - rint(0, 2));
                report(
                  "Returned",
                  `You sent ${gift.replace(/^(a|an|some) /, "the ")} back to ${from}. ${pronounCap} was hurt.`,
                  `I sent back ${gift} that ${sender} mailed me in ${prison.juv ? "juvie" : "prison"}.`,
                );
              },
            ],
            ["Send a thank-you note", () => resolve(true)],
          ],
        }),
      ),
    450,
  );
  return true;
}
function prisonMoment(kind, prisoner) {
  const place = prisoner.juv ? "juvie" : "prison";
  const scene = (level, title, lead, choices) =>
    jCard({
      tag: prisoner.juv ? "Juvie" : "Prison",
      brick: true,
      iconSrc: LEV + level,
      title: title,
      lead: `${lead}<br><br>What will you do?`,
      surprise: true,
      choices: choices,
    });
  const pick2 = (title, text, quote) => {
    say(quote);
    renderStats();
    notice(title, text, null, true);
  };
  if (kind === "brawl") {
    return scene(
      "big-brawl.png",
      "Big Brawl",
      `Rival gangs just started a huge brawl in the ${prisoner.juv ? "rec room" : "prison yard"}.`,
      [
        [
          "Watch",
          () => {
            if (chance(0.25)) {
              state.stats.Health = clamp(state.stats.Health - rint(4, 10));
              hurt();
              return pick2(
                "Caught in it",
                "You got hit by a flying tray while watching the brawl.",
                "I got hurt watching a gang brawl.",
              );
            }
            pick2(
              "Ringside seat",
              "You watched the brawl from a safe distance.",
              `I watched a gang brawl in ${place}.`,
            );
          },
        ],
        [
          "Report it to a guard",
          () => {
            prisoner.behavior = clamp(prisoner.behavior + 6);
            prisoner.respect = clamp(prisoner.respect - 10);
            pick2(
              "Snitch",
              "The guards broke up the brawl. Some inmates saw you talking to them.",
              "I reported a gang brawl to the guards.",
            );
          },
        ],
        [
          "Leave",
          () =>
            pick2(
              "Walked away",
              "You slipped away before anyone noticed you.",
              `I walked away from a gang brawl in ${place}.`,
            ),
        ],
      ],
    );
  } else if (kind === "fiend") {
    return scene(
      "fiending.png",
      "Fiending Freakshow",
      `Your ${prisoner.juv ? "roommate" : "cellmate"} is going through withdrawal and acting really disturbing, screaming and clawing at the walls all night.`,
      [
        [
          "Cry",
          () => {
            state.stats.Happiness = clamp(state.stats.Happiness - rint(3, 7));
            pick2("Rough night", "You cried yourself to sleep.", `I cried myself to sleep in ${place}.`);
          },
        ],
        [
          "Help them",
          () => {
            prisoner.respect = clamp(prisoner.respect + 4);
            state.stats.Happiness = clamp(state.stats.Happiness + 2);
            pick2(
              "Good deed",
              "You calmed them down and got them some water.",
              `I helped my ${prisoner.juv ? "roommate" : "cellmate"} through withdrawal.`,
            );
          },
        ],
        [
          "Retaliate",
          () => {
            prisoner.respect = clamp(prisoner.respect + 3);
            prisoner.behavior = clamp(prisoner.behavior - 8);
            pick2(
              "Lights out",
              "You shoved them back into their bunk. A guard wrote you up.",
              `I got written up for shoving my ${prisoner.juv ? "roommate" : "cellmate"}.`,
            );
          },
        ],
      ],
    );
  } else if (kind === "call") {
    return scene("prank-call.png", "Prank Call", "You've been given your weekly phone call.", [
      [
        "Prank call someone",
        () => {
          if (chance(0.4)) {
            prisoner.behavior = clamp(prisoner.behavior - 6);
            return pick2(
              "Busted",
              "A guard caught you prank calling and took away your phone privileges.",
              "I got caught making a prank call in juvie.",
            );
          }
          state.stats.Happiness = clamp(state.stats.Happiness + 4);
          pick2(
            "Gotcha",
            "You prank called a pizza place. It was hilarious.",
            "I made a prank call from juvie.",
          );
        },
      ],
      [
        "Report myself missing",
        () => {
          prisoner.behavior = clamp(prisoner.behavior - 10);
          pick2(
            "Not funny",
            "The police were not amused. Neither were the guards.",
            "I called the police and reported myself missing from juvie.",
          );
        },
      ],
      [
        "Order food",
        () => {
          state.stats.Happiness = clamp(state.stats.Happiness + 3);
          pick2(
            "Delivery",
            "Somehow, a pizza actually showed up.",
            "I used my phone call to order a pizza to juvie.",
          );
        },
      ],
    ]);
  } else if (kind === "bully") {
    return scene(
      "breakfast-bully.png",
      "Breakfast Bully",
      "A bigger kid in the cafeteria says you have to hand over your breakfast, or else.",
      [
        [
          "Comply",
          () => {
            prisoner.respect = clamp(prisoner.respect - 6);
            state.stats.Happiness = clamp(state.stats.Happiness - 2);
            pick2(
              "Hungry",
              "You handed over your breakfast and went hungry.",
              "I gave my breakfast to a bully in juvie.",
            );
          },
        ],
        [
          "Walk away",
          () => {
            if (chance(0.35)) {
              state.stats.Health = clamp(state.stats.Health - rint(3, 8));
              hurt();
              return pick2(
                "Jumped",
                "The bully jumped you when you walked away.",
                "A bully jumped me in the juvie cafeteria.",
              );
            }
            prisoner.respect = clamp(prisoner.respect + 3);
            pick2(
              "Stood your ground",
              "You walked away, and the bully left you alone.",
              "I walked away from a bully in the juvie cafeteria.",
            );
          },
        ],
      ],
    );
  } else {
    return undefined;
  }
}
const HACK_RANDOM = [
  ["A random club promoter", 300, 6000],
  ["A random pimp", 500, 9000],
  ["A random porn star", 1000, 15000],
  ["A random venture capitalist", 5000, 60000],
  ["A random drug dealer", 800, 12000],
  ["A random lawyer", 2000, 25000],
  ["A random celebrity", 10000, 90000],
];
const HACK_COLORS = ["#eb4333", "#37a557", "#4186f5", "#fabd05"];
const hackSnd = (name) => {
  new Audio(`hack/${name}.wav`).play().catch(() => {});
};
const hackImg = {};
["bend", "border", "circle", "cell", "line", "small", "tutorial"].forEach((key) => {
  hackImg[key] = new Image();
  hackImg[key].src = `hack/${key}.png`;
});
const tintCache = {};
function tinted(name, color) {
  const cacheKey = name + color;
  if (tintCache[cacheKey]) {
    return tintCache[cacheKey];
  }
  const source = hackImg[name];
  const canvas = document.createElement("canvas");
  canvas.width = source.naturalWidth;
  canvas.height = source.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return (tintCache[cacheKey] = canvas);
}

// =================================================================================================
// 6. THE CRIMES: HACKING, CAR THEFT, BURGLARY, ARSON, KIDNAPPING, DRUGS, BANK ROBBERY, ID THEFT
// =================================================================================================
function hackPuzzle() {
  for (let tries = 0; tries < 500; tries++) {
    const used = new Set();
    const path = [];
    let found = true;
    for (let step = 0; step < 4 && found; step++) {
      const opts = [];
      for (let attempts = 0; attempts < 25; attempts++) {
        if (!used.has(attempts)) {
          opts.push(attempts);
        }
      }
      let best = null;
      for (let rounds = 0; rounds < 40 && !best; rounds++) {
        const trail = [pickR(opts)];
        const wanted = rint(3, 7);
        const seenSet = new Set(trail);
        while (trail.length < wanted) {
          const cur = trail[trail.length - 1];
          const row = (cur / 5) | 0;
          const col = cur % 5;
          const moves = [
            [row - 1, col],
            [row + 1, col],
            [row, col - 1],
            [row, col + 1],
          ]
            .filter(([rw, cl]) => rw >= 0 && rw < 5 && cl >= 0 && cl < 5)
            .map(([rw, cl]) => rw * 5 + cl)
            .filter((idx) => !used.has(idx) && !seenSet.has(idx));
          if (!moves.length) {
            break;
          }
          const next = pickR(moves);
          trail.push(next);
          seenSet.add(next);
        }
        const first = trail[0];
        const last = trail[trail.length - 1];
        if (
          trail.length >= 3 &&
          Math.abs(((first / 5) | 0) - ((last / 5) | 0)) + Math.abs((first % 5) - (last % 5)) > 1
        ) {
          best = trail;
        }
      }
      if (!best) {
        found = false;
        break;
      }
      best.forEach((idx) => used.add(idx));
      path.push([best[0], best[best.length - 1]]);
    }
    if (found) {
      return path;
    }
  }
  return [
    [0, 4],
    [5, 24],
    [10, 13],
    [20, 22],
  ];
}
function hackCard() {
  const choices = [
    ...victims()
      .slice(0, 6)
      .map((list) => ({
        ...list,
        range: [100, 2500],
      })),
    ...HACK_RANDOM.map(([who, value, text]) => ({
      name: who,
      random: true,
      range: [value, text],
    })),
  ];
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/laptop.png" alt=""><span>Hack</span></h4>\n      <div class="lead">You're thinking about hacking into someone's bank account.</div>\n      <label class="hr-lab">Pick your victim:</label>\n      <div class="hr-sel"><select id="hkVictim">${choices.map((person, index) => `<option value="${index}">${person.random ? person.name : `${person.name} (${person.title})`}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hkGo">Begin hack</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("hkGo").onclick = () => {
    const target = choices[+document.getElementById("hkVictim").value];
    close();
    screen.classList.remove("open");
    hackSnd("Keyboard");
    setTimeout(() => hackGame(target), 250);
  };
  evWrap.classList.add("open");
}
function hackGame(target) {
  target.__stages = hackStages(target);
  target.__stage = 1;
  ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><span>Hack</span></h4>\n      <div class="lead">You have encountered a firewall!<br><br>Reconfigure the computer\'s logic pathways to bypass it before the system kicks you out.<br><br><b>Stage 1 of ${target.__stages}</b></div>\n      <div class="hk-time" id="hkTime">Time remaining: 15 seconds</div>\n      <canvas class="hk-board" id="hkBoard" width="1010" height="1010"></canvas>`;
  const board = document.getElementById("hkBoard");
  const ctx = board.getContext("2d");
  const timer = document.getElementById("hkTime");
  const center = (cell) => [5 + (cell % 5) * 200 + 100, 5 + ((cell / 5) | 0) * 200 + 100];
  let links = [
    [4, 7],
    [5, 8],
    [0, 13],
    [20, 24],
  ];
  let paths = [[4, 3, 2, 7], [5, 10, 15, 16, 17, 18, 19, 14, 9, 8], [0, 1, 6, 11], []];
  let done = false;
  let finished = false;
  let seconds = 15;
  let clock = null;
  let selected = -1;
  const markTile = (tile) => {
    for (let k = 0; k < 4; k++) {
      if (links[k].includes(tile)) {
        return k;
      }
    }
    return -1;
  };
  const isFull = (group) => {
    const cells = paths[group];
    return (
      cells.length > 1 &&
      links[group].includes(cells[0]) &&
      links[group].includes(cells[cells.length - 1]) &&
      cells[0] !== cells[cells.length - 1]
    );
  };
  function timeUp() {
    ctx.clearRect(0, 0, 1010, 1010);
    ctx.fillStyle = "#16171b";
    ctx.fillRect(5, 5, 1000, 1000);
    for (let index = 0; index < 25; index++) {
      const [x, y] = center(index);
      ctx.drawImage(tinted("cell", "#44464a"), x - 100, y - 100, 200, 200);
    }
    ctx.drawImage(tinted("border", "#444444"), 0, 0, 1010, 1010);
    paths.forEach((lines, color) => {
      const tint = HACK_COLORS[color];
      lines.forEach((col, row) => {
        const [tx, ty] = center(col);
        const ends = [lines[row - 1], lines[row + 1]]
          .filter((v) => v !== undefined)
          .map((neighbor) =>
            neighbor === col - 5 ? 0 : neighbor === col + 1 ? 1 : neighbor === col + 5 ? 2 : 3,
          );
        ctx.save();
        ctx.translate(tx, ty);
        if (ends.length === 2) {
          const [d1, d2] = ends.sort();
          if ((d1 + 2) % 4 === d2) {
            ctx.rotate(d1 % 2 ? Math.PI / 2 : 0);
            ctx.drawImage(tinted("line", tint), -35, -100, 70, 200);
          } else {
            const angles = {
              "01": 0,
              12: 1,
              23: 2,
              "03": 3,
            }[`${d1}${d2}`];
            ctx.rotate((angles * Math.PI) / 2);
            ctx.drawImage(tinted("bend", tint), -35, -100, 135, 135);
          }
        } else if (ends.length === 1) {
          ctx.rotate((ends[0] * Math.PI) / 2);
          ctx.drawImage(tinted("line", tint), -35, -100, 70, 100);
          if (markTile(col) < 0) {
            ctx.drawImage(tinted("small", tint), -35, -35, 70, 70);
          }
        }
        ctx.restore();
      });
    });
    links.forEach((line, colorIdx) =>
      line.forEach((cell) => {
        const [labelX, labelY] = center(cell);
        ctx.drawImage(tinted("circle", HACK_COLORS[colorIdx]), labelX - 62.5, labelY - 62.5, 125, 125);
        ctx.fillStyle = "#fff";
        ctx.font = '900 60px "Avenir Next", Mulish, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(colorIdx + 1, labelX, labelY + 3);
      }),
    );
    if (!done && !finished) {
      ctx.drawImage(hackImg.tutorial, 225, 467, 562, 496);
    }
  }
  (function ticker() {
    if ([...Object.values(hackImg)].every((img) => img.complete)) {
      timeUp();
    } else {
      setTimeout(ticker, 50);
    }
  })();
  const updateTimer = () => {
    timer.textContent = `Time remaining: ${seconds} second${seconds === 1 ? "" : "s"}`;
  };
  function endHack(win) {
    finished = true;
    clearInterval(clock);
    timeUp();
    hackSnd(win ? "FirewallBreachSuccess" : "FirewallBreachFailure");
    if (!win) {
      return finishHack(target, false);
    }
    hackNextStage(target);
  }
  const toBoard = (event) => {
    const rect = board.getBoundingClientRect();
    const bx = ((event.clientX - rect.left) / rect.width) * 1010 - 5;
    const by = ((event.clientY - rect.top) / rect.height) * 1010 - 5;
    if (bx < 0 || by < 0 || bx >= 1000 || by >= 1000) {
      return -1;
    } else {
      return ((by / 200) | 0) * 5 + ((bx / 200) | 0);
    }
  };
  function connect(idx, cell) {
    const pathCells = paths[idx];
    const at = pathCells.indexOf(cell);
    if (at >= 0) {
      pathCells.length = at + 1;
      return true;
    }
    if (isFull(idx)) {
      return false;
    }
    const hit = markTile(cell);
    if (hit >= 0 && hit !== idx) {
      return false;
    }
    if (hit === idx && cell === pathCells[0]) {
      return false;
    }
    for (let level = 0; level < 4; level++) {
      if (level === idx) {
        continue;
      }
      const where = paths[level].indexOf(cell);
      if (where >= 0) {
        paths[level].length = where;
        hackSnd("NumberlinkGameLineBroken");
      }
    }
    pathCells.push(cell);
    if (isFull(idx)) {
      hackSnd("NumberlinkGameLineCompleted");
      if (paths.every((index, cellId) => isFull(cellId))) {
        selected = -1;
        endHack(true);
      }
    }
    return true;
  }
  board.onpointerdown = (event) => {
    if (finished) {
      return;
    }
    if (!done) {
      done = true;
      links = hackPuzzle();
      paths = [[], [], [], []];
      updateTimer();
      clock = setInterval(() => {
        seconds--;
        updateTimer();
        if (seconds <= 0) {
          selected = -1;
          endHack(false);
        }
      }, 1000);
      return timeUp();
    }
    const pos = toBoard(event);
    if (pos < 0) {
      return;
    }
    const groupIdx = markTile(pos);
    if (groupIdx >= 0) {
      paths[groupIdx] = [pos];
      selected = groupIdx;
      hackSnd("NumberlinkGameLineStarted");
    } else {
      const groupNo = paths.findIndex((g) => g.includes(pos));
      if (groupNo < 0) {
        return;
      }
      paths[groupNo].length = paths[groupNo].indexOf(pos) + 1;
      selected = groupNo;
    }
    board.setPointerCapture(event.pointerId);
    timeUp();
  };
  board.onpointermove = (event) => {
    if (selected < 0 || finished) {
      return;
    }
    const here = toBoard(event);
    const cur = paths[selected];
    if (here < 0 || here === cur[cur.length - 1]) {
      return;
    }
    let k = 0;
    while (cur[cur.length - 1] !== here && k++ < 10) {
      const tail = cur[cur.length - 1];
      const dRow = ((here / 5) | 0) - ((tail / 5) | 0);
      const dCol = (here % 5) - (tail % 5);
      const nextCell = Math.abs(dRow) >= Math.abs(dCol) ? tail + Math.sign(dRow) * 5 : tail + Math.sign(dCol);
      hx = tail;
      hy = nextCell;
      if (
        (Math.abs(hx - hy) !== 5 && (Math.abs(hx - hy) !== 1 || ((hx / 5) | 0) != ((hy / 5) | 0))) ||
        !connect(selected, nextCell)
      ) {
        break;
      }
      if (finished) {
        break;
      }
    }
    var hx;
    var hy;
    timeUp();
  };
  board.onpointerup = board.onpointercancel = () => {
    selected = -1;
  };
  evWrap.classList.add("open");
}
function hackStages(stage) {
  const max = Number(stage && stage.range && stage.range[1]) || 0;
  if (max >= 50000) {
    return 3;
  } else if (max >= 12000) {
    return 2;
  } else {
    return 1;
  }
}
function hackNextStage(stage) {
  if (!stage || stage.__stage >= stage.__stages) {
    return finishHack(stage, true);
  }
  stage.__stage++;
  evWrap.classList.remove("open");
  setTimeout(() => {
    if (stage.__stage === 2) {
      hackDots(stage);
    } else {
      hackQuestion(stage);
    }
  }, 260);
}
function finishHack(target, ok) {
  if (!target) {
    return;
  }
  const first = target.random ? "" : target.name.split(" ")[0];
  const bankName = target.random
    ? `${target.name[0].toLowerCase() + target.name.slice(1)}'s`
    : `${target.rel}, ${first}'s,`;
  const bankMine = bankName.replace(/^your /, "my ");
  setTimeout(() => {
    evWrap.classList.remove("open");
    if (ok) {
      const stages = Math.max(1, Number(target.__stages) || 1);
      const gain = Math.round(rint(...target.range) * (1 + (stages - 1) * 0.35));
      state.money += gain;
      renderStats();
      say(`I hacked into ${bankMine} bank account and stole ${usd(gain)}.`);
      hackSnd("ComputerAccessSuccess");
      notice(
        "Access Granted",
        `You successfully hacked into ${bankName} bank account and stole ${usd(gain)}.`,
      );
    } else {
      say(`I tried to hack into ${bankMine} bank account, but the firewall kicked me out.`);
      hackSnd("ComputerAccessFailure");
      notice(
        "Access Denied",
        `The system kicked you out before you could get into ${bankName} bank account.`,
      );
      if (chance(0.3)) {
        busted("hacking", 2);
      }
    }
  }, 700);
}
function hackDots(stage) {
  ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><span>Hack</span></h4>\n      <div class="lead">The firewall has a second lock.<br><br>Connect the dots in order, from 1 to ${8}, before the trace completes.<br><br><b>Stage ${stage.__stage} of ${stage.__stages}</b></div>\n      <div class="hk-time" id="hkDotsTime">Time remaining: 12 seconds</div>\n      <canvas id="hkDots" width="640" height="420" style="display:block;width:100%;max-width:620px;margin:8px auto;border:2px solid #2b2f36;border-radius:8px;background:#16171b;touch-action:none"></canvas>`;
  const dotsCanvas = document.getElementById("hkDots");
  const ctx = dotsCanvas.getContext("2d");
  const timeEl = document.getElementById("hkDotsTime");
  const pts = [
    [80, 330],
    [165, 120],
    [295, 235],
    [395, 80],
    [545, 175],
    [455, 330],
    [320, 365],
    [225, 255],
  ];
  let goal = 0;
  let left = 12;
  let timer = null;
  let done = false;
  const paint = () => {
    ctx.fillStyle = "#16171b";
    ctx.fillRect(0, 0, dotsCanvas.width, dotsCanvas.height);
    ctx.strokeStyle = "#5d6673";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < dotsCanvas.width; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, dotsCanvas.height);
      ctx.stroke();
    }
    for (let gy = 40; gy < dotsCanvas.height; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(dotsCanvas.width, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = "#37d67a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    pts
      .slice(0, goal)
      .forEach(([dotX, dotY], connected) => (connected ? ctx.lineTo(dotX, dotY) : ctx.moveTo(dotX, dotY)));
    ctx.stroke();
    pts.forEach(([dotX, dotY], isOn) => {
      ctx.beginPath();
      ctx.arc(dotX, dotY, isOn === goal ? 17 : 11, 0, Math.PI * 2);
      ctx.fillStyle = isOn < goal ? "#37d67a" : isOn === goal ? "#ffd45a" : "#4186f5";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = '800 14px "Avenir Next", Mulish, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(isOn + 1), dotX, dotY + 1);
    });
    timeEl.textContent = `Time remaining: ${left} second${left === 1 ? "" : "s"}`;
  };
  const fail = () => {
    if (done) {
      return;
    }
    done = true;
    clearInterval(timer);
    finishHack(stage, false);
  };
  paint();
  evWrap.classList.add("open");
  timer = setInterval(() => {
    left--;
    paint();
    if (left <= 0) {
      fail();
    }
  }, 1000);
  dotsCanvas.onpointerdown = (evt) => {
    if (done) {
      return;
    }
    const rect = dotsCanvas.getBoundingClientRect();
    const sx = ((evt.clientX - rect.left) / rect.width) * dotsCanvas.width;
    const sy = ((evt.clientY - rect.top) / rect.height) * dotsCanvas.height;
    const hit = pts.findIndex(([mx, my]) => (mx - sx) ** 2 + (my - sy) ** 2 < 1444);
    if (hit < 0) {
      return;
    }
    if (hit !== goal) {
      left = Math.max(0, left - 2);
      hackSnd("NumberlinkGameLineBroken");
      paint();
      if (left <= 0) {
        fail();
      }
      return;
    }
    goal++;
    hackSnd("NumberlinkGameLineCompleted");
    paint();
    if (goal >= pts.length) {
      done = true;
      clearInterval(timer);
      hackSnd("ComputerAccessSuccess");
      hackNextStage(stage);
    }
  };
}
function hackQuestion(stage) {
  const bank = [
    {
      q: "Which protocol encrypts traffic between a browser and a website?",
      a: ["HTTPS", "FTP", "SMTP"],
      ok: 0,
    },
    {
      q: "What does 2FA stand for?",
      a: ["Two-Factor Authentication", "Second Firewall Access", "Two-File Archive"],
      ok: 0,
    },
    {
      q: "Which port is used by HTTPS by default?",
      a: ["21", "443", "8080"],
      ok: 1,
    },
    {
      q: "What is the safest way to store a password?",
      a: ["On a sticky note", "In a password manager", "In a group chat"],
      ok: 1,
    },
    {
      q: "What does a firewall do?",
      a: ["Filters network traffic", "Makes the CPU faster", "Backs up files"],
      ok: 0,
    },
  ];
  const entry = bank[Math.floor(Math.random() * bank.length)];
  ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><span>Hack</span></h4>\n      <div class="lead">The last lock is a security question.<br><br><b>${entry.q}</b><br><br><b>Stage ${stage.__stage} of ${stage.__stages}</b></div>\n      <div class="hk-time" id="hkQTime">Time remaining: 12 seconds</div>\n      <div id="hkAnswers" style="display:flex;flex-direction:column;gap:8px;margin:12px 0">${entry.a.map((option, index) => `<button class="jm-apply ev-btn gy" data-hkq="${index}">${option}</button>`).join("")}</div>`;
  let left = 12;
  let done = false;
  const qTime = document.getElementById("hkQTime");
  const timer = setInterval(() => {
    left--;
    qTime.textContent = `Time remaining: ${left} second${left === 1 ? "" : "s"}`;
    if (left <= 0) {
      done = true;
      clearInterval(timer);
      finishHack(stage, false);
    }
  }, 1000);
  ev.querySelectorAll("[data-hkq]").forEach((button) => {
    button.onclick = () => {
      if (done) {
        return;
      }
      done = true;
      clearInterval(timer);
      if (Number(button.dataset.hkq) === entry.ok) {
        hackSnd("ComputerAccessSuccess");
        hackNextStage(stage);
      } else {
        finishHack(stage, false);
      }
    };
  });
  evWrap.classList.add("open");
}
const GTA_WITNESSES = [
  "a construction worker",
  "a jogger",
  "an old lady",
  "a mailman",
  "a nosy neighbor",
  "a security guard",
  "a dog walker",
  "a cab driver",
];
const crimeSnd = (sound) => {
  if (sound === "MineExplosion") {
    new Audio("sounds/explosion-real.ogg#t=0.55").play().catch(() => {});
    return;
  }
  new Audio(`sounds/a16_snd${sound}.wav`).play().catch(() => {});
};
function gtaCard() {
  if (state.gtaYear !== state.age) {
    state.gtaYear = state.age;
    state.gtaCount = 0;
  }
  if (!mods.infiniteGTA && state.gtaCount >= 4) {
    return notice(
      "Laying low",
      "You've already stolen 4 cars this year. Every cop in town is looking for you, so lay low until next year.",
      null,
      true,
    );
  }
  const seen = new Set();
  const cars = [];
  while (cars.length < 5) {
    const newCar = makeCar(pickR(carPool()), false);
    if (!seen.has(carName(newCar))) {
      seen.add(carName(newCar));
      cars.push(newCar);
    }
  }
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/car-front.png" alt=""><span>Grand Theft Auto</span></h4>\n      <div class="lead">You see some vulnerable cars.</div>\n      <label class="hr-lab">Pick your vehicle:</label>\n      <div class="hr-sel"><select id="gtaCar">${cars.map((car, index) => `<option value="${index}">${carName(car)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="gtaGo">Steal it</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("gtaGo").onclick = () => {
    const chosen = cars[+document.getElementById("gtaCar").value];
    const carLabel = carName(chosen);
    close();
    state.gtaCount++;
    screen.classList.remove("open");
    say("I prowled the streets.");
    const done = () => {
      chosen.stolen = true;
      state.cars.push(chosen);
      renderStats();
      crimeSnd("Car");
      say(`I stole a ${carLabel}!`);
      notice("Let's go", `You successfully stole the ${carLabel}!`);
    };
    const caught = () => {
      if (mods.neverCaught) {
        return done();
      }
      crimeSnd("Cops");
      say(`I tried to steal a ${carLabel} but the cops arrived before I could get it started!`);
      notice(
        "Yikes",
        `You tried to steal the ${carLabel} but ${pickR(GTA_WITNESSES)} saw you and called the cops before you could get it started!`,
      );
      busted("grand theft auto", 3);
    };
    const roll = Math.random();
    if (roll < 0.45) {
      return setTimeout(done, 250);
    } else if (roll < 0.65) {
      return setTimeout(caught, 250);
    } else {
      setTimeout(
        () =>
          tagCard({
            iconSrc: "emoji/1f975.png",
            title: "Grand Theft Auto",
            lead: `You're having a hard time getting the ${carLabel} started and are beginning to get nervous.<br><br>What will you do?`,
            choices: [
              ["Keep trying", () => (chance(0.5) ? done() : caught())],
              [
                "Flee the scene",
                () => {
                  say(`I fled the scene before I could steal the ${carLabel}.`);
                  notice("Phew", `You fled the scene before anyone saw you trying to steal the ${carLabel}.`);
                },
              ],
            ],
          }),
        250,
      );
      return;
    }
  };
  evWrap.classList.add("open");
}
const BURGLE_ITEMS = [
  ["TV", "tv", 150, 4000],
  ["watch", "watch", 60, 25000],
  ["diamond", "diamond", 800, 60000],
  ["computer", "imac", 250, 3500],
  ["laptop", "laptop", 200, 3200],
  ["guitar", "guitar", 80, 6000],
  ["teddy bear", "teddy", 5, 90],
  ["stack of cash", "dollar-bill", 40, 9000],
];
const BURGLE_OWNERS = [
  ["nut picker", 0.2],
  ["DJ", 0.55],
  ["bus driver", 0.25],
  ["hipster", 0.35],
  ["local politician", 0.8],
  ["retired teacher", 0.3],
  ["plastic surgeon", 0.95],
  ["college student", 0.1],
  ["dentist", 0.75],
  ["real estate agent", 0.6],
  ["nurse", 0.45],
  ["construction worker", 0.35],
  ["lawyer", 0.85],
  ["librarian", 0.3],
  ["influencer", 0.65],
  ["tech entrepreneur", 0.9],
  ["pastor", 0.3],
  ["dog walker", 0.2],
  ["mail carrier", 0.3],
  ["pro athlete", 1],
  ["fry cook", 0.15],
  ["stockbroker", 0.9],
  ["yoga instructor", 0.4],
  ["bounty hunter", 0.5],
  ["mime", 0.1],
  ["crossing guard", 0.2],
  ["dermatologist", 0.8],
];
const BURGLARY_MAZES = [
  {
    ex: 4,
    rows: [
      ".............",
      ".###.###.###.",
      ".#.........#.",
      ".#.###.###.#.",
      "...#.#.#.#...",
      ".#.#.###.#.#.",
      ".#.........#.",
      ".###.###.###.",
      ".............",
    ],
  },
  {
    ex: 10,
    rows: [
      "...........",
      ".##.###.##.",
      ".#...#...#.",
      "...#...#.#.",
      ".###.#.#.#.",
      "...#.#.#.#.",
      ".#.......#.",
      ".#.#####.#.",
      "...........",
    ],
  },
];
const BURGLARY_WALLS = [
  ["#5f5f5f", "#233433"],
  ["#02549d", "#002c53"],
  ["#b3241c", "#5a0d09"],
];
const BG_EXIT = new Image();
BG_EXIT.src = "crime/burglary/Exit.png";
const listAnd = (list) =>
  list.length < 2
    ? list.join("")
    : list.length === 2
      ? list.join(" and ")
      : `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
const anArt = (word) => (/^[aeiou]/i.test(word) ? "an " : "a ") + word;
function burgleHomes() {
  if (
    state.burgleHomes &&
    state.burgleHomes.age === state.age &&
    state.burgleHomes.homes.every((home) => home.home && home.tier != null)
  ) {
    return state.burgleHomes.homes;
  }
  const taken = new Set();
  const homes = [];
  for (let count = rint(3, 5); count > 0; count--) {
    let owner;
    let wealth;
    do {
      [owner, wealth] = pickR(BURGLE_OWNERS);
    } while (taken.has(owner));
    taken.add(owner);
    const gender = chance(0.5) ? "m" : "f";
    const age = rint(25, 80);
    const tier = Math.max(0, Math.min(2, Math.floor(wealth * 3 + Math.random() * 0.8 - 0.4)));
    homes.push({
      occ: owner,
      home: `the ${owner}'s home`,
      w: wealth,
      tier: tier,
      owner: tier > 0 || chance(0.5),
      g: gender,
      age: age,
      look: randomLook(gender, age),
      dogs: tier === 2 ? 2 : 1,
      maze: rint(0, BURGLARY_MAZES.length - 1),
      wall: tier,
      poodle: chance(0.4),
      flip: chance(0.5),
      rot: chance(0.5),
      cops: rint(18, 30),
      cops2: chance(wealth) ? 2 : 1,
    });
  }
  state.burgleHomes = {
    age: state.age,
    homes: homes,
  };
  return homes;
}
function burglaryCard(who) {
  const homes2 = burgleHomes();
  if (!homes2.length) {
    return notice("Burglary", "You are unable to find any homes to burgle.", null, true);
  }
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_RED}</div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/raccoon.png" alt=""><span>Burglary</span></h4>\n      <div class="lead">You're thinking about burgling a home.</div>\n      <label class="hr-lab">Pick a home:</label>\n      <div class="hr-sel"><select id="bgHome">${homes2.map((home, index) => `<option value="${index}">${capFirst(home.home)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="bgGo">Burgle the home</button>`;
  ev.classList.remove("death18");
  ev.style.overflow = "visible";
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("bgGo").onclick = () => {
    const home = homes2[+document.getElementById("bgHome").value];
    closeCard();
    setTimeout(() => burglaryGame(home, who), 200);
  };
  evWrap.classList.add("open");
}
function burglaryGame(home, onDone, loot = {}) {
  screen.classList.remove("open");
  const owned = state.burgleHomes ? state.burgleHomes.homes : [];
  if (owned.includes(home)) {
    owned.splice(owned.indexOf(home), 1);
  }
  const header = `I decided to burgle ${home.home}!`;
  const maze = BURGLARY_MAZES[home.maze];
  const [wallColor, wallStroke] = BURGLARY_WALLS[home.wall];
  let rows = maze.rows.slice();
  let exit = maze.ex;
  const cols = rows[0].length;
  const rowCount = rows.length;
  if (home.flip) {
    rows = rows.map((cells) => [...cells].reverse().join(""));
    exit = cols - 1 - exit;
  }
  const flip = !home.rot;
  if (home.rot) {
    rows = rows.reverse().map((cells2) => [...cells2].reverse().join(""));
    exit = cols - 1 - exit;
  }
  const exitRow = flip ? -1 : rowCount;
  const dirs = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1],
  };
  const wallAt = (row, col, [dr, dc]) =>
    ((rr, cc) =>
      rr === exitRow
        ? cc === exit
        : rr >= 0 && cc >= 0 && rr < rowCount && cc < cols && rows[rr][cc] === ".")(row + dr, col + dc);
  const visited = {};
  const queue = [[exitRow, exit]];
  for (visited[`${exitRow},${exit}`] = 0; queue.length; ) {
    const [curR, curC] = queue.shift();
    for (const delta of Object.values(dirs)) {
      const key2 = `${curR + delta[0]},${curC + delta[1]}`;
      if (wallAt(curR, curC, delta) && !(key2 in visited)) {
        visited[key2] = visited[`${curR},${curC}`] + 1;
        queue.push([curR + delta[0], curC + delta[1]]);
      }
    }
  }
  const queued = new Set([`${exitRow},${exit}`]);
  const pickCell = (pred) => {
    const free = Object.keys(visited).filter((k) => !queued.has(k) && pred(visited[k]));
    const pick = pickR(free) || pickR(Object.keys(visited).filter((cell) => !queued.has(cell)));
    queued.add(pick);
    return pick.split(",").map(Number);
  };
  const items = loot.items
    ? loot.items.map((item) => {
        const [rowA, colA] = pickCell((n) => n >= 4);
        const img = new Image();
        img.src = item.src;
        return {
          ...item,
          r: rowA,
          c: colA,
          v: 0,
          im: img,
        };
      })
    : BURGLE_ITEMS.slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, rint(3, 5))
        .map(([name, file, minCount, maxCount]) => {
          const [rowB, colB] = pickCell((cell) => cell >= 4);
          const count = Math.max(
            5,
            Math.round((minCount + (maxCount - minCount) * home.w * (0.5 + Math.random() * 0.7)) / 5) * 5,
          );
          const image = new Image();
          image.src = `crime/burglary/${file}.png`;
          return {
            name: name,
            r: rowB,
            c: colB,
            v: count,
            im: image,
          };
        });
  const img2 = document.querySelector(".phone > .profile canvas.avatar");
  const makeNpc = (type, [row, col], extra) => ({
    type: type,
    r: row,
    c: col,
    tr: row,
    tc: col,
    t: 1,
    dir: null,
    aware: type === "cop",
    bark: 0,
    ...extra,
  });
  const npcs = [];
  if (home.owner) {
    npcs.push(
      makeNpc(
        "owner",
        pickCell((roll) => roll >= 10),
        {
          dur: 330,
          chase: "follow",
          face: npcFace(home.look, home.g, home.age),
          home: [flip ? rowCount - 1 : 0, 0],
        },
      ),
    );
  }
  for (let dog = 0; dog < home.dogs; dog++) {
    npcs.push(
      makeNpc(
        "dog",
        pickCell((roll2) => roll2 >= 6),
        {
          dur: 290,
          chase: "ambush",
          home: [flip ? rowCount - 1 : 0, cols - 1],
        },
      ),
    );
  }
  const dogImg = new Image();
  dogImg.src = `crime/burglary/${home.poodle ? "poodle" : "dog"}.png`;
  const ownerImg = new Image();
  ownerImg.src = "crime/burglary/policeman.png";
  const player = {
    r: exitRow,
    c: exit,
    tr: exitRow,
    tc: exit,
    t: 1,
    dir: null,
    want: null,
    dur: 230,
    out: 0,
    inside: false,
  };
  const totals = [];
  let over = false;
  let running = false;
  let startT = 0;
  let startAt = performance.now();
  let flash = 0;
  let paused = 0;
  let ticks = 0;
  const phases = [
    ["scatter", 3],
    ["chase", 9],
    ["scatter", 3],
    ["chase", 12],
    ["scatter", 2],
    ["chase", 1000000000],
  ];
  let phase = 0;
  let phaseTime = 0;
  ev.innerHTML = `<div class="jcw bgl"><div class="jm-tag" style="margin-top:12px">${loot.tag || "Crime"}</div>\n      <h4><img src="${loot.icon || "crime/raccoon.png"}" alt=""><span>${loot.title || "Burglary"}</span></h4>\n      <div class="lead">${loot.lead || `Steal as many items as you can from ${home.home} and escape without being caught!`}<br><br>Swipe to change directions!</div>\n      <canvas class="bgl-board"></canvas>\n      <div class="bgl-got"><b>${loot.gotLabel || "Collected items:"}</b><span id="bgGot"></span></div></div>`;
  ev.classList.remove("death18");
  ev.style.overflow = "";
  const board = ev.querySelector(".bgl-board");
  const ctx2 = board.getContext("2d");
  const tile = 60;
  const baseY = flip ? 84 : 6;
  board.width = cols * tile + 12;
  board.height = rowCount * tile + 78 + 12;
  const colX = (col) => 6 + col * tile;
  const rowY = (row) => baseY + row * tile;
  const motion = (npc) => {
    const progress = Math.min(1, npc.t);
    return {
      x: colX(npc.c + (npc.tc - npc.c) * progress),
      y: rowY(npc.r + (npc.tr - npc.r) * progress),
    };
  };
  const drawSprite = (pic, x, y, size) => {
    if (pic && (pic.width || pic.naturalWidth)) {
      ctx2.drawImage(pic, x + (tile - size) / 2, y + (tile - size) / 2, size, size);
    }
  };
  const drawPath = (x1, y1, x2, y2) => {
    ctx2.beginPath();
    ctx2.moveTo(x1, y1);
    ctx2.lineTo(x2, y2);
    ctx2.stroke();
  };
  function drawWalls() {
    ctx2.clearRect(0, 0, board.width, board.height);
    const xExit = colX(exit);
    const yTop = rowY(0);
    const yBottom = rowY(rowCount);
    const xLeft = colX(0);
    const xRight = colX(cols);
    const yLine = flip ? yTop - 78 : yBottom;
    ctx2.fillStyle = "#faf8d3";
    ctx2.fillRect(xLeft, yTop, cols * tile, rowCount * tile);
    ctx2.fillRect(xExit, yLine, tile, 78);
    ctx2.strokeStyle = "#e6e4bd";
    ctx2.lineWidth = 2;
    for (let k = 1; k < cols; k++) {
      drawPath(colX(k), yTop, colX(k), yBottom);
    }
    for (let k2 = 1; k2 < rowCount; k2++) {
      drawPath(xLeft, rowY(k2), xRight, rowY(k2));
    }
    drawPath(xExit, flip ? yTop : yBottom, xExit + tile, flip ? yTop : yBottom);
    ctx2.fillStyle = wallColor;
    for (let k3 = 0; k3 < rowCount; k3++) {
      for (let k4 = 0; k4 < cols; k4++) {
        if (rows[k3][k4] === "#") {
          ctx2.fillRect(colX(k4) - 0.5, rowY(k3) - 0.5, 61, 61);
        }
      }
    }
    ctx2.lineCap = "square";
    ctx2.strokeStyle = "rgba(160,170,168,.6)";
    ctx2.lineWidth = 9;
    const drawExit = () => {
      const top = flip ? yTop : yBottom;
      const lineEnd = flip ? yLine + 2 : yLine + 78 - 2;
      ctx2.beginPath();
      ctx2.moveTo(xExit, top);
      ctx2.lineTo(xLeft, top);
      ctx2.lineTo(xLeft, flip ? yBottom : yTop);
      ctx2.lineTo(xRight, flip ? yBottom : yTop);
      ctx2.lineTo(xRight, top);
      ctx2.lineTo(xExit + tile, top);
      ctx2.lineTo(xExit + tile, lineEnd);
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(xExit, top);
      ctx2.lineTo(xExit, lineEnd);
      ctx2.stroke();
    };
    drawExit();
    ctx2.strokeStyle = wallStroke;
    ctx2.lineWidth = 4;
    drawExit();
    ctx2.strokeStyle = "#c9cfcc";
    ctx2.lineWidth = 2;
    drawPath(
      xExit + 2,
      flip ? yLine + 2 : yLine + 78 - 2,
      xExit + tile - 2,
      flip ? yLine + 2 : yLine + 78 - 2,
    );
    if (BG_EXIT.complete && BG_EXIT.naturalWidth) {
      ctx2.drawImage(
        BG_EXIT,
        xExit + 17.4,
        flip ? yLine + tile * 0.06 : yLine + 78 - tile * 0.48,
        25.2,
        25.2,
      );
    }
    for (const item of items) {
      if (!item.got) {
        drawSprite(item.im, colX(item.c), rowY(item.r), 37.2);
      }
    }
    const pos = motion(player);
    drawSprite(img2, pos.x, pos.y + player.out * (flip ? -60 : tile), 48);
    for (const npc of npcs) {
      const pixel = motion(npc);
      drawSprite(
        npc.type === "owner" ? npc.face : npc.type === "dog" ? dogImg : ownerImg,
        pixel.x,
        pixel.y,
        tile * (npc.type === "dog" ? 0.7 : 0.8),
      );
      if (npc.seen && performance.now() - npc.seen < 900) {
        ctx2.fillStyle = "#e2401f";
        ctx2.font = "900 25.2px sans-serif";
        ctx2.textAlign = "center";
        ctx2.fillText("!", pixel.x + tile * 0.82, pixel.y + tile * 0.34);
      }
    }
    if (flash) {
      ctx2.fillStyle = `rgba(217,55,43,${flash * 0.45})`;
      ctx2.fillRect(0, 0, board.width, board.height);
    }
  }
  const canMove = (npc, dir) =>
    !wallAt(npc.r, npc.c, dir) ||
    (npc.type && npc.type !== "cop" && npc.r + dir[0] === exitRow && npc.c + dir[1] === exit);
  const isAt = (npc2, row, col) => npc2.r === row && npc2.c === col;
  function onCaught() {
    const found = items.find((item) => !item.got && isAt(player, item.r, item.c));
    if (found) {
      found.got = true;
      totals.push(found);
      if (loot.pickup) {
        loot.pickup(found);
      } else {
        chaChing();
      }
      const img = document.createElement("img");
      img.src = found.im.src;
      document.getElementById("bgGot").appendChild(img);
    }
    if (isAt(player, exitRow, exit)) {
      if (player.inside) {
        over = true;
        unbind();
        player.dir = null;
        wait(
          260,
          (value) => {
            player.out = value;
            drawWalls();
          },
          () => setTimeout(() => setDir(null), 150),
        );
        return;
      }
    } else {
      player.inside = true;
    }
    const move = player.want && dirs[player.want];
    if (move && !canMove(player, move)) {
      player.dir = player.want;
    }
    if (!player.dir || canMove(player, dirs[player.dir])) {
      player.dir = null;
      return;
    }
    const dir2 = dirs[player.dir];
    player.tr = player.r + dir2[0];
    player.tc = player.c + dir2[1];
    player.t = 0;
    crimeSnd(ticks++ % 2 ? "Footstep2" : "Footstep1");
  }
  let barked = false;
  function talk(npc) {
    if (
      npc.type === "cop" ||
      !((other) => {
        if (other.r !== player.r && other.c !== player.c) {
          return false;
        }
        const dirTo =
          other.r === player.r ? [0, Math.sign(player.c - other.c)] : [Math.sign(player.r - other.r), 0];
        let er = other.r;
        let ec = other.c;
        while (er !== player.r || ec !== player.c) {
          if (!wallAt(er, ec, dirTo)) {
            return false;
          }
          er += dirTo[0];
          ec += dirTo[1];
        }
        return true;
      })(npc)
    ) {
      return;
    }
    const now = performance.now();
    if (npc.type === "dog") {
      if (now - npc.bark > 2500) {
        npc.bark = now;
        crimeSnd("Bark");
      }
      if (!barked && !over) {
        barked = true;
        if (!paused) {
          setTimeout(() => {
            if (!paused) {
              beginRound();
              if (home.cops2 > 1) {
                setTimeout(beginRound, 1600);
              }
            }
          }, 3500);
        }
      }
    } else if (!npc.aware) {
      crimeSnd("Scream");
    }
    npc.aware = true;
    npc.seen = now;
  }
  function onFail(npc) {
    const options = Object.entries(dirs).filter(([key, value]) => !canMove(npc, value));
    const back =
      npc.dir &&
      Object.keys(dirs).find(
        (key) => dirs[key][0] === -dirs[npc.dir][0] && dirs[key][1] === -dirs[npc.dir][1],
      );
    let choice;
    let pool = options.filter(([dd]) => dd !== back);
    if (!pool.length) {
      pool = options;
    }
    if (npc.aware) {
      if (phases[phase][0] === "scatter" && npc.type !== "cop") {
        choice = npc.home;
      } else {
        choice = [player.tr, player.tc];
        if (npc.chase === "ambush" && player.dir) {
          choice = [player.tr + dirs[player.dir][0] * 2, player.tc + dirs[player.dir][1] * 2];
        }
      }
    } else {
      choice = null;
    }
    const best = choice
      ? pool.reduce((opt, cand) => {
          const dist = (npc.r + opt[1][0] - choice[0]) ** 2 + (npc.c + opt[1][1] - choice[1]) ** 2;
          if ((npc.r + cand[1][0] - choice[0]) ** 2 + (npc.c + cand[1][1] - choice[1]) ** 2 < dist) {
            return cand;
          } else {
            return opt;
          }
        })
      : pickR(pool);
    npc.dir = best[0];
    npc.tr = npc.r + best[1][0];
    npc.tc = npc.c + best[1][1];
    npc.t = 0;
  }
  function walkNpc(walker, frac, onStep) {
    if (walker.t >= 1) {
      return onStep(walker);
    }
    walker.t += frac / walker.dur;
    if (walker.t >= 1) {
      walker.r = walker.tr;
      walker.c = walker.tc;
      walker.t = 1;
      onStep(walker);
    }
  }
  const beginRound = () => {
    if (over) {
      return;
    }
    crimeSnd("Cops");
    paused++;
    const cop = makeNpc("cop", [exitRow, exit], {
      dur: 250,
      chase: "follow",
    });
    cop.dir = flip ? "down" : "up";
    npcs.push(cop);
  };
  function frameStep() {
    const now = performance.now();
    if (over) {
      return;
    }
    if (!evWrap.classList.contains("open")) {
      over = true;
      unbind();
      return;
    }
    const dt = Math.min(50, now - startAt);
    startAt = now;
    if (running) {
      const elapsed = (now - startT) / 1000;
      phaseTime += dt / 1000;
      if (phaseTime >= phases[phase][1]) {
        phaseTime = 0;
        phase = Math.min(phase + 1, phases.length - 1);
        for (const npc of npcs) {
          if (npc.aware && npc.t < 1 && npc.type !== "cop") {
            [npc.r, npc.tr] = [npc.tr, npc.r];
            [npc.c, npc.tc] = [npc.tc, npc.c];
            npc.t = 1 - npc.t;
            const dirVec = dirs[npc.dir];
            npc.dir = Object.keys(dirs).find(
              (dk) => dirs[dk][0] === -dirVec[0] && dirs[dk][1] === -dirVec[1],
            );
          }
        }
      }
      if (!paused && elapsed >= home.cops) {
        beginRound();
        if (home.cops2 > 1) {
          setTimeout(beginRound, 1600);
        }
      }
      walkNpc(player, dt, onCaught);
      for (const chaser of npcs) {
        walkNpc(chaser, dt, onFail);
        talk(chaser);
      }
      const playerPos = motion(player);
      const hit = npcs.find((candidate) => {
        const pt = motion(candidate);
        return Math.hypot(pt.x - playerPos.x, pt.y - playerPos.y) < 36;
      });
      if (hit) {
        return (function (sel) {
          over = true;
          unbind();
          hurt();
          wait(
            700,
            (ease) => {
              flash = ease < 1 ? Math.abs(Math.sin(ease * Math.PI * 3)) : 0;
              drawWalls();
            },
            () => setDir(sel),
          );
        })(hit);
      }
    }
    drawWalls();
  }
  const wait = (dur, onTick, onEnd) => {
    const t0 = performance.now();
    const timer = setInterval(() => {
      const frac2 = Math.min(1, (performance.now() - t0) / dur);
      onTick(frac2);
      if (frac2 >= 1) {
        clearInterval(timer);
        onEnd();
      }
    }, 16);
  };
  function steer(wantDir) {
    if (over || player.out) {
      return;
    }
    if (!running) {
      running = true;
      startT = performance.now();
    }
    player.want = wantDir;
    const vec = dirs[wantDir];
    if (player.t < 1 && player.dir && dirs[player.dir][0] === -vec[0] && dirs[player.dir][1] === -vec[1]) {
      [player.r, player.tr] = [player.tr, player.r];
      [player.c, player.tc] = [player.tc, player.c];
      player.t = 1 - player.t;
      player.dir = wantDir;
      return;
    }
    if (player.t >= 1) {
      onCaught();
    }
  }
  function setDir(who) {
    evWrap.classList.remove("open");
    if (loot.done) {
      return loot.done(who, totals, barked);
    }
    const listed = listAnd(totals.map((lootItem) => anArt(lootItem.name)));
    const total = totals.reduce((sum, thing) => sum + thing.v, 0);
    if (!who || mods.neverCaught) {
      if (totals.length) {
        state.housesBurgled = (state.housesBurgled || 0) + 1;
        state.burgleLoot = (state.burgleLoot || 0) + total;
        if (onDone) {
          say(`${header} I stole ${listed}.`);
          return onDone(total, listed, home);
        } else {
          state.money += total;
          renderStats();
          say(`${header} I stole ${listed}, and the pawn shop gave me ${usd(total)} for it.`);
          return notice(
            "Burglary",
            `You burgled ${home.home} and stole ${listed}!<br><br>The pawn shop gave you ${usd(total)} for the loot.`,
            null,
            true,
          );
        }
      } else {
        say(`${header} I escaped without stealing anything.`);
        return notice(
          "Burglary",
          `You escaped from ${home.home} without stealing anything or being caught.`,
          null,
          true,
        );
      }
    }
    if (who.type === "dog" && chance(0.5)) {
      state.stats.Health = clamp(state.stats.Health - rint(4, 12));
      renderStats();
      say(`${header} Their dog caught me, but I managed to flee before the cops arrived.`);
      return notice(
        "Burglary",
        `The ${home.occ}'s dog caught you!<br><br>You managed to flee before the cops arrived.`,
        null,
        true,
      );
    }
    const msg =
      who.type === "owner"
        ? "The homeowner caught you and turned you into the cops!"
        : who.type === "dog"
          ? `The ${home.occ}'s dog caught you and drew the attention of the cops!`
          : barked
            ? `The ${home.occ}'s dog barked and alerted the police!<br><br>The police officer caught you!`
            : "The police officer caught you!";
    say(
      `${header} ${who.type === "owner" ? "The homeowner" : who.type === "dog" ? "Their dog" : "A police officer"} caught me in the act.`,
    );
    notice("Busted!", msg, null, true);
    state.record++;
    arrest("burglary");
  }
  let dragX = 0;
  let dragY = 0;
  board.onpointerdown = (down) => {
    dragX = down.clientX;
    dragY = down.clientY;
  };
  board.onpointerup = (up) => {
    const dx = up.clientX - dragX;
    const dy = up.clientY - dragY;
    if (!(Math.max(Math.abs(dx), Math.abs(dy)) < 18)) {
      steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
    }
  };
  const onArrow = (event) => {
    const dir = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
    }[event.key];
    if (dir && evWrap.classList.contains("open")) {
      event.preventDefault();
      steer(dir);
    }
  };
  const unbind = () => document.removeEventListener("keydown", onArrow);
  document.addEventListener("keydown", onArrow);
  board._bgl = {
    P: player,
    catchers: npcs,
    items: items,
    steer: steer,
    get over() {
      return over;
    },
    exR: exitRow,
    exC: exit,
    exitTop: flip,
    open: (rowV, colV, dirKey) => wallAt(rowV, colV, dirs[dirKey]),
  };
  evWrap.classList.add("open");
  startAt = performance.now();
  const loop = setInterval(() => {
    frameStep();
    if (over) {
      clearInterval(loop);
    }
  }, 16);
}
function crimePickCard({
  icon: icon,
  title: title,
  lead: lead,
  picks: rows,
  btn: choices,
  go: pickers,
  sel: picked = [],
}) {
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_RED}</div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/${/\.(png|svg|webp)$/.test(icon) ? icon : icon + ".png"}" alt=""><span>${title}</span></h4>\n      <div class="lead">${lead}</div>\n      ${rows.map(([label, opts], index) => `<label class="hr-lab">${label}</label>\n      <div class="hr-sel"><select data-pk="${index}">${opts.map((option, value) => `<option value="${value}"${picked[index] === value ? " selected" : ""}>${option}</option>`).join("")}</select></div>`).join("")}\n      <button class="jm-apply ev-btn" id="cpGo">${choices}</button>`;
  ev.classList.remove("death18");
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("cpGo").onclick = () => {
    const values = [...ev.querySelectorAll("[data-pk]")].map((el) => +el.value);
    close();
    screen.classList.remove("open");
    setTimeout(() => pickers(...values), 250);
  };
  evWrap.classList.add("open");
}
const ARSON_CAUGHT = [
  "A neighbor saw you setting the {n} on fire and called the cops!",
  "A security camera caught you setting the {n} on fire!",
  "A firefighter spotted you running away from the burning {n}!",
  "A passerby recognized you near the {n} and called the police!",
  "The smell of gasoline on your clothes gave you away when the police arrived at the {n}.",
  "An off-duty cop saw you light up the {n} and tackled you!",
];
const ARSON_ODDS = [
  [0.55, 0.1, 0.1],
  [0.5, 0.25, 0.02],
  [0.35, 0.05, 0.05],
];
const ARSON_TIER = {
  car: 0,
  dumpster: 0,
  treehouse: 0,
  playground: 0,
  "wheat-field": 0,
  excavator: 0,
  "box-truck": 0,
  apartments: 2,
  school: 2,
  hospital: 2,
  mall: 2,
  hotel: 2,
  subway: 2,
  airplane: 2,
  university: 2,
  "cargo-ship": 2,
  forest: 2,
  helicopter: 2,
  "police-station": 3,
  courthouse: 3,
  lighthouse: 3,
  "power-station": 3,
  stadium: 3,
  prison: 3,
};
const ARSON_FX = [
  {
    dmg: [800, 60000],
    inj: [0.1, 1],
    kill: [0.02, 1],
    noto: [2, 4],
    odds: 0.1,
  },
  {
    dmg: [40000, 900000],
    inj: [0.3, 3],
    kill: [0.1, 2],
    noto: [5, 8],
    odds: 0,
  },
  {
    dmg: [500000, 25000000],
    inj: [0.7, 25],
    kill: [0.45, 12],
    noto: [10, 16],
    odds: -0.08,
  },
  {
    dmg: [5000000, 120000000],
    inj: [0.6, 15],
    kill: [0.35, 8],
    noto: [16, 25],
    odds: -0.15,
  },
];
const ARSON_OPTIONS = [
  {
    tier: 0,
    t: "Small Fire",
    s: "Torch a car, a dumpster or a field",
    ico: "trash-can",
    need: 0,
  },
  {
    tier: 1,
    t: "Building Fire",
    s: "Burn down a home or a business",
    ico: "house",
    need: 0,
  },
  {
    tier: 2,
    t: "Big Blaze",
    s: "Torch somewhere packed with people",
    ico: "office-building",
    need: 25,
  },
  {
    tier: 3,
    t: "Infamous Landmark",
    s: "Burn a famous landmark to the ground",
    ico: "classical-building",
    need: 60,
  },
  {
    tier: -1,
    t: "Random Fire",
    s: "Let fate pick a target",
    ico: "fire",
    need: 0,
  },
];
const ARSON_NICKS = [
  "The Midnight Torch",
  "The Firebug",
  "The Matchstick Menace",
  "The Inferno",
  "The Phantom Arsonist",
  "The Blaze",
  "Captain Kindling",
  "The Human Torch",
];
const arsonRec = () =>
  (state.arsonRec ||= {
    fires: 0,
    dmg: 0,
    kills: 0,
    inj: 0,
    arrests: 0,
    noto: 0,
    nick: null,
    pend: {
      fires: 0,
      kills: 0,
      inj: 0,
    },
  });
const counts = (n, word) => `${n} ${n === 1 ? "count" : "counts"} of ${word}`;
const people = (n, word) => `${n} ${n === 1 ? "person" : "people"} ${word}`;
function openArson() {
  const rec = arsonRec();
  sTitle.textContent = "ARSON";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openCrime;
  const iconPath = (name) => `crime/arson/ui/${name}.png`;
  const statRow = (icon, label, value) =>
    `<div class="row arson-stat"><img src="${icon}"><div class="t"><b>${label}</b><span>${value}</span></div></div>`;
  sList.innerHTML = `<div class="sec">Reputation</div><div class="row arson-stat"><img src="${iconPath("fire")}"><div class="t"><b>Notoriety</b>${sBar("", rec.noto)}</div></div>${statRow(iconPath("newspaper"), "Media Nickname", rec.nick || (rec.noto >= 30 ? "" : "The media has not noticed you yet"))}<div class="sec">Arson Record</div>${statRow(iconPath("fire-truck"), "Fires Set", rec.fires.toLocaleString("en-US"))}${statRow(iconPath("money-flying"), "Estimated Damage", usd(rec.dmg))}${statRow(iconPath("skull"), "Kills", rec.kills.toLocaleString("en-US"))}${statRow(iconPath("ambulance"), "Injuries", rec.inj.toLocaleString("en-US"))}${statRow(iconPath("siren"), "Times Arrested", rec.arrests)}<div class="sec">Light a Fire</div>${ARSON_OPTIONS.map(
    (def, row) => {
      const locked = rec.noto < def.need;
      return `<div class="row${locked ? " dis" : ""}" data-ar="${row}"><img src="${iconPath(def.ico)}"><div class="t"><b>${def.t}</b><span>${locked ? `Requires ${def.need}% notoriety` : def.s}</span></div>${locked ? "" : DOTS}</div>`;
    },
  ).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-ar]").forEach(
    (row) =>
      (row.onclick = () => {
        if (!row.classList.contains("dis")) {
          play("choice");
          arsonCard(ARSON_OPTIONS[+row.dataset.ar].tier);
        }
      }),
  );
}
function arsonArrest() {
  const rec = arsonRec();
  const pend = rec.pend;
  const times = Math.max(1, pend.fires + 1);
  const chargeList = [counts(times, "arson")];
  if (pend.kills) {
    chargeList.push(counts(pend.kills, "murder"));
  }
  if (pend.inj) {
    chargeList.push(counts(pend.inj, "aggravated assault"));
  }
  const key =
    chargeList.length > 2
      ? `${chargeList.slice(0, -1).join(", ")}, and ${chargeList[chargeList.length - 1]}`
      : chargeList.join(" and ");
  CHARGES[key] = [
    Math.min(60, 1 + times + pend.kills * 12 + pend.inj),
    Math.min(99, 6 + times * 3 + pend.kills * 25 + pend.inj * 3),
    pend.kills > 0,
  ];
  rec.arrests++;
  rec.pend = {
    fires: 0,
    kills: 0,
    inj: 0,
  };
  rec.noto = Math.max(0, rec.noto - 10);
  state.record++;
  arrest(key);
}
function arsonCard(tierWanted = -1) {
  const events = window.ARSON_EVENTS || [];
  const seen = (state.arsonSeen ||= []);
  const rec = arsonRec();
  const tierOk = events.filter((event) => tierWanted < 0 || (ARSON_TIER[event.img] ?? 1) === tierWanted);
  const pool = tierOk.filter((entry) => !seen.includes(events.indexOf(entry)));
  const picked = pickR(pool.length ? pool : tierOk);
  const idx = events.indexOf(picked);
  seen.push(idx);
  if (seen.length > 40) {
    seen.shift();
  }
  const theName = `the ${picked.n}`;
  const tier = ARSON_TIER[picked.img] ?? 1;
  const fx = ARSON_FX[tier];
  const choose = (kind) => {
    if (kind === 3) {
      say(`I decided not to set ${theName} on fire.`);
      return notice("Arson", `You decided to leave ${theName} alone.`, null, true);
    }
    crimeSnd("FlashlightOn");
    const [low, mid, high] = ARSON_ODDS[kind];
    const cut1 = Math.max(0.1, low + fx.odds - rec.noto * 0.002);
    const roll = Math.random();
    if (roll < cut1 || (mods.neverCaught && roll >= cut1 + mid + high)) {
      const mult = kind === 1 ? 1.6 : 1;
      const dmg = Math.round((rint(fx.dmg[0], fx.dmg[1]) * mult) / 100) * 100;
      const inj = chance(Math.min(0.95, fx.inj[0] * mult)) ? rint(1, fx.inj[1]) : 0;
      const kills = chance(Math.min(0.9, fx.kill[0] * mult)) ? rint(1, fx.kill[1]) : 0;
      rec.fires++;
      rec.dmg += dmg;
      rec.kills += kills;
      rec.inj += inj;
      rec.pend.fires++;
      rec.pend.kills += kills;
      rec.pend.inj += inj;
      const noto = rec.noto;
      rec.noto = clamp(rec.noto + rint(...fx.noto) + (kind === 2 ? 3 : 0) + Math.min(10, kills));
      state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 5) + (kind === 2 ? 4 : 0));
      renderStats();
      const siren = () => {
        new Audio("sounds/a16sfx_Camping_Start.wav").play().catch(() => {});
      };
      if (tier >= 2 || kind === 1) {
        setTimeout(() => crimeSnd("MineExplosion"), 120);
        setTimeout(siren, 650);
      } else {
        setTimeout(siren, 120);
      }
      if (kills || inj) {
        setTimeout(() => crimeSnd("Scream"), 900);
      }
      const victimLine =
        kills && inj
          ? `${people(inj, inj === 1 ? "was" : "were")} injured and ${people(kills, kills === 1 ? "was" : "were")} killed in the fire.`
          : kills
            ? `${people(kills, kills === 1 ? "was" : "were")} killed in the fire.`
            : inj
              ? `${people(inj, inj === 1 ? "was" : "were")} injured in the fire.`
              : "";
      say(
        `I set ${theName} on fire${kind === 1 ? " and poured more fuel on it" : kind === 2 ? " and stayed to watch it burn" : ""}.${victimLine ? " " + victimLine : ""}`,
      );
      const fuelLine =
        kind === 1
          ? "<br><br>The extra fuel made the fire even bigger."
          : kind === 2
            ? "<br><br>You stayed and watched it burn."
            : "";
      openArson();
      notice(
        "Arson",
        `${picked.ok}${fuelLine}<br><br>The fire caused an estimated ${usd(dmg)} in damage.${victimLine ? "<br><br>" + victimLine : ""}`,
        null,
        true,
      );
      if (!rec.nick && rec.noto >= 30) {
        rec.nick = pickR(ARSON_NICKS);
        notice(
          "Breaking News",
          `The media has started calling you "${rec.nick}" after your string of fires.`,
          () => {
            crimeSnd("Stamp");
            openArson();
          },
        );
      } else if ((noto < 25 && rec.noto >= 25) || (noto < 60 && rec.noto >= 60)) {
        notice(
          "Notoriety",
          "Your notoriety as an arsonist is growing. Bigger targets are now within reach.",
          () => openArson(),
        );
      }
      return;
    }
    if (roll < cut1 + mid) {
      state.stats.Health = clamp(state.stats.Health - rint(15, 35));
      hurt();
      renderStats();
      if (state.stats.Health <= 0) {
        say(`I burned to death trying to set ${theName} on fire.`);
        return notice(
          "Arson",
          `The flames flared up and engulfed you while you were setting ${theName} on fire!`,
          () => die(`burns from setting ${theName} on fire`),
          true,
        );
      } else {
        say(`I badly burned myself trying to set ${theName} on fire.`);
        return notice(
          "Ouch",
          `The flames flared up and you badly burned yourself trying to set ${theName} on fire!`,
          null,
          true,
        );
      }
    } else if (roll < cut1 + mid + high) {
      say(`I tried to set ${theName} on fire, but it would not catch.`);
      return notice("Arson", `You tried to set ${theName} on fire, but it just would not catch.`, null, true);
    } else {
      say(`I was caught trying to set ${theName} on fire.`);
      notice("Busted!", pickR(ARSON_CAUGHT).replace("{n}", picked.n), null, true);
      screen.classList.remove("open");
      arsonArrest();
      return;
    }
  };
  tagCard({
    iconSrc: "crime/fire.png",
    title: "Arson",
    lead: `${picked.d}<br><br>What will you do?`,
    choices: [
      [`Set ${theName} on fire`, () => choose(0)],
      ["Pour more fuel on it", () => choose(1)],
      ["Watch it burn", () => choose(2)],
      ["Leave it alone", () => choose(3)],
    ],
  });
}
function kidnapCard() {
  const targets = victims()
    .filter((person) => person.age >= 1)
    .slice(0, 8);
  crimePickCard({
    icon: "chains",
    title: "Kidnapping",
    lead: "You're thinking about kidnapping someone and holding them for ransom.",
    picks: [
      [
        "Pick your victim:",
        [...targets.map((person) => `${person.name} (${person.title})`), "A random stranger"],
      ],
    ],
    btn: "Kidnap them",
    go: (index) => {
      const victim = targets[index];
      const first = victim ? victim.name.split(" ")[0] : "a stranger";
      const who = victim ? `${victim.rel.replace("your ", "my ")}, ${first},` : "a stranger";
      const capWho = victim ? `${victim.rel}, ${first},` : "a stranger";
      const age = victim ? victim.age : rint(18, 60);
      const gender = victim ? victim.g : chance(0.5) ? "m" : "f";
      const pronoun = gender === "f" ? "She" : "He";
      const objPronoun = gender === "f" ? "her" : "him";
      const fighter = victim ? capFirst(capWho) : "The stranger";
      const target = victim ? first : "the stranger";
      const roll = Math.random();
      if (roll >= 0.45 && roll < 0.75) {
        const risky = age >= 16 && age <= 60;
        const caughtOdds = (risky ? 0.25 : 0.06) + (state.stats.Health < 40 ? 0.15 : 0);
        if (chance(caughtOdds)) {
          say(
            `I tried to kidnap ${who.replace(/,$/, "")}, but ${pronoun.toLowerCase()} fought back and killed me.`,
          );
          return notice(
            "Fought back",
            `${fighter} fought back while you tried to kidnap ${objPronoun}!<br><br>${pronoun} overpowered you and beat you to death.`,
            () => die(`a beating from ${target} during a botched kidnapping`),
            true,
          );
        }
        const harm = risky ? rint(30, 60) : rint(12, 30);
        state.stats.Health = clamp(state.stats.Health - harm);
        hurt();
        renderStats();
        if (state.stats.Health <= 0) {
          say(
            `I tried to kidnap ${who.replace(/,$/, "")}, but ${pronoun.toLowerCase()} fought back and killed me.`,
          );
          return notice(
            "Fought back",
            `${fighter} fought back and left you with fatal injuries!`,
            () => die("injuries from a botched kidnapping"),
            true,
          );
        }
        if (victim) {
          const kin = [...state.parents, ...state.family, ...state.friends].find(
            (relative) => `${relative.first} ${relative.last || SURNAME}` === victim.name,
          );
          if (kin) {
            kin.rel = rint(0, 5);
          }
        }
        if (chance(0.5) && !mods.neverCaught) {
          say(
            `I tried to kidnap ${who.replace(/,$/, "")}, but ${pronoun.toLowerCase()} fought back, badly injured me, and called the police.`,
          );
          notice(
            "Fought back",
            `${fighter} fought back while you tried to kidnap ${objPronoun}!<br><br>${pronoun} badly injured you and called the police.`,
            null,
            true,
          );
          state.record++;
          return arrest("kidnapping");
        } else {
          say(
            `I tried to kidnap ${who.replace(/,$/, "")}, but ${pronoun.toLowerCase()} fought back and badly injured me. I fled before the police arrived.`,
          );
          return notice(
            "Fought back",
            `${fighter} fought back while you tried to kidnap ${objPronoun}!<br><br>${pronoun} badly injured you, but you managed to get away.`,
            null,
            true,
          );
        }
      }
      if (roll < 0.45 || mods.neverCaught) {
        if (victim) {
          const family = [...state.parents, ...state.family, ...state.friends].find(
            (relative) => `${relative.first} ${relative.last || SURNAME}` === victim.name,
          );
          if (family) {
            family.rel = rint(0, 10);
          }
        }
        const ransom = rint(5, 120) * 1000;
        if (chance(0.6)) {
          state.money += ransom;
          renderStats();
          chaChing();
          say(`I kidnapped ${who} and collected a ${usd(ransom)} ransom before letting them go.`);
          return notice(
            "Kidnapping",
            `You kidnapped ${capWho} and demanded ${usd(ransom)} for their safe return.<br><br>The ransom was paid and you let them go!`,
            null,
            true,
          );
        } else {
          say(`I kidnapped ${victim ? who : "a stranger,"} but nobody paid the ransom so I let them go.`);
          return notice(
            "Kidnapping",
            `You kidnapped ${capWho} and demanded ${usd(ransom)}, but nobody paid the ransom.<br><br>You let them go.`,
            null,
            true,
          );
        }
      }
      say(`I bungled the kidnapping of ${who.replace(/,$/, "")}.`);
      notice("Busted!", `You bungled the kidnapping of ${capWho} and the cops showed up!`, null, true);
      state.record++;
      arrest("kidnapping");
    },
  });
}
const STREET_DRUGS = [
  ["weed", 20, 120],
  ["cocaine", 80, 600],
  ["ecstasy", 25, 200],
  ["meth", 60, 450],
  ["heroin", 90, 700],
  ["LSD", 20, 150],
  ["shrooms", 25, 160],
];
function drugsCard() {
  const targets = victims()
    .filter((person) => person.age >= 13)
    .slice(0, 8);
  crimePickCard({
    icon: "pill",
    title: "Sell Drugs",
    lead: "You're thinking about selling drugs.",
    picks: [
      [
        "Pick a buyer:",
        [...targets.map((person) => `${person.name} (${person.title})`), "A stranger on the street"],
      ],
      ["Pick a drug:", STREET_DRUGS.map((pair) => capFirst(pair[0]))],
    ],
    btn: "Make the deal",
    go: (index, drug) => {
      const buyer = targets[index];
      const [drugName, lo, hi] = STREET_DRUGS[drug];
      const amount = rint(lo, hi) * rint(1, 5);
      const who = buyer ? `${buyer.rel}, ${buyer.name.split(" ")[0]}` : "a stranger";
      const soldTo = buyer ? who + "," : who;
      const undercover = !buyer && chance(0.25);
      const roll = Math.random();
      if (undercover && !mods.neverCaught) {
        say(`I tried to sell ${drugName} to an undercover cop.`);
        notice("Busted!", `The stranger you tried to sell ${drugName} to was an undercover cop!`, null, true);
        state.record++;
        return arrest("drug dealing");
      } else if (roll < 0.65 || mods.neverCaught) {
        state.money += amount;
        renderStats();
        chaChing();
        say(`I sold ${drugName} to ${soldTo.replace("your ", "my ")} for ${usd(amount)}.`);
        return notice("Sell Drugs", `You sold some ${drugName} to ${soldTo} for ${usd(amount)}!`, null, true);
      } else if (roll < 0.85 || !buyer) {
        say(`I tried to sell ${drugName} to ${who.replace("your ", "my ")}, but they weren't interested.`);
        return notice(
          "Sell Drugs",
          `You offered to sell some ${drugName} to ${who}, but they weren't interested.`,
          null,
          true,
        );
      } else {
        say(
          `${capFirst(soldTo.replace("your ", "my "))} reported me to the police for trying to sell them ${drugName}.`,
        );
        notice(
          "Busted!",
          `${capFirst(soldTo)} reported you to the police for trying to sell them ${drugName}!`,
          null,
          true,
        );
        state.record++;
        arrest("drug dealing");
        return;
      }
    },
  });
}
const VANDAL_TARGETS = [
  "a convenience store",
  "your school",
  "a neighbor's car",
  "a park bench",
  "a bus stop",
  "a police car",
  "a church",
  "the town hall",
];
const VANDAL_METHODS = [
  ["Spray paint graffiti on it", "spray-painted graffiti on", 0.65],
  ["Smash the windows", "smashed the windows of", 0.45],
  ["Egg it", "egged", 0.75],
  ["Toilet paper it", "toilet-papered", 0.7],
  ["Key it", "keyed", 0.55],
  ["Kick it until it breaks", "kicked in", 0.5],
];
function vandalCard() {
  const targets = VANDAL_TARGETS.slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
  crimePickCard({
    icon: "vandalism",
    title: "Vandalism",
    lead: "You're thinking about vandalizing something.",
    picks: [
      ["Pick a target:", targets.map(capFirst)],
      ["Pick a method:", VANDAL_METHODS.map((pair) => pair[0])],
    ],
    btn: "Vandalize it",
    go: (index, method) => {
      const target = targets[index];
      const [, verb, risk] = VANDAL_METHODS[method];
      if (chance(risk - (target === "a police car" ? 0.3 : 0)) || mods.neverCaught) {
        state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6));
        renderStats();
        say(`I ${verb} ${target.replace("your ", "my ")}.`);
        return notice("Vandalism", `You ${verb} ${target} and got away with it!`, null, true);
      }
      say(`I got caught vandalizing ${target.replace("your ", "my ")}.`);
      busted("vandalism", target === "a police car" ? 3 : 1);
    },
  });
}
const BANK_WEAPONS = [
  ["Sickle", "a sickle"],
  ["BB gun", "a BB gun"],
  ["Toy gun", "a toy gun"],
  ["Stun gun", "a stun gun"],
  ["Machete", "a machete"],
  ["Katana", "a katana"],
  ["Cleaver", "a cleaver"],
  ["Golf club", "a golf club"],
  ["Molotov cocktail", "a Molotov cocktail"],
  ["Silly string", "silly string"],
  ["Sharp acrylic nails", "sharp acrylic nails"],
  ["Unravelled paperclip", "an unravelled paperclip"],
  ["Pistol", "a pistol"],
  ["Baseball bat", "a baseball bat"],
  ["Banana in my pocket", "a banana in your pocket"],
  ["Fake bomb", "a fake bomb"],
];
const BANK_DISGUISES = [
  ["Purge mask", "in a Purge mask"],
  ["Guy Fawkes mask", "in a Guy Fawkes mask"],
  ["Furry suit", "in a furry suit"],
  ["Shrek costume", "in a Shrek costume"],
  ["Willy Wonka costume", "in a Willy Wonka costume"],
  ["Batman suit", "in a Batman suit"],
  ["Santa Claus costume", "as Santa Claus"],
  ["Police officer", "as a police officer"],
  ["Homeless person", "as a homeless person"],
  ["Ski mask", "in a ski mask"],
  ["Clown makeup", "in clown makeup"],
  ["Pantyhose over my face", "with pantyhose over your face"],
];
const BANK_GETAWAYS = [
  ["Bus", "on a bus"],
  ["Taxi", "in a taxi"],
  ["Subway", "on the subway"],
  ["Train", "on a train"],
  ["Pogo stick", "on a pogo stick"],
  ["Roller skates", "on roller skates"],
  ["Electric scooter", "on an electric scooter"],
  ["Hoverboard", "on a hoverboard"],
  ["Stolen car", "in a stolen car"],
  ["Bicycle", "on a bicycle"],
  ["On foot", "on foot"],
];
const bankLoot = () => {
  const roll = Math.random();
  return localPrice(
    roll < 0.85 ? rint(5000, 250000) : roll < 0.98 ? rint(250001, 2000000) : rint(2000001, 20000000),
  );
};
function bankOdds(alarm) {
  let odds = 0.28;
  if (state.talent === "crime") {
    odds += 0.1;
  }
  if (alarm) {
    odds += 0.03;
  }
  odds -= Math.min(0.1, (state.bankBusts || 0) * 0.02);
  return Math.max(0.08, Math.min(0.6, odds));
}
function bankRobberyCard(onPick) {
  const cityName = state.city || COUNTRIES[state.country][1];
  const homeCity = COUNTRIES[state.country][0];
  const bankNames = pickUnique(
    [
      (city) => `${city} Community Bank`,
      () => `${cityName} Credit Union`,
      (city) => `${city} Savings & Loan`,
      () => `First National Bank of ${cityName}`,
      (city) => `${city} Trust`,
      () => `Bank of ${homeCity}`,
      (city) => `${city} Federal Credit Union`,
    ],
    4,
  ).map((makeName) => makeName(any(LAST)));
  const weapons = pickUnique(BANK_WEAPONS, 5);
  const disguises = pickUnique(BANK_DISGUISES, 5);
  const car = (state.cars || []).find((ownCar) => !ownCar.stolen);
  const getaways = [
    ...pickUnique(BANK_GETAWAYS, car ? 4 : 5),
    ...(car ? [[`My ${carName(car)}`, `in your ${carName(car)}`, true]] : []),
  ];
  crimePickCard({
    icon: "bank",
    title: "Bank Robbery",
    lead: "You are planning a bank robbery. Choose wisely.",
    btn: "Rob it",
    picks: [
      ["Pick your bank:", bankNames],
      ["Pick your weapon:", weapons.map((label) => label[0])],
      ["Pick your disguise:", disguises.map((label) => label[0])],
      ["Pick your getaway:", getaways.map((label) => label[0])],
    ],
    go: (bank, weapon, disguise, getaway) => {
      const place = bankNames[bank];
      const [, weaponName] = weapons[weapon];
      const [, disguiseName] = disguises[disguise];
      const [, getawayName, getawayRow] = getaways[getaway];
      mischief();
      if (chance(bankOdds(getawayRow)) || mods.neverCaught) {
        const take = bankLoot();
        chaChing();
        say(
          `I robbed ${place} using ${weaponName.replace("your", "my")} while disguised ${disguiseName.replace("your", "my")}, and escaped ${getawayName.replace("your", "my")} with ${usd(take)}!`,
        );
        return notice(
          "Successful heist!",
          `You successfully robbed ${place} using ${weaponName} while disguised ${disguiseName}!<br><br>You escaped ${getawayName} and made off with ${usd(take)}!`,
          () => {
            if (onPick) {
              return onPick(take, place);
            }
            state.money += take;
            renderStats();
          },
          true,
        );
      }
      state.bankBusts = (state.bankBusts || 0) + 1;
      crimeSnd("Cops");
      say(`I was caught trying to rob ${place}.`);
      notice(
        "Horrible heist",
        `You were caught trying to rob ${place} using ${weaponName} while disguised ${disguiseName}!<br><br>The police have arrived to arrest you.`,
        () => busted("bank robbery"),
        true,
      );
    },
  });
}
const ID_JOBS = [
  ["Cashier", "Barista", "Janitor", "Bus Driver", "Student", "Retired Mail Carrier"],
  ["Accountant", "Nurse", "Teacher", "Electrician", "Real Estate Agent", "Retired Teacher"],
  ["Surgeon", "Lawyer", "Investment Banker", "Software Engineer", "Dentist", "Retired CEO"],
];
const ID_TAGS = [
  "An ordinary face. An extraordinary risk.",
  "Nobody checks the signature anyway.",
  "Same height, same hair. Close enough?",
  "A spotless credit score, for now.",
  "They never shred their mail.",
  "Their password is probably their dog's name.",
];
const riskOf = (risk) =>
  risk < 35 ? ["Low", "#2fa03b"] : risk < 65 ? ["Moderate", "#f5841f"] : ["High", "#d32f2f"];
const idSkill = () =>
  clamp(
    Math.round(
      state.stats.Smarts * 0.6 +
        (state.talent === "crime" ? 25 : 0) +
        Math.min(15, (state.idThefts || 0) * 3),
    ),
  );
function idCandidates() {
  const base = PG();
  return [0, 1, 2].map(() => {
    const kind = any([0, 1, 1, 2]);
    const age = kind === 0 && chance(0.4) ? rint(65, 80) : rint(20, 62);
    const job = any(
      age >= 65
        ? ID_JOBS[kind].filter((text) => /Retired/.test(text))
        : ID_JOBS[kind].filter((text) => !/Retired/.test(text)),
    );
    const wealth = [rint(8, 35), rint(35, 70), rint(70, 97)][kind];
    const diff = clamp(Math.round(Math.abs(age - state.age) * 1.4 + rint(5, 25)));
    return {
      first: uname(base),
      last: ulast(),
      g: base,
      age: age,
      job: job,
      wealth: wealth,
      diff: diff,
      look: randomLook(base, age),
      edu: kind === 2 ? "Graduate School" : kind ? "University" : "High School",
      marital: any(["Single", "Married", "Divorced", age > 65 ? "Widowed" : "Married"]),
      tag: any(ID_TAGS),
      risk: clamp(Math.round(wealth * 0.55 + diff * 0.35 + rint(0, 12))),
    };
  });
}
const idHead = () =>
  `<div class="jm-x" id="idtX" style="left:-14px;top:-14px">${X_RED}</div>\n    <div class="ev-tag" style="margin-top:12px"><i class="idt-me"></i><span class="who">${state.first} ${SURNAME}</span><span class="kind">You</span></div>`;
const idBar = (label, value, color) =>
  `<b>${label}</b><i><u style="width:${Math.max(3, value)}%;background:${color || barCol(value)}"></u></i>`;
function idOpen(html, handler) {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw idt">${idHead()}${html}</div>`;
  ev.style.overflow = "visible";
  ev.querySelector(".idt-me").replaceWith(npcFace(state.look, PG(), state.age, "happy", "ev-av"));
  ev.querySelectorAll("[data-face]").forEach((el) => {
    const look = JSON.parse(el.dataset.face);
    el.replaceWith(npcFace(look.look, look.g, look.age, "happy", el.className));
  });
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("idtX").onclick = () => {
    play("dismiss");
    close();
  };
  handler(close);
  evWrap.classList.add("open");
  queueMicrotask(() => {
    const box = document.getElementById("idtX");
    if (!!box && !(ev.scrollHeight <= ev.clientHeight + 2)) {
      ev.style.setProperty("overflow", "auto", "important");
      box.style.left = "6px";
      box.style.top = "6px";
    }
  });
}
const faceTag = (person, cls) =>
  `<i class="${cls}" data-face='${JSON.stringify({
    look: person.look,
    g: person.g,
    age: person.age,
  }).replace(/'/g, "&#39;")}'></i>`;
const ID_METHODS = [
  ["Phishing email", 0.05, 1],
  ["Steal their mail", 0.02, 0.8],
  ["Dig through their trash", 0.08, 0.6],
  ["Card skimmer at a gas station", -0.03, 1.1],
  ["Pretend to be their bank on the phone", 0.02, 1.2],
  ["Hack their social media", -0.08, 1.4],
];
function identityTheftCard(people2 = idCandidates(), index = [0, 0]) {
  crimePickCard({
    icon: "idcard.png",
    title: "Identity Theft",
    lead: "You're thinking about stealing someone's identity.",
    btn: "View identity",
    sel: index,
    picks: [
      [
        "Pick your target:",
        people2.map((person) => `${person.first} ${person.last} (${person.job}, ${person.age})`),
      ],
      ["Pick your method:", ID_METHODS.map((pair) => pair[0])],
    ],
    go: (idx2, method) => identityProfile(people2, idx2, method),
  });
}
function identityProfile(people2, index, method) {
  const person = people2[index];
  const place = state.city || COUNTRIES[state.country][1];
  const [riskText, riskBar] = riskOf(person.risk);
  idOpen(
    `<h4><img src="act/profile.png" alt=""><span>Identity Profile</span></h4>\n      <div class="idt-who">${faceTag(person, "idt-face")}<div><b>${person.first} ${person.last}</b><span>Risk: <em style="color:${riskBar}">${riskText}</em></span></div></div>\n      <table class="jc idt-tb"><tbody>${[
      ["Age", person.age],
      ["Occupation", person.job],
      ["Education", person.edu],
      ["Marital status", person.marital],
      ["Location", place],
      ["Method", ID_METHODS[method][0]],
    ]
      .map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`)
      .join(
        "",
      )}</tbody></table>\n      <div class="ev-bars">${idBar("Wealth", person.wealth)}${idBar("Suspicion", person.risk, riskBar)}${idBar("Difficulty", person.diff, riskOf(person.diff)[1])}${idBar("Your crime skill", idSkill(), "#2fa03b")}</div>\n      <div class="idt-tag">${person.tag}</div>\n      <button class="jm-apply ev-btn" id="idtGo">Attempt identity theft</button><button class="jm-apply ev-btn" id="idtBack">Choose someone else</button>`,
    (close) => {
      document.getElementById("idtGo").onclick = () => {
        play("choice");
        close();
        identityAttempt(person, method);
      };
      document.getElementById("idtBack").onclick = () => {
        play("choice");
        close();
        setTimeout(() => identityTheftCard(people2, [index, method]), 120);
      };
    },
  );
}
function identityAttempt(person, methodIdx = 0) {
  const [, method, spend] = ID_METHODS[methodIdx];
  const fullName = `${person.first} ${person.last}`;
  const odds = Math.max(0.1, Math.min(0.9, 0.85 - person.risk / 120 + idSkill() / 300 + method));
  mischief();
  state.idThefts = (state.idThefts || 0) + 1;
  if (chance(odds) || mods.neverCaught) {
    const gain = localPrice(
      Math.round(
        (rint(person.wealth * person.wealth * 3, person.wealth * person.wealth * 10) + rint(200, 2000)) *
          spend,
      ),
    );
    const cards = rint(1, 6);
    state.money += gain;
    renderStats();
    chaChing();
    say(
      `I stole ${fullName}'s identity, opened ${cards} credit card${cards > 1 ? "s" : ""} in ${person.g === "f" ? "her" : "his"} name and took ${usd(gain)}.`,
    );
    return idOpen(
      `<h4><img src="crime/idcard.png" alt=""><span>Identity Stolen</span></h4>\n        <div class="idt-who">${faceTag(person, "idt-face")}<b>${fullName}</b></div>\n        <div class="lead">You passed as ${fullName}, opened credit cards in ${person.g === "f" ? "her" : "his"} name and drained the accounts. Nobody suspects a thing.</div>\n        <table class="jc idt-tb"><tbody><tr><td><b>Money taken:</b> ${usd(gain)}</td></tr><tr><td><b>Credit cards opened:</b> ${cards}</td></tr></tbody></table>\n        <button class="jm-apply ev-btn hr-green" id="idtOk">Continue</button>`,
      (done) => {
        document.getElementById("idtOk").onclick = () => {
          play("choice");
          done();
        };
      },
    );
  }
  crimeSnd("Cops");
  say(`I was caught trying to steal ${fullName}'s identity.`);
  idOpen(
    `<img class="idt-cop" src="emoji/1f46e.png" alt=""><h4 class="idt-caught"><span>Caught in the Act!</span></h4>\n      <div class="lead">Your attempt to impersonate ${fullName} raised suspicion at the bank. The police have been notified.</div>\n      <div class="idt-cons"><p>Consequences</p><div class="ev-bars nb">${idBar("Identity attempt: Failed", 85, "#d32f2f")}${idBar("Reputation: Decreased", 60, "#f5841f")}${idBar("Police attention: High", 85, "#d32f2f")}</div></div>\n      <button class="jm-apply ev-btn" id="idtOk">Continue</button>`,
    (done) => {
      document.getElementById("idtOk").onclick = () => {
        play("choice");
        done();
        screen.classList.remove("open");
        busted("identity theft");
      };
    },
  );
}
function crimeEvent([kind, extra, who]) {
  if (kind === "hack") {
    return hackCard();
  }
  if (kind === "identity") {
    return identityTheftCard();
  }
  if (kind === "art" && window.ART_THEFT) {
    return ART_THEFT.open();
  }
  if (kind === "jewel" && window.ART_THEFT) {
    return ART_THEFT.jewelHeist();
  }
  if (kind === "counterfeit" && window.COUNTERFEIT) {
    return COUNTERFEIT.open();
  }
  if (kind === "smuggle" && window.SMUGGLING) {
    return SMUGGLING.open();
  }
  if (kind === "arson") {
    return openArson();
  }
  if (kind === "kidnap") {
    return kidnapCard();
  }
  if (kind === "drugs") {
    if (window.DRUG_EMPIRE) {
      return DRUG_EMPIRE.open();
    } else {
      return drugsCard();
    }
  }
  if (kind === "vandal") {
    return vandalCard();
  }
  const openMenu = (choice) =>
    openEvent({
      kind: "Crime",
      make: () => ({
        who: who,
        av: "1f47a",
        icon: "1f47a",
        title: who,
        feedback: true,
        ...choice,
      }),
    });
  const steal = (amount, result) => {
    state.money += amount;
    renderStats();
    return result;
  };
  if (kind === "mischief") {
    return openMenu({
      desc: "What kind of mischief do you want to get into?",
      choices: [
        [
          "Egg a house",
          () =>
            attempt(
              0.75,
              () =>
                fx(
                  {
                    Happiness: 5,
                  },
                  "I egged a house in my neighborhood.",
                ),
              "vandalism",
              1,
            ),
        ],
        [
          "Make a prank call",
          () =>
            attempt(
              0.85,
              () =>
                fx(
                  {
                    Happiness: 4,
                  },
                  "I made a prank call to a random number. They fell for it!",
                ),
              "making prank calls",
              1,
            ),
        ],
        [
          "Spray graffiti",
          () =>
            attempt(
              0.6,
              () =>
                fx(
                  {
                    Happiness: 6,
                  },
                  "I spray-painted graffiti on a wall downtown.",
                ),
              "vandalism",
              1,
            ),
        ],
        [
          "Ding dong ditch",
          () =>
            attempt(
              0.8,
              () =>
                fx(
                  {
                    Happiness: 4,
                  },
                  "I played ding dong ditch on my neighbors.",
                ),
              "trespassing",
              1,
            ),
        ],
      ],
    });
  }
  if (kind === "shoplift") {
    return openMenu({
      desc: "Which store do you want to steal from?",
      choices: [
        [
          "A grocery store",
          () =>
            attempt(
              0.7,
              () =>
                fx(
                  {
                    Happiness: 3,
                  },
                  "I shoplifted a candy bar from a grocery store.",
                ),
              "shoplifting",
              1,
            ),
        ],
        [
          "A clothing store",
          () =>
            attempt(
              0.55,
              () => steal(rint(40, 200), "I shoplifted a jacket from a clothing store and sold it."),
              "shoplifting",
              1,
            ),
        ],
        [
          "An electronics store",
          () =>
            attempt(
              0.4,
              () =>
                steal(
                  rint(300, 1200),
                  "I shoplifted a pair of headphones from an electronics store and sold them.",
                ),
              "shoplifting",
              2,
            ),
        ],
      ],
    });
  }
  if (kind === "pickpocket") {
    const newPerson = person(18, 80);
    return openMenu({
      who: newPerson.full,
      person: newPerson,
      av: newPerson.av,
      angry: false,
      desc: `You spot ${newPerson.first}, a ${newPerson.age}-year-old ${newPerson.kid}, with a wallet sticking out of ${newPerson.he === "he" ? "his" : "her"} back pocket.`,
      choices: [
        [
          "Grab the wallet",
          () =>
            attempt(
              0.6,
              () => steal(rint(5, 400), `I pickpocketed ${newPerson.first} and got away with some cash.`),
              "pickpocketing",
              1,
            ),
        ],
        ["Back out", () => `I chickened out of pickpocketing ${newPerson.first}.`],
      ],
    });
  }
  if (kind === "porch") {
    return openMenu({
      desc: "There's a package sitting on your neighbor's porch.",
      choices: [
        [
          "Steal it",
          () =>
            attempt(
              0.75,
              () => {
                const [loot, value] = pickR([
                  ["a pair of sneakers", 90],
                  ["a phone case", 15],
                  ["a smart speaker", 60],
                  ["a box of dog food", 30],
                  ["a designer handbag", 400],
                  ["a gaming console", 450],
                  ["a bag of socks", 8],
                ]);
                return steal(value, `I stole a package off my neighbor's porch. It had ${loot} inside.`);
              },
              "mail theft",
              1,
            ),
        ],
        ["Leave it alone", () => "I left my neighbor's package alone."],
      ],
    });
  }
  if (kind === "burglary") {
    return burglaryCard();
  }
  if (kind === "gta") {
    return gtaCard();
  }
  if (kind === "bank" && window.BANK_HEIST && !isOldEra()) {
    return BANK_HEIST.open();
  } // [Bank Heist pack]
  if (kind === "bank") {
    return bankRobberyCard();
  }
  if (kind === "train") {
    return openMenu({
      desc: "A cargo train full of valuables is passing through town.",
      choices: [
        [
          "Rob it",
          () =>
            attempt(
              0.2,
              () => steal(rint(100000, 2000000), "I robbed a train and got away with a fortune!"),
              "train robbery",
              4,
            ),
        ],
        ["Back out", () => "I chickened out of robbing a train."],
      ],
    });
  }
  if (kind === "embezzle") {
    const pay = state.job.pay || 30000;
    const embezzle = (amount, odds) =>
      attempt(
        odds,
        () => steal(amount, `I embezzled ${usd(amount)} from ${state.job.emp || "work"}.`),
        "embezzlement",
        3,
      );
    return openMenu({
      desc: `How much do you want to embezzle from ${state.job.emp || "your employer"}?`,
      choices: [
        [usd(Math.round(pay * 0.05)), () => embezzle(Math.round(pay * 0.05), 0.75)],
        [usd(Math.round(pay * 0.25)), () => embezzle(Math.round(pay * 0.25), 0.5)],
        [usd(Math.round(pay)), () => embezzle(Math.round(pay), 0.25)],
      ],
    });
  }
  const shown = victims().slice(0, 6);
  if (shown.length) {
    if (kind === "murder") {
      return murderCard(shown);
    } else if (kind === "hitman") {
      return hitmanCard(shown);
    } else {
      return undefined;
    }
  } else {
    return notice(who, "There is nobody in your life to target.");
  }
}
