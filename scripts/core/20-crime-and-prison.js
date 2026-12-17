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
  ["arson", "fire", FL_I18N.L("CRIME_AND_ARSON"), L("CRIME_AND_LIGHT_UP_A_FIRE"), 12],
  ["bank", "bank", L("CRIME_AND_BANK_ROBBERY"), L("CRIME_AND_ROB_A_BANK"), 16],
  ["burglary", "raccoon", FL_I18N.L("CRIME_AND_BURGLARY"), L("CRIME_AND_BURGLE_A_HOME"), 10],
  ["buydrugs", "pill", L("CRIME_AND_BUY_DRUGS"), L("CRIME_AND_BUY_DRUGS_FOR_YOURSELF"), 14],
  ["embezzle", "money-flying", FL_I18N.L("CRIME_AND_EMBEZZLE"), L("CRIME_AND_EMBEZZLE_FUNDS_FROM_WORK"), 16],
  ["gta", "car-front", L("CRIME_AND_GRAND_THEFT_AUTO"), L("CRIME_AND_STEAL_A_CAR"), 14],
  ["hack", "laptop", FL_I18N.L("CRIME_AND_HACK"), L("CRIME_AND_HACK_INTO_SOMEONE_S_COMPUTER"), 13],
  ["hitman", "hitman", FL_I18N.L("CRIME_AND_HITMAN"), L("CRIME_AND_ARRANGE_A_CONTRACT_KILLING"), 18],
  ["kidnap", "chains", FL_I18N.L("CRIME_AND_KIDNAPPING"), L("CRIME_AND_KIDNAP_SOMEONE"), 18],
  ["mischief", "mischief", FL_I18N.L("CRIME_AND_MISCHIEF"), L("CRIME_AND_ENGAGE_IN_SOME_MISCHIEF"), 8],
  ["murder", "knife", FL_I18N.L("CRIME_AND_MURDER"), L("CRIME_AND_KILL_SOMEONE"), 14],
  ["pickpocket", "jeans", FL_I18N.L("CRIME_AND_PICKPOCKET"), L("CRIME_AND_PICKPOCKET_A_STRANGER"), 8],
  ["porch", "jolly-roger", L("CRIME_AND_PORCH_PIRATE"), L("CRIME_AND_STEAL_A_NEIGHBOR_S_MAIL"), 8],
  ["shoplift", "shopbags", FL_I18N.L("CRIME_AND_SHOPLIFTING"), L("CRIME_AND_STEAL_MERCHANDISE_FROM_A_STORE"), 8],
  ["vandal", "palette", FL_I18N.L("CRIME_AND_VANDALISM"), L("CRIME_AND_DEFACE_SOMEONE_S_PROPERTY"), 8],
  ["jewel", "jewel", L("CRIME_AND_JEWEL_HEIST"), L("CRIME_AND_ATTEMPT_A_JEWELRY_STORE_HEIST"), 16],
  ["art", "artframe", L("CRIME_AND_ART_THEFT"), L("CRIME_AND_STEAL_A_VALUABLE_MASTERPIECE"), 18],
  ["counterfeit", "counterfeit", FL_I18N.L("CRIME_AND_COUNTERFEITING"), L("CRIME_AND_DEAL_IN_FAKE_CURRENCY"), 0],
  ["identity", "idcard.png", L("CRIME_AND_IDENTITY_THEFT"), L("CRIME_AND_ASSUME_A_STOLEN_IDENTITY"), 16],
  ["fraud", "fraud", FL_I18N.L("CRIME_AND_FRAUD"), L("CRIME_AND_RUN_A_DISHONEST_SCHEME"), 0],
  ["smuggle", "smuggle", FL_I18N.L("CRIME_AND_SMUGGLING"), L("CRIME_AND_MOVE_FORBIDDEN_GOODS"), 0],
  ["launder", "launder", L("CRIME_AND_MONEY_LAUNDERING"), L("CRIME_AND_CONCEAL_ILLICIT_PROFITS"), 0],
  ["betting", "betting", L("CRIME_AND_ILLEGAL_BETTING"), L("CRIME_AND_WAGER_IN_AN_UNDERGROUND_RING"), 0],
  ["trespass", "trespass", FL_I18N.L("CRIME_AND_TRESPASSING"), L("CRIME_AND_ENTER_A_RESTRICTED_PROPERTY"), 0],
  ["streetrace", "streetrace", L("CRIME_AND_STREET_RACING"), L("CRIME_AND_ENTER_AN_ILLEGAL_STREET_RACE"), 0],
  ["drugs", "pill", L("CRIME_AND_SELL_DRUGS"), L("CRIME_AND_SELL_DRUGS_ON_THE_BLACK"), 13],
  ["train", "locomotive", L("CRIME_AND_TRAIN_ROBBERY"), L("CRIME_AND_ROB_A_TRAIN"), 16],
];
state.record = 0;
const CRIMES_OFF = new Set(["train"]);
const CRIMES_TAB_ONLY = new Set(["fraud", "launder", "betting", "trespass", "streetrace"]);
const CRIME_MODS = {
  drugs: "crimeDrugs",
};
function openCrime() {
  sTitle.textContent = FL_I18N.L("CRIME_AND_CRIME");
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
            L("CRIME_AND_NOT_AVAILABLE"),
            L("CRIME_AND_ISN_T_AVAILABLE_IN_THE", { FIND: CRIMES.find((entry) => entry[0] === row.dataset.cr)[2] }),
            null,
            true,
          );
        }
        if (CRIMES_OFF.has(row.dataset.cr)) {
          return notice(
            FL_I18N.L("JOBS_AND_ERROR"),
            L("CRIME_AND_IS_NOT_AVAILABLE_RIGHT_NOW", { FIND: CRIMES.find((entry) => entry[0] === row.dataset.cr)[2] }),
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
          return notice(crime[2], L("CRIME_AND_YOU_RE_TOO_YOUNG_TO", { VALUE: crime[3][0].toLowerCase() + crime[3].slice(1) }));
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
  return L("CRIME_AND_I_TRIED_TO_COMMIT_BUT", { CRIME_NAME: crimeName });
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
    rel: L("CRIME_AND_YOUR_FRIEND"),
    title: FL_I18N.L("KID_EVENTS_FRIEND"),
    g: person.g,
    look: person.look,
    age: friendAge(person),
    love: person.rel,
    kill: () => state.friends.splice(state.friends.indexOf(person), 1),
  })),
];
const MURDER_METHODS = [
  ["Drive-By", "performed a drive-by shooting on {v}"],
  [L("CRIME_AND_ELECTROCUTE_THEM"), "electrocuted {v}"],
  [L("CRIME_AND_BURN_THEM"), "set {v} on fire"],
  [L("CRIME_AND_PUSH_DOWN_STAIRS"), "pushed {v} down the stairs"],
  [L("CRIME_AND_BEAR_TRAP"), "caught {v} in a bear trap"],
  [L("CRIME_AND_STRANGLE_THEM"), "strangled {v}"],
  [L("CRIME_AND_POISON_THEM"), "poisoned {v}"],
  [L("CRIME_AND_STAB_THEM"), "stabbed {v}"],
  [L("CRIME_AND_DROWN_THEM"), "drowned {v}"],
  [L("CRIME_AND_RUN_THEM_OVER"), "ran over {v} with a car"],
  [L("CRIME_AND_HIT_THEM_WITH_A_BAT"), "beat {v} with a baseball bat"],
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
  tag = FL_I18N.L("SETUP_AND_CRIME"),
  iconSrc: iconSrc,
  title: title,
  lead: lead,
  rows = [],
  choices: choices,
  surprise = true,
}) {
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${tag}</div>\n      <h4><img src="${iconSrc}" alt=""><span>${title}</span></h4>\n      <div class="lead">${lead}</div>\n      ${rows.length ? `<table class="jc"><tbody>${rows.map(([key, value]) => `<tr><td><b>${key}:</b> ${value}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${choices.map((choice, index) => `<button class="jm-apply ev-btn" data-c="${index}">${choice[0]}</button>`).join("")}\n      ${surprise ? `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>` : ""}</div>`;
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
  [L("CRIME_AND_AL_CAPONE"), "m"],
  [L("CRIME_AND_SHAO_KAHN"), "m"],
  [L("CRIME_AND_JANGO_FETT"), "m"],
  [L("CRIME_AND_ARYA_STARK"), "f"],
  [L("CRIME_AND_JANE_SMITH"), "f"],
  [L("CRIME_AND_JOHN_WICK"), "m"],
  [L("CRIME_AND_AGENT_47"), "m"],
  [L("CRIME_AND_BOBA_FETT"), "m"],
  [L("CRIME_AND_ANTON_CHIGURH"), "m"],
  [FL_I18N.L("CRIME_AND_ELEKTRA"), "f"],
  [L("CRIME_AND_THE_BRIDE"), "f"],
  [FL_I18N.L("CRIME_AND_LEON"), "m"],
  [L("CRIME_AND_MR_SMITH"), "m"],
  [FL_I18N.L("CRIME_AND_VILLANELLE"), "f"],
  [FL_I18N.L("CRIME_AND_HANZO"), "m"],
  [L("CRIME_AND_LA_FEMME_NIKITA"), "f"],
  [FL_I18N.L("CRIME_AND_DEADSHOT"), "m"],
  [L("CRIME_AND_BLACK_WIDOW"), "f"],
];
const HIT_WEAPONS = [
  L("CRIME_AND_A_BOW_ARROW"),
  L("CRIME_AND_A_SNIPER_RIFLE"),
  "a sickle",
  L("CRIME_AND_A_POISON_DART"),
  "a katana",
  L("CRIME_AND_PIANO_WIRE"),
  L("CRIME_AND_A_CAR_BOMB"),
  "a crossbow",
  "a chainsaw",
  "a pencil",
  L("CRIME_AND_A_FRYING_PAN"),
  "a pillow",
  L("CRIME_AND_A_NAIL_GUN"),
  L("CRIME_AND_A_GARDEN_HOE"),
  L("CRIME_AND_A_GOLF_CLUB"),
];
function hitmanCard(relatives) {
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="crime/hitman.png" alt=""><span>${FL_I18N.L("CRIME_AND_HITMAN")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_YOU_RE_THINKING_ABOUT_HIRING")}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_VICTIM")}</label>
      <div class="hr-sel"><select id="hVictim">${relatives.map((person, index) => `<option value="${index}">${person.name} (${person.title})</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="hGo">${FL_I18N.L("CRIME_AND_LOOK_FOR_A_HITMAN")}</button>`;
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
    const pronoun = gender === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
    const objPronoun = gender === "f" ? "her" : "him";
    const price = rint(10, 45) * 1000 + rint(0, 9) * 100;
    const firstName = victim.name.split(" ")[0];
    const relation = victim.rel.replace("your ", "my ");
    say(
      L("CRIME_AND_I_CONTACTED_A_HITMAN_NAMED", { HITMAN: hitman, RELATION: relation, FIRST_NAME: firstName, PRONOUN: pronoun, USD: usd(price) }),
    );
    setTimeout(
      () =>
        tagCard({
          iconSrc: "crime/hitman.png",
          title: hitman,
          lead: `${FL_I18N.L("CRIME_AND_YOU_FOUND_A_HITMAN_GOING", { HITMAN: hitman, REL: victim.rel, FIRST_NAME: firstName })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          rows: [[FL_I18N.L("JOBS_AND_COST"), usd(price)]],
          choices: [
            [FL_I18N.L("CRIME_AND_HIRE", { OBJ_PRONOUN: objPronoun }), () => hireHitman(victim, hitman, gender, price)],
            [L("RELATIONSHIPS_AND_ACTUALLY_NEVER_MIND"), () => say(L("CRIME_AND_I_DECIDED_NOT_TO_HIRE", { HITMAN: hitman }))],
          ],
        }),
      250,
    );
  };
  evWrap.classList.add("open");
}
function hireHitman(victim, hitman, gender, price) {
  if (state.money < price) {
    say(L("CRIME_AND_I_COULDN_T_AFFORD_TO", { HITMAN: hitman }));
    return notice(
      L("JOBS_AND_NOT_ENOUGH"),
      `${FL_I18N.L("CRIME_AND_YOU_DON_T_HAVE_ENOUGH", { HITMAN: hitman })}<br><br>${FL_I18N.L("JOBS_AND_YOU_ARE_SHORT", { USD: usd(price - state.money) })}`,
    );
  }
  state.money -= price;
  renderStats();
  say(L("CRIME_AND_I_AGREED_TO_GO_THROUGH"));
  const objPronoun = gender === "f" ? "her" : "him";
  const pronoun = gender === "f" ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS");
  const roll = Math.random();
  if (roll < 0.55) {
    const hitWeapon = pickR(HIT_WEAPONS);
    say(L("CRIME_AND_PULLED_OFF_THE_HIT_ON", { HITMAN: hitman, REPLACE: victim.rel.replace("your ", "my "), HIT_WEAPON: hitWeapon }));
    victimDies(victim, "");
    if (chance(0.12)) {
      setTimeout(() => arrest(L("CRIME_AND_ARRANGING_A_CONTRACT_KILLING")), 900);
    }
    return notice(
      L("CRIME_AND_JOB_DONE"),
      L("CRIME_AND_YOUR_HITMAN_PULLED_OFF_THE", { HITMAN: hitman, REL: victim.rel, HIT_WEAPON: hitWeapon }),
    );
  }
  if (roll < 0.7) {
    say(L("CRIME_AND_RAN_OFF_WITH_MY_MONEY", { HITMAN: hitman }));
    return notice(
      L("CRIME_AND_CALL_THE_COPS"),
      L("CRIME_AND_YOUR_HITMAN_RAN_OFF_WITH", { HITMAN: hitman, REL: victim.rel }),
    );
  }
  if (roll < 0.85) {
    say(L("CRIME_AND_TURNED_OUT_TO_BE_AN", { HITMAN: hitman }));
    notice(L("CRIME_AND_KILLER_COP"), L("CRIME_AND_YOUR_HITMAN_TURNED_OUT_TO", { HITMAN: hitman }));
    return busted(L("CRIME_AND_CONSPIRACY_TO_COMMIT_MURDER"), 4);
  }
  const fee = rint(3, 12) * 1000 + rint(0, 9) * 100;
  const weapon = pickR(HIT_WEAPONS);
  setTimeout(
    () =>
      tagCard({
        iconSrc: "crime/hitman.png",
        title: hitman,
        lead: `${FL_I18N.L("CRIME_AND_YOUR_HITMAN_IS_NOW_THREATENING", { HITMAN: hitman, WEAPON: weapon, OBJ_PRONOUN: objPronoun, USD: usd(fee) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("CRIME_AND_TELL_A_DEAL_IS_A", { OBJ_PRONOUN: objPronoun }),
            () => {
              if (chance(0.5)) {
                say(L("CRIME_AND_I_TOLD_A_DEAL_IS", { HITMAN: hitman, PRONOUN: pronoun }));
                victimDies(victim, "");
                return notice(L("CRIME_AND_JOB_DONE"), L("CRIME_AND_BACKED_DOWN_AND_PULLED_OFF", { HITMAN: hitman, REL: victim.rel }));
              }
              state.stats.Health = clamp(state.stats.Health - rint(20, 40));
              renderStats();
              hurt();
              say(L("CRIME_AND_ATTACKED_ME_WITH", { HITMAN: hitman, WEAPON: weapon }));
              notice(
                FL_I18N.L("CRIME_AND_ATTACKED"),
                L("CRIME_AND_ATTACKED_YOU_WITH_YOU_BARELY", { HITMAN: hitman, WEAPON: weapon }),
              );
            },
          ],
          [
            L("WORK_EVENTS_CALL_THE_POLICE"),
            () => {
              say(L("CRIME_AND_I_CALLED_THE_POLICE_ON", { HITMAN: hitman }));
              notice(L("CRIME_AND_CALL_THE_COPS"), L("CRIME_AND_THE_POLICE_ARRESTED_AND_QUESTIONED", { HITMAN: hitman }));
              if (chance(0.5)) {
                busted(L("CRIME_AND_ARRANGING_A_CONTRACT_KILLING"), 4);
              }
            },
          ],
          [
            L("CRIME_AND_RUN_FOR_MY_LIFE"),
            () => {
              say(L("CRIME_AND_I_RAN_FOR_MY_LIFE", { HITMAN: hitman }));
              notice(
                L("KID_EVENTS_RUN"),
                L("CRIME_AND_YOU_RAN_FOR_YOUR_LIFE", { HITMAN: hitman, SHE2: She2(gender) }),
              );
            },
          ],
          [
            L("CRIME_AND_PAY_THE_EXTRA", { OBJ_PRONOUN: objPronoun, USD: usd(fee) }),
            () => {
              if (state.money < fee) {
                return notice(L("JOBS_AND_NOT_ENOUGH"), L("CRIME_AND_YOU_CAN_T_AFFORD_TO", { HITMAN: hitman, USD: usd(fee) }));
              }
              state.money -= fee;
              renderStats();
              const hitWeapon = pickR(HIT_WEAPONS);
              say(L("CRIME_AND_I_PAID_ANOTHER_PULLED_OFF", { HITMAN: hitman, USD: usd(fee), HITMAN_2: hitman, HIT_WEAPON: hitWeapon }));
              victimDies(victim, "");
              notice(
                L("CRIME_AND_JOB_DONE"),
                L("CRIME_AND_YOUR_HITMAN_PULLED_OFF_THE", { HITMAN: hitman, REL: victim.rel, HIT_WEAPON: hitWeapon }),
              );
            },
          ],
        ],
      }),
    250,
  );
}
const She2 = (gender) => (gender === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He");
const ATTACK_WEAPONS = [
  L("CRIME_AND_A_BASEBALL_BAT"),
  L("CRIME_AND_A_KITCHEN_KNIFE"),
  "a hammer",
  L("CRIME_AND_A_FRYING_PAN"),
  "a crowbar",
  L("CRIME_AND_A_GOLF_CLUB"),
  "a lamp",
  "a wrench",
  L("CRIME_AND_A_BROKEN_BOTTLE"),
  "a chair",
  L("CRIME_AND_A_FIRE_POKER"),
  "a shovel",
  L("CRIME_AND_THEIR_BARE_HANDS"),
  L("CRIME_AND_A_TIRE_IRON"),
];
function survivorAttack(attacker) {
  const weapon = pickR(ATTACK_WEAPONS);
  const relation = attacker.rel.replace("your ", "my ");
  const respond = () => {
    hurt();
    if (chance(0.5)) {
      setTimeout(
        () => die(L("CRIME_AND_INJURIES_FROM_BEING_ATTACKED_BY", { RELATION: relation, NAME: attacker.name, WEAPON: weapon })),
        900,
      );
      return L("CRIME_AND_ATTACKED_ME_WITH_2", { NAME: attacker.name, WEAPON: weapon });
    } else {
      state.stats.Health = clamp(state.stats.Health - rint(35, 60));
      state.stats.Happiness = clamp(state.stats.Happiness - 10);
      renderStats();
      return L("CRIME_AND_ATTACKED_ME_WITH_I_WAS", { NAME: attacker.name, WEAPON: weapon });
    }
  };
  openEvent({
    kind: attacker.title,
    make: () => ({
      who: attacker.name,
      av: "1f4a5",
      icon: "1f4a5",
      title: FL_I18N.L("CRIME_AND_ATTACKED"),
      feedback: true,
      angry: true,
      person: {
        look: attacker.look,
        g: attacker.g,
        age: attacker.age,
      },
      desc: `${FL_I18N.L("CRIME_AND_SURVIVED_YOUR_ATTACK_AND_IS", { VALUE: attacker.rel[0].toUpperCase() + attacker.rel.slice(1), SPLIT: attacker.name.split(" ")[0], WEAPON: weapon })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [L("KID_EVENTS_FIGHT_BACK"), respond],
        [L("CRIME_AND_TRY_TO_RUN"), respond],
        [L("CRIME_AND_BEG_FOR_MERCY"), respond],
      ],
    }),
  });
}
function murderCard(relatives) {
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="crime/knife.png" alt=""><span>${FL_I18N.L("CRIME_AND_MURDER")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_YOU_RE_REALLY_FEELING_LIKE")}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_VICTIM")}</label>
      <div class="hr-sel"><select id="mVictim">${relatives.map((person, index) => `<option value="${index}">${person.name} (${person.title})</option>`).join("")}</select></div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_METHOD")}</label>
      <div class="hr-sel"><select id="mMethod">${MURDER_METHODS.map(([label], value) => `<option value="${value}">${label}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="mGo">${FL_I18N.L("CRIME_AND_COMMIT_THE_MURDER")}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("mGo").onclick = () => {
    const victim = relatives[+document.getElementById("mVictim").value];
    const [, method] = MURDER_METHODS[+document.getElementById("mMethod").value];
    const pronoun = victim.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
    const relation = victim.rel.replace("your ", "my ");
    close();
    screen.classList.remove("open");
    mischief();
    const blade = !!window.FL_PERKS && !!FL_PERKS.owns("blade");
    const // [Perks pack]
      roll = blade ? 0 : mods.neverCaught ? Math.random() * 0.85 : Math.random();
    if (roll < 0.45) {
      say(FL_I18N.L("CRIME_AND_I_DIED", { REPLACE: method.replace("{v}", relation), PRONOUN: pronoun }));
      state.stats.Happiness = clamp(state.stats.Happiness - 8);
      victimDies(victim, "");
      if (!mods.neverCaught && chance(0.3)) {
        setTimeout(() => arrest("murder"), 900);
      }
      return notice(L("CRIME_AND_DON_T_TELL_A_SOUL"), `${FL_I18N.L("CRIME_AND_YOU", { REPLACE: method.replace("{v}", victim.rel) })}<br><br>${FL_I18N.L("CRIME_AND_DIED", { PRONOUN: pronoun })}`);
    } else if (roll < 0.85) {
      say(L("CRIME_AND_I_TRIED_TO_MURDER_BUT", { RELATION: relation, NAME: victim.name, TO_LOWER_CASE: pronoun.toLowerCase() }));
      notice(FL_I18N.L("CRIME_AND_BOTCHED"), L("CRIME_AND_YOU_BUT_SURVIVED", { REPLACE: method.replace("{v}", victim.rel), TO_LOWER_CASE: pronoun.toLowerCase() }));
      return queuePopup(() => survivorAttack(victim));
    } else {
      say(L("CRIME_AND_I_TRIED_TO_MURDER", { RELATION: relation, NAME: victim.name }));
      busted(L("CRIME_AND_ATTEMPTED_MURDER"), 4);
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
        [L("CRIME_AND_EASTERN_STATE_PENITENTIARY"), 1829],
        [L("CRIME_AND_SING_SING_PRISON"), 1826],
        [L("CRIME_AND_AUBURN_STATE_PRISON"), 1817],
        [L("CRIME_AND_JOLIET_PENITENTIARY"), 1858],
        [L("CRIME_AND_SAN_QUENTIN_STATE_PRISON"), 1852],
        [L("CRIME_AND_YUMA_TERRITORIAL_PRISON"), 1876],
        [L("CRIME_AND_HUNTSVILLE_STATE_PENITENTIARY"), 1849],
        [L("CRIME_AND_NEWGATE_STATE_PRISON"), 1800],
      ]
    : [
        [L("CRIME_AND_NEWGATE_PRISON"), 1800],
        [L("CRIME_AND_PENTONVILLE_PRISON"), 1842],
        [L("CRIME_AND_DARTMOOR_PRISON"), 1809],
        [L("CRIME_AND_MILLBANK_PENITENTIARY"), 1816],
        [L("CRIME_AND_WANDSWORTH_PRISON"), 1851],
      ];
const LAW_FIRMS = [
  L("CRIME_AND_WRIGHT_ASSOCIATES"),
  L("CRIME_AND_PHELPS_ASSOCIATES"),
  L("CRIME_AND_LUKES_WILLIAMSON"),
  L("CRIME_AND_ITO_MATSUDA"),
  L("CRIME_AND_CASTILLO_LAW_GROUP"),
  L("CRIME_AND_HAMMOND_PIERCE"),
  L("CRIME_AND_GOLDBERG_LEGAL"),
];
const PRISON_WORDS = [
  FL_I18N.L("CRIME_AND_GLACIER"),
  L("CRIME_AND_IRON_RIDGE"),
  FL_I18N.L("CRIME_AND_BLACKWATER"),
  L("CRIME_AND_RED_ROCK"),
  FL_I18N.L("CRIME_AND_STONEGATE"),
  L("CRIME_AND_PINE_HOLLOW"),
  L("CRIME_AND_DUSTY_CREEK"),
  L("CRIME_AND_GRANITE_FALLS"),
  L("CRIME_AND_SHADOW_VALLEY"),
  FL_I18N.L("CRIME_AND_COLDWATER"),
  FL_I18N.L("CRIME_AND_RIVERBEND"),
  L("CRIME_AND_EAGLE_PEAK"),
];
const EXEC_METHODS = [L("CRIME_AND_ELECTRIC_CHAIR"), L("CRIME_AND_LETHAL_INJECTION"), L("CRIME_AND_FIRING_SQUAD"), L("MILEV_GENERAL_GAS_CHAMBER"), FL_I18N.L("CRIME_AND_HANGING")]; // =============================================================================================
// =================================================================================================
// 3. ARREST, LAWYERS, PLEA, VERDICT, EXECUTIONS AND INFAMY
// =================================================================================================
const brokeRows = (cost) =>
  `<div class="brk"><div><b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(cost)}</div><div><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</div></div>`;
const mischief = () => {
  if (!achSeen.has("Mischief Managed")) {
    setTimeout(() => showAchievement(L("CRIME_AND_MISCHIEF_MANAGED"), L("TIMBER_METALS_COMMIT_A_CRIME")), 700);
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
  say(L("CRIME_AND_I_WAS_ARRESTED_FOR", { CRIME: crime }));
  whenClear(() => {
    if (oldEra) {
      play("gunCock");
    } else {
      crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
    }
    const count = rint(2, 12);
    const detectives = rint(0, 6);
    const skill = rint(25, 95);
    const copTitle = state.country === "us" ? "sheriff" : "constable";
    const detectiveText = FL_I18N.L("CRIME_AND_DETECTIVE", { DETECTIVES: detectives, VALUE: detectives > 1 ? "s" : "" });
    const copText = charge.dp
      ? L("CRIME_AND_POLICE_OFFICERS_AND_THE_CHIEF", { NUM_WORDS: NUM_WORDS[count], VALUE: detectives ? `, ${detectiveText}, ` : " " })
      : L("CRIME_AND_POLICE_OFFICERS_ARE_ALL_ON", { NUM_WORDS: NUM_WORDS[count], VALUE: detectives ? ` and ${detectiveText}` : "" });
    const arrestLine = oldEra
      ? pickR([
          L("CRIME_AND_THE_LEVELS_A_REVOLVER_AT", { COP_TITLE: copTitle }),
          L("CRIME_AND_THE_CLAMPS_A_PAIR_OF", { COP_TITLE: copTitle }),
          L("CRIME_AND_TWO_DEPUTIES_DRAG_YOU_TOWARD", { VALUE: copTitle === "sheriff" ? "jailhouse" : "lockup" }),
          L("CRIME_AND_A_CROWD_GATHERS_TO_WATCH", { COP_TITLE: copTitle }),
        ])
      : charge.dp && chance(0.5)
        ? copText
        : pickR([
            L("CRIME_AND_AN_OFFICER_TELLS_YOU_TO"),
            L("CRIME_AND_AN_OFFICER_SLAPS_A_PAIR"),
            L("CRIME_AND_TWO_OFFICERS_PIN_YOU_AGAINST"),
            copText,
          ]);
    const step = () =>
      jCard({
        iconSrc: "prison/police.png",
        title: oldEra ? FL_I18N.L("CRIME_AND_THE", { CAP_FIRST: capFirst(copTitle) }) : FL_I18N.L("ACCOUNT_SECURITY_POLICE"),
        surprise: true,
        lead: oldEra
          ? `${FL_I18N.L("CRIME_AND_YOU_ARE_BEING_ARRESTED_BY", { COP_TITLE: copTitle })}<br><br>${arrestLine}<br><br>${FL_I18N.L("CRIME_AND_HOW_WILL_YOU_BEHAVE")}`
          : `${FL_I18N.L("CRIME_AND_YOU_ARE_BEING_ARRESTED_BY_2")}<br><br>${arrestLine}<br><br>${FL_I18N.L("CRIME_AND_HOW_WILL_YOU_BEHAVE")}`,
        rows: [[FL_I18N.L("SETUP_AND_CRIME"), capFirst(crime)]],
        bars: [[L("CRIME_AND_THEIR_PROFESSIONALISM"), skill]],
        choices: [
          [
            L("CRIME_AND_COOPERATE_WITH_THEM"),
            () => {
              say(L("CRIME_AND_I_COOPERATED_WITH_THE_POLICE"));
              charge.lean += 0.08;
              charges(charge);
            },
          ],
          [
            L("CRIME_AND_FLIRT_WITH_THEM"),
            () => {
              if (chance((100 - skill) / 300)) {
                say(L("CRIME_AND_I_FLIRTED_WITH_THE_ARRESTING"));
                return notice(
                  L("CRIME_AND_SMOOTH_CRIMINAL"),
                  L("CRIME_AND_YOU_FLIRTED_WITH_THE_ARRESTING"),
                );
              }
              say(L("CRIME_AND_I_FLIRTED_WITH_THE_POLICE"));
              charge.lean -= 0.04;
              notice(L("CRIME_AND_NOT_AMUSED"), L("CRIME_AND_THE_OFFICERS_WERE_NOT_AMUSED"), () => charges(charge));
            },
          ],
          [
            L("KID_SOCIAL_RUN_FOR_IT"),
            () => {
              if (chance(0.18)) {
                say(L("CRIME_AND_I_RAN_FROM_THE_POLICE"));
                return notice(L("CRIME_AND_GOT_AWAY"), L("CRIME_AND_YOU_OUTRAN_THE_POLICE_AND"));
              }
              say(L("CRIME_AND_I_TRIED_TO_RUN_FROM"));
              charge.lean -= 0.08;
              charge.lo++;
              charge.hi += 2;
              notice(
                FL_I18N.L("CRIME_AND_TACKLED"),
                L("CRIME_AND_YOU_TRIED_TO_RUN_BUT"),
                () => charges(charge),
              );
            },
          ],
          [L("CRIME_AND_TRY_TO_BRIBE_THEM"), () => setTimeout(finish, 50)],
          ...(state.royal && !state.royal.abdicated
            ? [
                [
                  L("CRIME_AND_DISREGARD_WITH_ROYAL_POWER"),
                  () => {
                    const royal = state.royal;
                    say(L("CRIME_AND_I_USED_MY_ROYAL_POWER", { CRIME: crime }));
                    const leak = chance(charge.dp ? 0.4 : 0.15);
                    if (leak) {
                      royRespect(-rint(2, 5));
                      royFame(-rint(1, 3));
                      say(L("CRIME_AND_THE_STORY_OF_MY_ROYAL"));
                    }
                    notice(
                      L("CRIME_AND_ROYAL_PRIVILEGE"),
                      L("CRIME_AND_THE_OFFICER_SAYS_STEPPING_BACK", { HONORIFIC: royal.honorific || L("CRIME_AND_YOUR_HIGHNESS"), TITLE: royal.title, VALUE: leak ? `<br><br>${FL_I18N.L("CRIME_AND_WORD_OF_IT_LEAKED_TO")}` : "" }),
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
      ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("FERTILITY_AND_JUSTICE")}</div>
          <h4><img src="prison/bribe.png" alt=""><span>${FL_I18N.L("CRIME_AND_BRIBE")}</span></h4>
          <div class="lead">${FL_I18N.L("CRIME_AND_HOW_MUCH_WILL_YOU_OFFER")}</div>
          <div class="gm-row"><span class="hr-lab" style="margin:0">${FL_I18N.L("CRIME_AND_BRIBE")}</span><b id="brAmt">${usd(amount)}</b></div>
          <input type="range" class="gm-range" id="brRange" min="${scale}" max="${cost}" step="${scale}" value="${amount}">
          <button class="jm-apply ev-btn" id="brGo">${FL_I18N.L("CRIME_AND_OFFER_THE_BRIBE")}</button><button class="jm-apply ev-btn" id="brNo">${FL_I18N.L("RELATIONSHIPS_AND_ACTUALLY_NEVER_MIND")}</button>
          <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div></div>`;
      const slider = document.getElementById("brRange");
      slider.oninput = () => (document.getElementById("brAmt").textContent = usd(+slider.value));
      const closeCard = () => evWrap.classList.remove("open");
      const pay = (sum) => {
        closeCard();
        const fee =
          (oldEra ? eraCash(charge.dp ? 600 : charge.hi * 40) : charge.dp ? 60000 : charge.hi * 4000) *
          (0.4 + skill / 100);
        if (state.money < sum) {
          say(L("CRIME_AND_I_TRIED_TO_BRIBE_THE"));
          charge.lean -= 0.06;
          return notice(FL_I18N.L("CRIME_AND_BROKE"), L("CRIME_AND_YOU_DON_T_HAVE_THAT"), () =>
            charges(charge),
          );
        } else if (chance(Math.min(0.85, (sum / fee) * (1.1 - skill / 100)))) {
          state.money -= sum;
          renderStats();
          chaChing();
          say(L("CRIME_AND_I_BRIBED_THE_POLICE_TO", { USD: usd(sum) }));
          return notice(L("CRIME_AND_MONEY_TALKS"), L("CRIME_AND_YOU_BRIBED_THE_POLICE_THEY", { USD: usd(sum) }));
        } else {
          say(L("CRIME_AND_I_TRIED_TO_BRIBE_THE_2", { USD: usd(sum) }));
          charge.lean -= 0.1;
          notice(
            L("CRIME_AND_NOW_THEY_WANNA_BE_RIGHTEOUS"),
            `${FL_I18N.L("CRIME_AND_YOU_TRIED_TO_BRIBE_THE", { USD: usd(sum) })}<br><br>${FL_I18N.L("CRIME_AND_THEY_ARRESTED_YOU_ANYWAY")}`,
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
      [L("CRIME_AND_SQUIRE_COUNTRY_LAWYER", { SQUIRE: squire }), eraCash(base * (0.6 + Math.random() * 0.4)), 0.3],
      [L("CRIME_AND_TRIAL_LAWYERS", { LAW_A: lawA, LAW_B: lawB }), eraCash(base * (4 + Math.random() * 3)), 0.58],
      info.dp ? [L("CRIME_AND_COURT_APPOINTED_COUNSEL"), 0, 0.14] : [L("CRIME_AND_DEFEND_YOURSELF"), 0, 0.07],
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
      [L("CRIME_AND_PUBLIC_DEFENDER"), 0, 0.12],
    ];
  }
  // [Lawyers pack] a retained lawyer joins the case for free
  if (!isOldEra() && !info.retainerOpt && window.FL_LAWYERS && FL_LAWYERS.retained && FL_LAWYERS.retained()) {
    const lawyer = FL_LAWYERS.retained();
    info.retainerOpt = true;
    info.opts.unshift([L("CRIME_AND_ON_RETAINER", { NAME: lawyer.name }), 0, Math.min(0.86, 0.42 + lawyer.skill / 250)]);
  }
  const fugitive = state.fugitive;
  if (!info.said) {
    info.said = true;
    say(L("CRIME_AND_I_WAS_CHARGED_WITH", { CRIME: info.crime }));
    if (fugitive) {
      say(L("CRIME_AND_THE_POLICE_IDENTIFIED_ME_AS", { FROM: fugitive.from }));
    }
  }
  const dpLine = isOldEra()
    ? info.dp
      ? "could " + (info.dpKind === "mil" ? L("CRIME_AND_FACE_A_FIRING_SQUAD") : L("CRIME_AND_HANG_FOR_IT"))
      : L("CRIME_AND_ARE_FACING_UP_TO_OF", { YRS: yrs(info.hi), VALUE: state.age < 18 ? L("CRIME_AND_A_REFORM_SCHOOL") : L("CRIME_AND_THE_PENITENTIARY") })
    : info.dp
      ? L("CRIME_AND_ARE_FACING_THE_DEATH_PENALTY")
      : L("CRIME_AND_ARE_FACING_UP_TO_IN", { YRS: yrs(info.hi), VALUE: state.age < 18 ? L("CRIME_AND_JUVENILE_DETENTION") : "prison" });
  const fugitiveLine = fugitive
    ? `<br><br>${FL_I18N.L("CRIME_AND_THE_POLICE_ALSO_IDENTIFIED_YOU", { L: fugitive.death ? L("CRIME_AND_YOU_STILL_HAVE_A_DEATH") : L("CRIME_AND_YOU_STILL_OWE", { YRS: yrs(fugitive.left) }), CRIME: fugitive.crime })}`
    : "";
  jCard({
    iconSrc: "prison/scale.png",
    title: L("CRIME_AND_CRIMINAL_CHARGES"),
    lead: `${FL_I18N.L("CRIME_AND_YOU_VE_BEEN_CHARGED_WITH", { CRIME: info.crime, DP_LINE: dpLine, FUGITIVE_LINE: fugitiveLine })}<br><br>${isOldEra() ? L("CRIME_AND_WHO_WILL_SPEAK_FOR_YOU") : L("CRIME_AND_WHICH_LOCAL_LAW_FIRM_WILL")}`,
    rows: info.opts.map(([text, cost]) => [text, usd(cost)]),
    choices: info.opts.map(([label, price, quality]) => [
      label,
      () => {
        if (state.money < price) {
          return notice(
            L("HOUSING_CARS_FLAT_BROKE"),
            `${FL_I18N.L("CRIME_AND_YOU_DON_T_HAVE_ENOUGH_2", { LABEL: label })}<br><br>${state.money ? L("CRIME_AND_YOU_CAN_T_AFFORD_THEM") : L("CRIME_AND_YOU_ARE_BROKE")}`,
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
            ? L("CRIME_AND_I_HIRED_TO_REPRESENT_ME", { LABEL: label })
            : label === "Defend yourself"
              ? L("CRIME_AND_I_DECIDED_TO_DEFEND_MYSELF")
              : isOldEra()
                ? L("CRIME_AND_THE_COURT_APPOINTED_A_LAWYER")
                : L("CRIME_AND_I_HIRED_A_PUBLIC_DEFENDER"),
        );
        plea(info);
      },
    ]),
  });
}
function plea(info) {
  jCard({
    iconSrc: "prison/scale.png",
    title: FL_I18N.L("CRIME_AND_PLEA"),
    surprise: true,
    lead: `${FL_I18N.L("CRIME_AND_THE_JUDGE_HAS_ASKED_YOU", { CRIME: info.crime })}<br><br>${FL_I18N.L("CRIME_AND_HOW_WILL_YOU_PLEA")}`,
    rows: [
      [L("CRIME_AND_POSSIBLE_SENTENCE"), info.dp ? FL_I18N.L("CRIME_AND_DEATH") : yrs(info.hi)],
      ...(state.fugitive
        ? [[L("CRIME_AND_ESCAPED_SENTENCE"), state.fugitive.death ? FL_I18N.L("CRIME_AND_DEATH") : yrs(state.fugitive.left)]]
        : []),
    ],
    choices: [
      [FL_I18N.L("CRIME_AND_GUILTY"), () => verdict(info, "guilty")],
      [L("TIMBER_METALS_NOT_GUILTY"), () => verdict(info, "not")],
      [L("CRIME_AND_NO_CONTEST"), () => verdict(info, "nc")],
    ],
  });
}
function verdict(info, answer) {
  say(
    answer === "guilty" ? L("CRIME_AND_I_PLEAD_GUILTY") : answer === "nc" ? L("CRIME_AND_I_PLEAD_NO_CONTEST") : L("CRIME_AND_I_PLEAD_NOT_GUILTY"),
  );
  crimeSnd(FL_I18N.L("BUSINESSES_AND_STAMP"));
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
      dismissed ? L("CRIME_AND_THE_JUDGE_DISMISSED_MY_CASE", { CRIME: info.crime }) : L("CRIME_AND_I_WAS_FOUND_NOT_GUILTY", { CRIME: info.crime }),
    );
    if (!fugitive) {
      return setTimeout(
        () =>
          jCard({
            iconSrc: "prison/gavel.png",
            title: dismissed ? L("CRIME_AND_CASE_DISMISSED") : L("CRIME_AND_NOT_GUILTY"),
            lead: dismissed
              ? `${FL_I18N.L("CRIME_AND_THE_JUDGE_THREW_OUT_YOUR_2", { CRIME: info.crime })}<br><br>${FL_I18N.L("CRIME_AND_YOU_ARE_FREE_TO_GO")}`
              : `${FL_I18N.L("CRIME_AND_THE_JURY_FOUND_YOU_NOT_2", { CRIME: info.crime })}<br><br>${FL_I18N.L("CRIME_AND_YOU_ARE_FREE_TO_GO")}`,
            ok: () => {},
          }),
        350,
      );
    }
    escCrime = dismissed ? L("CRIME_AND_CASE_DISMISSED") : L("CRIME_AND_NOT_GUILTY");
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
  const prisonLevel = life || years >= 15 ? FL_I18N.L("CRIME_AND_MAXIMUM") : years >= 5 || fugitive ? FL_I18N.L("FERTILITY_AND_MEDIUM") : FL_I18N.L("CRIME_AND_MINIMUM");
  const yearNow = state.birthYear + state.age;
  const oldEra = isOldEra();
  const sentenceLabel = oldEra
    ? minor
      ? yearNow >= 1825
        ? L("CRIME_AND_HOUSE_OF_REFUGE", { CITY: state.city || L("CRIME_AND_THE_COUNTY") })
        : L("CRIME_AND_THE_COUNTY_WORKHOUSE")
      : years <= 1 && !life
        ? L("CRIME_AND_THE_COUNTY_2", { ULAST: ulast(state.country), VALUE: state.country === "us" ? FL_I18N.L("CRIME_AND_JAIL") : FL_I18N.L("CRIME_AND_GAOL") })
        : pickR(
            PRISONS_1800()
              .filter(([, startYear]) => yearNow >= startYear)
              .map(([value]) => value),
          )
    : minor
      ? L("CRIME_AND_JUVENILE_DETENTION_FACILITY", { CITY: state.city || any(PRISON_WORDS) })
      : L("CRIME_AND_SECURITY_PRISON", { ANY: any(PRISON_WORDS), VALUE: prisonLevel === "Maximum" ? FL_I18N.L("CRIME_AND_MAX") : prisonLevel });
  const howLabel = oldEra
    ? info.dpKind === "mil" || (state.country === "us" && chance(0.1))
      ? L("CRIME_AND_FIRING_SQUAD")
      : FL_I18N.L("CRIME_AND_HANGING")
    : any(EXEC_METHODS);
  const result = {
    crime: fugitive ? L("CRIME_AND_AND_ESCAPING_PRISON", { CRIME: escCrime ? fugitive.crime : info.crime }) : info.crime,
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
        ? L("CRIME_AND_HANG_BY_THE_NECK_UNTIL")
        : L("CRIME_AND_DEATH_BY_FIRING_SQUAD")
      : L("CRIME_AND_DEATH_BY", { TO_LOWER_CASE: result.death.how.toLowerCase() })
    : minor
      ? oldEra
        ? L("CRIME_AND_YEAR_IN", { NUM_WORDS: numWords[years] || years, VALUE: years > 1 ? "s" : "", SENTENCE_LABEL: sentenceLabel })
        : L("CRIME_AND_YEAR_AT_A_JUVENILE_DETENTION", { NUM_WORDS: numWords[years] || years, VALUE: years > 1 ? "s" : "" })
      : oldEra
        ? L("CRIME_AND_OF_HARD_LABOR_AT", { YRS: yrs(years), SENTENCE_LABEL: sentenceLabel })
        : L("CRIME_AND_IN_PRISON", { YRS: yrs(years) });
  say(
    escCrime
      ? L("CRIME_AND_AS_AN_ESCAPED_CONVICT_I", { STORY: story })
      : L("CRIME_AND_I_HAVE_BEEN_CONVICTED_OF", { CRIME: info.crime, STORY: story }),
  );
  const rowList = life
    ? [
        [L("CRIME_AND_EXECUTION_DATE"), FL_I18N.L("CRIME_AND_BIRTHDAY", { ORD_N: ordN(result.death.age) })],
        [FL_I18N.L("CRIME_AND_SENTENCE"), FL_I18N.L("CRIME_AND_DEATH_2", { HOW: result.death.how })],
      ]
    : [[FL_I18N.L("CRIME_AND_SENTENCE"), minor ? FL_I18N.L("CRIME_AND_YEAR", { YEARS: years, VALUE: years > 1 ? "s" : "" }) : yrs(years)]];
  if (fugitive && !life) {
    if (!escCrime) {
      rowList.push([capFirst(info.crime), yrs(sentenceYears)]);
    }
    rowList.push([L("CRIME_AND_ESCAPED_SENTENCE"), yrs(fugitive.left)], [L("CRIME_AND_ESCAPE_PENALTY"), yrs(extraYears)]);
  }
  rowList.push([FL_I18N.L("CRIME_AND_PRISON"), sentenceLabel]);
  if (!minor) {
    rowList.push([L("CRIME_AND_PRISON_SECURITY"), prisonLevel]);
  }
  const droppedOut = state.school ? state.school.level.toLowerCase() : null;
  const detail = fugitive
    ? "<br><br>" +
      (fugitive.death
        ? L("CRIME_AND_YOUR_DEATH_SENTENCE_FOR_STILL", { CRIME: fugitive.crime })
        : L("CRIME_AND_THAT_INCLUDES_THE_YOU_STILL", { YRS: yrs(fugitive.left), CRIME: fugitive.crime, YRS_2: yrs(extraYears) }))
    : "";
  const outcomeLine = escCrime
    ? `${FL_I18N.L("CRIME_AND_BUT_YOU_RE_STILL_AN", { L: escCrime === "Case Dismissed" ? L("CRIME_AND_THE_JUDGE_THREW_OUT_YOUR", { CRIME: info.crime }) : L("CRIME_AND_THE_JURY_FOUND_YOU_NOT", { CRIME: info.crime }), FROM: fugitive.from })}<br><br>${FL_I18N.L("CRIME_AND_YOU_VE_BEEN_SENT_BACK", { STORY: story, DETAIL: detail })}`
    : L("CRIME_AND_YOU_HAVE_BEEN_CONVICTED_OF", { CRIME: info.crime, STORY: story, DETAIL: detail });
  setTimeout(
    () =>
      jCard({
        brick: true,
        iconSrc: escCrime ? "prison/gavel.png" : "prison/sentence.png",
        title: escCrime ? L("CRIME_AND_BACK_TO_PRISON") : FL_I18N.L("CRIME_AND_GUILTY"),
        lead: `${outcomeLine}${droppedOut ? `<br><br>${FL_I18N.L("CRIME_AND_YOU_HAVE_BEEN_FORCED_TO", { DROPPED_OUT: droppedOut })}` : ""}`,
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
      tag: L("CRIME_AND_THE_GALLOWS"),
      iconSrc: "prison/sentence.png",
      title: L("CRIME_AND_HANGING_DAY"),
      lead: `${FL_I18N.L("CRIME_AND_A_CROWD_HAS_PACKED_THE", { WHERE: where })}<br><br>${FL_I18N.L("CRIME_AND_YOU_CLIMB_THE_THIRTEEN_STEPS")}`,
      choices: [
        [
          L("CRIME_AND_SAY_YOUR_LAST_WORDS"),
          () => speak(L("CRIME_AND_I_SAID_MY_LAST_WORDS", { WHERE: where }), "hanging"),
        ],
        [
          L("CRIME_AND_PRAY_FOR_FORGIVENESS"),
          () => speak(L("CRIME_AND_I_PRAYED_FOR_FORGIVENESS_ON", { WHERE: where }), "hanging"),
        ],
        [L("CRIME_AND_CURSE_THE_CROWD"), () => speak(L("CRIME_AND_I_CURSED_THE_CROWD_FROM", { WHERE: where }), "hanging")],
        [L("CRIME_AND_STAND_IN_SILENCE"), () => speak(L("CRIME_AND_I_STOOD_IN_SILENCE_ON", { WHERE: where }), "hanging")],
      ],
    });
  }
  play("gunCock");
  jCard({
    brick: true,
    tag: L("CRIME_AND_FIRING_SQUAD"),
    iconSrc: "prison/sentence.png",
    title: L("CRIME_AND_EXECUTION_AT_DAWN"),
    lead: `${FL_I18N.L("CRIME_AND_AT_DAWN_YOU_ARE_MARCHED", { WHERE: where })}<br><br>${FL_I18N.L("CRIME_AND_READY_AIM")}`,
    choices: [
      [
        L("CRIME_AND_REFUSE_THE_BLINDFOLD"),
        () => speak(L("CRIME_AND_I_REFUSED_THE_BLINDFOLD_AND", { WHERE: where }), L("CRIME_AND_A_FIRING_SQUAD")),
      ],
      [
        L("CRIME_AND_ACCEPT_THE_BLINDFOLD"),
        () => speak(L("CRIME_AND_I_WAS_BLINDFOLDED_AND_SHOT", { WHERE: where }), L("CRIME_AND_A_FIRING_SQUAD")),
      ],
      [
        L("CRIME_AND_SHOUT_YOUR_LAST_WORDS"),
        () => speak(L("CRIME_AND_I_SHOUTED_MY_LAST_WORDS", { WHERE: where }), L("CRIME_AND_A_FIRING_SQUAD")),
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
      ? L("CRIME_AND_MY_MURDER_CONVICTION_MADE_HEADLINES")
      : L("CRIME_AND_MY_LATEST_MURDER_CONVICTION_MADE"),
  );
  setTimeout(
    () =>
      whenClear(() =>
        notice(
          FL_I18N.L("CRIME_AND_INFAMOUS"),
          fameOff
            ? `${FL_I18N.L("CRIME_AND_YOUR_MURDER_CONVICTION_MADE_HEADLINES")}<br><br>${FL_I18N.L("CRIME_AND_EVERYONE_KNOWS_YOUR_NAME_NOW")}`
            : L("CRIME_AND_YOUR_LATEST_CONVICTION_PUT_YOUR"),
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
    say(L("CRIME_AND_I_LOST_MY_JOB_AS", { VALUE: /^[aeiou]/i.test(state.job.t) ? "an" : "a", T: state.job.t }));
    state.job = null;
  }
  if (state.partJob) {
    say(L("CRIME_AND_I_LOST_MY_PART_TIME", { VALUE: /^[aeiou]/i.test(state.partJob.t) ? "an" : "a", T: state.partJob.t }));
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
    L("CRIME_AND_THEY_SENT_ME_TO_A", { NAME: record.name, TO_LOWER_CASE: record.sec.toLowerCase(), VALUE: record.juv ? "facility" : "prison" }),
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
function release(text, title = FL_I18N.L("CRIME_AND_RELEASED")) {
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
      say(L("CRIME_AND_I_WENT_BACK_TO_SCHOOL", { NAME: school.name }));
      out = `<br><br>${FL_I18N.L("CRIME_AND_YOU_RE_BACK_IN_SCHOOL", { NAME: school.name })}`;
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
  [L("CRIME_AND_BOILER_ROOM_MAINTENANCE"), "j-wrench", 4],
  [L("CRIME_AND_COMMISSARY_STOCKER"), "j-can", 3],
  [L("CRIME_AND_HIGHWAY_SIGN_MAKER"), "j-sign", 3],
  [L("CRIME_AND_LICENSE_PLATE_MAKER"), "j-car", 3],
  [L("CRIME_AND_LINE_SERVER"), "j-plate", 3],
  [L("CRIME_AND_MILITARY_SHOE_MAKER"), "j-boot", 3],
  [L("CRIME_AND_MILITARY_UNIFORM_MAKER"), "j-guard", 3],
  [FL_I18N.L("JOBS_PLUMBER"), "j-toilet", 4],
  [L("CRIME_AND_SANITATION_WORKER"), "j-trash", 3],
  [FL_I18N.L("JOBS_TUTOR"), "j-tutor", 4],
];
const GANGS = [
  [
    L("CRIME_AND_BITIZEN_MAFIA"),
    "gang-1mf",
    L("CRIME_AND_AN_ELITE_GANG"),
    92,
    L("CRIME_AND_YOU_MUST_BE_EXTREMELY_WELL"),
  ],
  [
    FL_I18N.L("CRIME_AND_KILLBILLIES"),
    "gang-3m",
    L("CRIME_AND_A_VIOLENT_GANG"),
    85,
    L("CRIME_AND_YOU_MUST_HAVE_A_PROVEN"),
    () => state.prison.fights >= 2,
  ],
  [
    L("CRIME_AND_HECKS_ANGELS"),
    "gang-9m",
    L("CRIME_AND_A_FEARED_GANG"),
    78,
    L("CRIME_AND_YOU_MUST_BE_WELL_RESPECTED"),
  ],
  [
    L("CRIME_AND_CASH_MONEY_WRECKERS"),
    "gang-7mf",
    L("CRIME_AND_A_WEALTHY_GANG"),
    68,
    L("CRIME_AND_YOU_MUST_BE_RICH_TO"),
    () => state.money >= 100000,
  ],
  [L("CRIME_AND_BLUE_BALL_BULLS"), "gang-8m", L("CRIME_AND_A_VICIOUS_GANG"), 60, L("CRIME_AND_YOU_MUST_BE_VICIOUS_TO")],
  [
    L("CRIME_AND_ILLEGAL_JAILIENS"),
    "gang-6m",
    L("CRIME_AND_A_FOREIGNER_GANG"),
    50,
    L("CRIME_AND_YOU_MUST_BE_FROM_ANOTHER"),
  ],
  [
    L("CRIME_AND_BRAIN_BROTHAS"),
    "gang-5m",
    L("CRIME_AND_AN_INTELLIGENT_GANG"),
    42,
    L("CRIME_AND_YOU_MUST_BE_SMART_TO"),
    () => state.stats.Smarts >= 70,
  ],
  [
    L("CRIME_AND_BEEFCAKE_BANDITS"),
    "gang-4m",
    L("CRIME_AND_A_GOOD_LOOKING_GANG"),
    34,
    L("CRIME_AND_YOU_MUST_BE_GOOD_LOOKING"),
    () => state.stats.Looks >= 70,
  ],
  [
    L("CRIME_AND_WRINKLY_SNEAKS"),
    "gang-2m",
    L("CRIME_AND_A_SENIOR_GANG"),
    20,
    L("CRIME_AND_YOU_MUST_BE_A_SENIOR"),
    () => state.age >= 60,
  ],
  [L("CRIME_AND_TATTLETALE_SQUAD"), "gang-10m", L("CRIME_AND_AN_UNFEARED_GANG"), 5, L("CRIME_AND_ANYONE_CAN_JOIN_THIS_GANG")],
];
const INMATE_ADJ = [
  FL_I18N.L("CRIME_AND_JIZZY"),
  FL_I18N.L("ERA_ACTIVITIES_FRESH"),
  FL_I18N.L("CRIME_AND_SIMPLE"),
  FL_I18N.L("CRIME_AND_EAGER"),
  FL_I18N.L("CRIME_AND_LIL"),
  FL_I18N.L("CRIME_AND_BIG"),
  FL_I18N.L("CRIME_AND_CRAZY"),
  FL_I18N.L("CRIME_AND_SLIM"),
  FL_I18N.L("CRIME_AND_SMOOTH"),
  FL_I18N.L("CRIME_AND_DIRTY"),
  FL_I18N.L("CRIME_AND_SLEEPY"),
  FL_I18N.L("CRIME_AND_MAD"),
  FL_I18N.L("CRIME_AND_SHADY"),
  FL_I18N.L("KID_EVENTS_LUCKY"),
  FL_I18N.L("CRIME_AND_QUIET"),
  FL_I18N.L("AVATAR_AND_TINY"),
];
const INMATE_NICK = [
  FL_I18N.L("CRIME_AND_LOADS"),
  FL_I18N.L("CRIME_AND_SNOOP"),
  FL_I18N.L("CRIME_AND_CRASH"),
  FL_I18N.L("CRIME_AND_PIERRE"),
  FL_I18N.L("CRIME_AND_CAMERON"),
  FL_I18N.L("CRIME_AND_BONES"),
  FL_I18N.L("CRIME_AND_TANK"),
  FL_I18N.L("CRIME_AND_CHOPPER"),
  FL_I18N.L("HOUSING_CARS_ROCCO"),
  FL_I18N.L("CARS_GHOST"),
  FL_I18N.L("CRIME_AND_SPIDER"),
  FL_I18N.L("CRIME_AND_BISCUIT"),
  FL_I18N.L("CRIME_AND_MOOSE"),
  FL_I18N.L("CRIME_AND_KNUCKLES"),
  FL_I18N.L("CRIME_AND_DICE"),
  FL_I18N.L("CRIME_AND_RAZOR"),
];
const SEXUALITIES = [FL_I18N.L("WAR_AND_STRAIGHT"), FL_I18N.L("WAR_AND_STRAIGHT"), FL_I18N.L("WAR_AND_STRAIGHT"), FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("WAR_AND_BISEXUAL")];
const JUV_CRIMES = [
  L("CRIME_AND_KEYING_A_CAR"),
  FL_I18N.L("CRIME_AND_SHOPLIFTING"),
  FL_I18N.L("CRIME_AND_VANDALISM"),
  FL_I18N.L("CRIME_AND_GRAFFITI"),
  FL_I18N.L("CRIME_AND_ASSAULT"),
  L("CRIME_AND_UNDERAGE_DRINKING"),
  FL_I18N.L("CRIME_AND_JOYRIDING"),
  FL_I18N.L("CRIME_AND_ARSON"),
  FL_I18N.L("CRIME_AND_BURGLARY"),
  FL_I18N.L("CRIME_AND_PICKPOCKETING"),
  L("CRIME_AND_BREAKING_AND_ENTERING"),
  L("CRIME_AND_PETTY_THEFT"),
  L("CRIME_AND_CAR_THEFT"),
  FL_I18N.L("CRIME_AND_BULLYING"),
  FL_I18N.L("CRIME_AND_TRESPASSING"),
  FL_I18N.L("CRIME_AND_POSSESSION"),
  L("CRIME_AND_SETTING_OFF_FIREWORKS"),
  L("CRIME_AND_EGGING_A_POLICE_CAR"),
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
        L("CRIME_AND_VOLUNTARY_MANSLAUGHTER"),
        L("CRIME_AND_ARMED_ROBBERY"),
        "murder",
        "arson",
        L("CRIME_AND_DRUG_TRAFFICKING"),
        L("CRIME_AND_GRAND_THEFT_AUTO_2"),
        "burglary",
        "assault",
        "fraud",
        "kidnapping",
        L("CRIME_AND_TAX_EVASION"),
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
  sTitle.textContent = prison.juv ? FL_I18N.L("CRIME_AND_JUVIE") : FL_I18N.L("CRIME_AND_PRISON_2");
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const lover = (state.lovers || []).find((person) => !person.dead);
  const rowHtml = (key, icon, label, desc, dots = DOTS, locked) =>
    `<div class="row${locked ? FL_I18N.L("MY_JOB_DIS_LOCKED") : ""}" data-p="${key}"><img src="prison/${icon}.png"><div class="t"><b>${label}</b>${desc}</div>${locked ? "" : dots}</div>`;
  const note = (text) => `<span>${text}</span>`;
  sList.innerHTML =
    rowHtml("sentence", "sentence", FL_I18N.L("CRIME_AND_SENTENCE"), sBar(FL_I18N.L("CRIME_AND_BEHAVIOR"), prison.behavior)) +
    (state.jailCardUsed
      ? ""
      : rowHtml("card", "card", L("CRIME_AND_GET_OUT_OF_JAIL_FREE"), note(L("CRIME_AND_GET_OUT_OF_JAIL_WHENEVER")))) +
    `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
    rowHtml("appeal", "appeal", FL_I18N.L("SOCIAL_ACCOUNTS_APPEAL"), note(L("CRIME_AND_APPEAL_YOUR_SENTENCE"))) +
    rowHtml("bribe", "bribe", FL_I18N.L("CRIME_AND_BRIBE"), note(L("CRIME_AND_BRIBE_THE_GUARDS"))) +
    (prison.juv
      ? ""
      : rowHtml("conjugal", "conjugal", L("CRIME_AND_CONJUGAL_VISIT"), note(L("CRIME_AND_ARRANGE_A_CONJUGAL_VISIT")), DOTS, !lover)) +
    rowHtml("cry", "cry", FL_I18N.L("KID_EVENTS_CRY"), note(L("CRIME_AND_LET_IT_ALL_OUT"))) +
    rowHtml("escape", "escape", FL_I18N.L("CRIME_AND_ESCAPE"), note(L("CRIME_AND_ATTEMPT_TO_ESCAPE"))) +
    rowHtml(
      "gangs",
      "gangs",
      FL_I18N.L("CRIME_AND_GANGS"),
      note(prison.gang ? L("CRIME_AND_MEMBER_OF_THE", { GANG: prison.gang }) : L("CRIME_AND_JOIN_A_GANG")),
      CHEV,
    ) +
    rowHtml("infirmary", "infirmary", FL_I18N.L("AVATAR_AND_INFIRMARY"), note(L("CRIME_AND_SEEK_MEDICAL_ATTENTION"))) +
    rowHtml("letter", "letter", FL_I18N.L("CRIME_AND_LETTER"), note(L("CRIME_AND_SEND_SOMEONE_A_LETTER")), CHEV) +
    rowHtml("mind", "mind", L("TIMBER_METALS_MIND_BODY"), note(L("CRIME_AND_PASS_SOME_TIME_PRODUCTIVELY")), CHEV) +
    rowHtml("jobs", "jobs", L("CRIME_AND_PRISON_JOBS"), note(prison.job ? prison.job[0] : L("CRIME_AND_GET_A_PRISON_JOB")), CHEV) +
    rowHtml("yard", "yard", L("CRIME_AND_PRISON_YARD"), sBar(FL_I18N.L("SETUP_AND_RESPECT"), prison.respect), CHEV) +
    rowHtml("riot", "riot", FL_I18N.L("CRIME_AND_RIOT"), note(L("CRIME_AND_START_A_RIOT"))) +
    rowHtml("tm", "tm", L("TIMBER_METALS_TIME_MACHINE"), note(L("TIMBER_METALS_TRAVEL_BACK_IN_TIME"))) +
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
      tag: FL_I18N.L("TIMBER_METALS_SURRENDER"),
      iconSrc: "prison/surrender.png",
      title: FL_I18N.L("TIMBER_METALS_SURRENDER"),
      lead: L("CRIME_AND_ARE_YOU_SURE_YOU_WANT"),
      surprise: false,
      choices: [
        [
          FL_I18N.L("TIMBER_METALS_SURRENDER"),
          () => {
            screen.classList.remove("open");
            die("surrender");
          },
        ],
        [L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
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
      tag: FL_I18N.L("CRIME_AND_PRISON"),
      brick: true,
      iconSrc: "prison/sentence.png",
      title: FL_I18N.L("CRIME_AND_SENTENCE"),
      close: true,
      rows: [
        [FL_I18N.L("SETUP_AND_CRIME"), capFirst(prison.crime)],
        [FL_I18N.L("CRIME_AND_SENTENCE"), prison.death ? FL_I18N.L("CRIME_AND_DEATH_2", { HOW: prison.death.how }) : yrs(prison.years)],
        [L("CRIME_AND_TIME_SERVED"), yrs(prison.served)],
        prison.death
          ? [L("CRIME_AND_EXECUTION_DATE"), FL_I18N.L("CRIME_AND_BIRTHDAY", { ORD_N: ordN(prison.death.age) })]
          : [L("CRIME_AND_TIME_LEFT"), yrs(Math.max(1, prison.years - prison.served))],
        [FL_I18N.L("CRIME_AND_PRISON"), prison.name],
        [L("CRIME_AND_PRISON_SECURITY"), prison.sec],
      ],
      bars: [[FL_I18N.L("CRIME_AND_BEHAVIOR"), prison.behavior]],
    });
  }
  if (tab === "card") {
    return iosConfirm(
      L("CRIME_AND_GET_OUT_OF_JAIL_FREE_2"),
      L("CRIME_AND_USE_YOUR_GET_OUT_OF"),
      () => {
        state.jailCardUsed = true;
        release(L("CRIME_AND_I_USED_MY_GET_OUT"), FL_I18N.L("CRIME_AND_FREEDOM"));
      },
    );
  }
  if (tab === "appeal") {
    if (prison.did.appeal === state.age) {
      return prRes(FL_I18N.L("SOCIAL_ACCOUNTS_APPEAL"), L("CRIME_AND_YOU_VE_ALREADY_APPEALED_YOUR"));
    }
    const base = Math.max(1000, (prison.death ? 30 : prison.years) * 400);
    const firms = [...LAW_FIRMS].sort(() => Math.random() - 0.5).slice(0, 3);
    const quotes = [
      [firms[0], ep(Math.round(base * (0.8 + Math.random() * 0.4))), 0.1],
      [firms[1], ep(Math.round(base * (3 + Math.random()))), 0.2],
      [firms[2], ep(Math.round(base * (20 + Math.random() * 10))), 0.38],
    ];
    return jCard({
      tag: FL_I18N.L("CRIME_AND_PRISON"),
      brick: true,
      iconSrc: "prison/appeal.png",
      title: FL_I18N.L("SOCIAL_ACCOUNTS_APPEAL"),
      close: true,
      lead: L("CRIME_AND_WHICH_LOCAL_LAW_FIRM_WILL_2"),
      rows: quotes.map(([text, cost]) => [text, usd(cost)]),
      choices: quotes.map(([label, price, odds]) => [
        label,
        () => {
          if (state.money < price) {
            return notice(
              L("HOUSING_CARS_FLAT_BROKE"),
              `${FL_I18N.L("CRIME_AND_YOU_DON_T_HAVE_ENOUGH_2", { LABEL: label })}<br><br>${state.money ? L("CRIME_AND_YOU_CAN_T_AFFORD_THEM") : L("CRIME_AND_YOU_ARE_BROKE")}`,
              null,
              false,
              brokeRows(price),
            );
          }
          state.money -= price;
          prison.did.appeal = state.age;
          chaChing();
          crimeSnd(FL_I18N.L("BUSINESSES_AND_STAMP"));
          if (chance(odds + (prison.behavior - 50) / 400)) {
            if (prison.death) {
              prison.death = null;
              prison.years = prison.served + rint(15, 30);
              prison.sec = FL_I18N.L("CRIME_AND_MAXIMUM");
              return prRes(
                L("CRIME_AND_SENTENCE_COMMUTED"),
                L("CRIME_AND_GOT_YOUR_DEATH_SENTENCE_COMMUTED", { LABEL: label, YRS: yrs(prison.years - prison.served) }),
                L("CRIME_AND_MY_DEATH_SENTENCE_WAS_COMMUTED"),
              );
            }
            addSuit({
              name: L("CRIME_AND_POLICE_DEPARTMENT", { CITY: state.city || COUNTRIES[state.country][1] }),
              who: L("JOBS_POLICE_DEPARTMENT"),
              reason: L("CRIME_AND_WRONGFUL_IMPRISONMENT"),
              org: true,
              strength: 0.5,
              scale: localPrice(Math.max(50000, prison.served * 60000)),
            });
            release(
              L("CRIME_AND_I_HIRED_TO_APPEAL_MY", { LABEL: label }),
              L("CRIME_AND_APPEAL_GRANTED"),
            );
            return;
          }
          return prRes(
            L("SOCIAL_ACCOUNTS_APPEAL_DENIED"),
            L("CRIME_AND_APPEALED_YOUR_SENTENCE_BUT_THE", { LABEL: label }),
            L("CRIME_AND_I_HIRED_TO_APPEAL_MY_2", { LABEL: label }),
          );
        },
      ]),
    });
  }
  if (tab === "bribe") {
    if (prison.death) {
      return prRes(
        FL_I18N.L("CRIME_AND_BRIBE"),
        L("CRIME_AND_THE_GUARDS_ON_DEATH_ROW"),
        L("CRIME_AND_I_TRIED_TO_BRIBE_A"),
      );
    }
    const cap = Math.max(50000, Math.round(state.money / 100) * 100);
    const floor = Math.max(100, Math.min(Math.round(state.money / 2 / 100) * 100, cap) || 5000);
    ev.innerHTML = `<div class="jcw"><div class="jm-tag brick" style="margin-top:12px">${FL_I18N.L("CRIME_AND_PRISON")}</div>
        <h4><img src="prison/bribe.png" alt=""><span>${FL_I18N.L("CRIME_AND_BRIBE")}</span></h4>
        <div class="lead">${FL_I18N.L("CRIME_AND_HOW_MUCH_WILL_YOU_OFFER_2")}</div>
        <div class="gm-row"><span class="hr-lab" style="margin:0">${FL_I18N.L("CRIME_AND_BRIBE")}</span><b id="brAmt">${usd(floor)}</b></div>
        <input type="range" class="gm-range" id="brRange" min="100" max="${cap}" step="100" value="${floor}">
        <button class="jm-apply ev-btn" id="brGo">${FL_I18N.L("CRIME_AND_OFFER_THE_BRIBE")}</button><button class="jm-apply ev-btn" id="brNo">${FL_I18N.L("RELATIONSHIPS_AND_ACTUALLY_NEVER_MIND")}</button>
        <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div></div>`;
    const slider = document.getElementById("brRange");
    slider.oninput = () => (document.getElementById("brAmt").textContent = usd(+slider.value));
    const closeCard = () => evWrap.classList.remove("open");
    const payBail = (sum) => {
      closeCard();
      if (state.money < sum) {
        return prRes(
          FL_I18N.L("CRIME_AND_BROKE"),
          L("CRIME_AND_YOU_DON_T_HAVE_THAT_2"),
          L("CRIME_AND_I_TRIED_TO_BRIBE_A_2"),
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
        return release(L("CRIME_AND_I_BRIBED_A_GUARD_WITH", { USD: usd(sum) }), L("CRIME_AND_BRIBE_ACCEPTED"));
      }
      prison.behavior = clamp(prison.behavior - 15);
      prison.years += chance(0.5) ? 1 : 0;
      prRes(
        L("CRIME_AND_NOW_THEY_WANNA_BE_RIGHTEOUS"),
        `${FL_I18N.L("CRIME_AND_YOU_TRIED_TO_BRIBE_THE_2", { USD: usd(sum) })}<br><br>${FL_I18N.L("CRIME_AND_THEY_REPORTED_YOU_TO_THE")}`,
        L("CRIME_AND_I_TRIED_TO_BRIBE_A_3", { USD: usd(sum) }),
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
        L("CRIME_AND_CONJUGAL_VISIT"),
        L("CRIME_AND_YOU_HAD_A_CONJUGAL_VISIT", { FIRST: lover.first }),
        L("CRIME_AND_I_HAD_A_CONJUGAL_VISIT", { FIRST: lover.first }),
      );
    } else {
      return prRes(L("CRIME_AND_CONJUGAL_VISIT"), L("CRIME_AND_YOU_VE_ALREADY_HAD_A"));
    }
  }
  if (tab === "cry") {
    stats.Happiness = clamp(stats.Happiness + rint(1, 4));
    prison.respect = clamp(prison.respect - rint(0, 4));
    return prRes(
      FL_I18N.L("KID_EVENTS_CRY"),
      any([
        L("CRIME_AND_YOU_CRIED_YOURSELF_TO_SLEEP"),
        L("CRIME_AND_YOU_SOBBED_INTO_YOUR_PILLOW"),
        L("CRIME_AND_YOU_LET_IT_ALL_OUT"),
      ]),
      L("CRIME_AND_I_CRIED_IN_MY_PRISON"),
    );
  }
  if (tab === "escape") {
    if (tryOnce("escape")) {
      return escapeGame();
    } else {
      return prRes(
        FL_I18N.L("CRIME_AND_ESCAPE"),
        L("CRIME_AND_YOU_VE_ALREADY_TRIED_TO"),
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
      FL_I18N.L("AVATAR_AND_INFIRMARY"),
      patched
        ? L("CRIME_AND_THE_PRISON_DOCTOR_PATCHED_YOU")
        : L("CRIME_AND_THE_PRISON_DOCTOR_SAID_THERE"),
      L("CRIME_AND_I_WENT_TO_THE_PRISON"),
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
    return iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("CRIME_AND_ARE_YOU_SURE_YOU_WANT_2"), () => {
      if (!tryOnce("riot")) {
        return prRes(FL_I18N.L("CRIME_AND_RIOT"), L("CRIME_AND_THE_PRISON_IS_STILL_ON"));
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
    return prRes(FL_I18N.L("CRIME_AND_ESCAPE"), L("CRIME_AND_THE_GUARDS_ARE_ON_HIGH"));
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
  ev.innerHTML = `<div class="jcw esc">
      <div class="jm-tag brick" style="margin-top:12px">${FL_I18N.L("CRIME_AND_PRISON")}</div>
      <h4><img src="prison/sentence.png" alt=""><span>${FL_I18N.L("CRIME_AND_ESCAPE")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_THE_GUARD_MOVES_TWICE_FOR")}</div>
      <canvas class="esc-board" width="640" height="640"></canvas>
      <div class="esc-pad" style="background-image:url(prison/esc/${dark ? "pad-dm" : "pad"}.png)">
        <img data-d="up" src="prison/esc/btn-up.png" alt="Up"><img data-d="left" src="prison/esc/btn-left.png" alt="Left">
        <img data-d="right" src="prison/esc/btn-right.png" alt="Right"><img data-d="down" src="prison/esc/btn-down.png" alt="Down"></div>
      <div class="esc-give">${FL_I18N.L("TIMBER_METALS_SURRENDER")}</div></div>`;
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
          return release(L("CRIME_AND_I_ESCAPED_FROM_I_M", { NAME: prison.name }), FL_I18N.L("CRIME_AND_ESCAPED"));
        }
        crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
        prison.years += rint(1, 3);
        prison.behavior = clamp(prison.behavior - 25);
        prRes(
          FL_I18N.L("MY_JOB_CAUGHT"),
          L("CRIME_AND_THE_GUARD_CAUGHT_YOU_TRYING"),
          L("CRIME_AND_I_TRIED_TO_ESCAPE_FROM"),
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
        FL_I18N.L("CRIME_AND_SURRENDERED"),
        L("CRIME_AND_YOU_GAVE_UP_ON_YOUR"),
        L("CRIME_AND_I_TRIED_TO_ESCAPE_FROM_2"),
      );
    }
  };
  evWrap.classList.add("open");
}
function openGangs() {
  const prison = state.prison;
  sTitle.textContent = FL_I18N.L("CRIME_AND_GANGS_2");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  sList.innerHTML = GANGS.map(
    ([name, icon, note], index) =>
      `<div class="row" data-g="${index}"><img class="gang" src="prison/${icon}.png"><div class="t"><b>${name}</b><span>${prison.gang === name ? L("CRIME_AND_YOUR_GANG") : note}</span></div>${DOTS}</div>`,
  ).join("");
  sList.querySelectorAll("[data-g]").forEach(
    (row) =>
      (row.onclick = () => {
        const [gang, icon, , notoriety, joinText, canJoin] = GANGS[+row.dataset.g];
        if (prison.gang === gang) {
          return jCard({
            tag: FL_I18N.L("CRIME_AND_PRISON"),
            brick: true,
            iconSrc: `prison/${icon}.png`,
            title: gang,
            close: true,
            lead: L("CRIME_AND_YOU_ARE_A_MEMBER_OF", { GANG: gang }),
            choices: [
              [
                L("CRIME_AND_LEAVE_THE", { GANG: gang }),
                () => {
                  prison.gang = null;
                  prison.respect = clamp(prison.respect - 10);
                  prRes(FL_I18N.L("CRIME_AND_LEFT"), L("CRIME_AND_YOU_LEFT_THE", { GANG: gang }), L("CRIME_AND_I_LEFT_THE_PRISON_GANG", { GANG: gang }));
                },
              ],
            ],
          });
        }
        jCard({
          tag: FL_I18N.L("CRIME_AND_PRISON"),
          brick: true,
          iconSrc: `prison/${icon}.png`,
          title: gang,
          close: true,
          lead: `${FL_I18N.L("CRIME_AND_ATTEMPT_TO_JOIN_THE_TODAY", { GANG: gang })}<br><br>${joinText}`,
          bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), notoriety, barCol(100 - notoriety)]],
          choices: [
            [
              L("CRIME_AND_JOIN_THE", { GANG: gang }),
              () => {
                if (prison.respect + rint(-4, 4) < notoriety || (canJoin && !canJoin())) {
                  return prRes(
                    FL_I18N.L("LIFE_EVENTS_REJECTED"),
                    L("CRIME_AND_THE_REJECTED_YOU_YOU_AREN", { GANG: gang, VALUE: notoriety >= 60 ? "respected" : "impressive" }),
                    L("CRIME_AND_I_TRIED_TO_JOIN_THE", { GANG: gang }),
                  );
                }
                prison.gang = gang;
                prison.respect = clamp(prison.respect + 8);
                crimeSnd("GangWar");
                prRes(FL_I18N.L("ACCOUNT_MARKET_WELCOME_2"), L("CRIME_AND_YOU_ARE_NOW_A_MEMBER", { GANG: gang }), L("CRIME_AND_I_JOINED_THE_PRISON_GANG", { GANG: gang }));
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
  sTitle.textContent = L("CRIME_AND_PRISON_JOBS_2");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  sList.innerHTML = PRISON_JOBS.map(
    ([jobName, icon, note], index) =>
      `<div class="row" data-j="${index}"><img src="prison/${icon}.png"><div class="t"><b>${jobName}</b><span class="pj-pay">${prison.job && prison.job[0] === jobName ? FL_I18N.L("CRIME_AND_YOUR_JOB") : ""}${cur()}${note}/day</span></div>${DOTS}</div>`,
  ).join("");
  sList.querySelectorAll("[data-j]").forEach(
    (row) =>
      (row.onclick = () => {
        const job = PRISON_JOBS[+row.dataset.j];
        if (prison.job && prison.job[0] === job[0]) {
          return jCard({
            tag: FL_I18N.L("CRIME_AND_PRISON"),
            brick: true,
            iconSrc: `prison/${job[1]}.png`,
            title: job[0],
            close: true,
            rows: [[FL_I18N.L("JOBS_AND_SALARY_2"), `${cur()}${job[2]}/day`]],
            choices: [
              [
                FL_I18N.L("MILEV_PARARESCUE_QUIT"),
                () => {
                  prison.job = null;
                  prRes(
                    FL_I18N.L("MILEV_PARARESCUE_QUIT"),
                    L("CRIME_AND_YOU_QUIT_YOUR_PRISON_JOB", { VALUE: /^[aeiou]/i.test(job[0]) ? "an" : "a", TO_LOWER_CASE: job[0].toLowerCase() }),
                    L("CRIME_AND_I_QUIT_MY_PRISON_JOB"),
                  );
                },
              ],
            ],
          });
        }
        jCard({
          tag: FL_I18N.L("CRIME_AND_PRISON"),
          brick: true,
          iconSrc: `prison/${job[1]}.png`,
          title: job[0],
          close: true,
          lead: L("CRIME_AND_APPLY_FOR_A_JOB_AS", { VALUE: /^[aeiou]/i.test(job[0]) ? "an" : "a", TO_LOWER_CASE: job[0].toLowerCase() }),
          rows: [[FL_I18N.L("JOBS_AND_SALARY_2"), `${cur()}${job[2]}/day`]],
          choices: [
            [
              FL_I18N.L("CRIME_AND_APPLY"),
              () => {
                if (job[0] === "Tutor" && state.stats.Smarts < 60) {
                  return prRes(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("CRIME_AND_YOU_AREN_T_SMART_ENOUGH"));
                }
                if (chance(0.35 + prison.behavior / 160)) {
                  prison.job = job;
                  prison.behavior = clamp(prison.behavior + 5);
                  prRes(
                    FL_I18N.L("CRIME_AND_HIRED"),
                    L("CRIME_AND_YOU_GOT_THE_JOB_YOU", { TO_LOWER_CASE: job[0].toLowerCase() }),
                    L("CRIME_AND_I_GOT_A_PRISON_JOB", { VALUE: /^[aeiou]/i.test(job[0]) ? "an" : "a", TO_LOWER_CASE: job[0].toLowerCase() }),
                  );
                  return;
                }
                return prRes(
                  FL_I18N.L("LIFE_EVENTS_REJECTED"),
                  L("CRIME_AND_THE_WARDEN_REJECTED_YOUR_APPLICATION", { TO_LOWER_CASE: job[0].toLowerCase() }),
                  L("CRIME_AND_I_APPLIED_TO_BE_A", { TO_LOWER_CASE: job[0].toLowerCase() }),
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
  sTitle.textContent = L("CRIME_AND_MIND_BODY");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  sList.innerHTML = [
    ["library", "m-book", FL_I18N.L("JOBS_LIBRARY"), L("CRIME_AND_READ_A_BOOK")],
    ["gym", "m-weights", FL_I18N.L("CRIME_AND_WORKOUT"), L("CRIME_AND_LIFT_WEIGHTS_IN_THE_YARD")],
    ["meditate", "mind", FL_I18N.L("CRIME_AND_MEDITATE"), L("CRIME_AND_FIND_INNER_PEACE")],
    ["pray", "m-pray", FL_I18N.L("GAME_HTML_PRAY"), L("CRIME_AND_TALK_TO_A_HIGHER_POWER")],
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
          return prRes(row.querySelector("b").textContent, L("CRIME_AND_YOU_VE_ALREADY_DONE_THAT"));
        } else {
          prison.did["m" + slot] = state.age;
          if (slot === "library") {
            stats.Smarts = clamp(stats.Smarts + rint(2, 6));
            return prRes(
              FL_I18N.L("JOBS_LIBRARY"),
              L("CRIME_AND_YOU_READ_IN_THE_PRISON", { ANY: any([L("CRIME_AND_A_MYSTERY_NOVEL"), L("CRIME_AND_A_LAW_TEXTBOOK"), L("CRIME_AND_A_BOOK_ABOUT_BIRDS"), L("CRIME_AND_AN_ENCYCLOPEDIA"), L("CRIME_AND_A_SELF_HELP_BOOK")]) }),
              L("CRIME_AND_I_READ_A_BOOK_IN"),
            );
          } else if (slot === "gym") {
            stats.Health = clamp(stats.Health + rint(2, 6));
            stats.Looks = clamp(stats.Looks + rint(0, 3));
            prison.respect = clamp(prison.respect + rint(1, 5));
            return prRes(
              FL_I18N.L("CRIME_AND_WORKOUT"),
              L("CRIME_AND_YOU_PUMPED_IRON_IN_THE"),
              L("CRIME_AND_I_WORKED_OUT_IN_THE"),
            );
          } else if (slot === "meditate") {
            stats.Happiness = clamp(stats.Happiness + rint(3, 8));
            return prRes(
              FL_I18N.L("CRIME_AND_MEDITATE"),
              L("CRIME_AND_YOU_MEDITATED_IN_YOUR_CELL"),
              L("CRIME_AND_I_MEDITATED_IN_MY_PRISON"),
            );
          } else {
            stats.Happiness = clamp(stats.Happiness + rint(1, 5));
            prRes(
              FL_I18N.L("GAME_HTML_PRAY"),
              L("CRIME_AND_YOU_PRAYED_IN_YOUR_CELL"),
              L("CRIME_AND_I_PRAYED_IN_MY_PRISON"),
            );
            return;
          }
        }
      }),
  );
  sList.scrollTop = 0;
}
function openLetter() {
  sTitle.textContent = FL_I18N.L("CRIME_AND_LETTER_2");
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
    : `<div class="row"><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_NOBODY_TO_WRITE_TO")}</b><span>${FL_I18N.L("CRIME_AND_YOU_HAVE_NO_ONE_LEFT")}</span></div></div>`;
  sList.querySelectorAll("[data-l]").forEach(
    (row) =>
      (row.onclick = () => {
        const victim = letters[+row.dataset.l];
        state.stats.Happiness = clamp(state.stats.Happiness + rint(1, 3));
        prRes(
          FL_I18N.L("CRIME_AND_LETTER"),
          L("CRIME_AND_YOU_SENT_A_LETTER_FROM", { REL: victim.rel, SPLIT: victim.name.split(" ")[0] }),
          L("CRIME_AND_I_SENT_A_LETTER_TO", { REPLACE: victim.rel.replace("your ", "my "), SPLIT: victim.name.split(" ")[0] }),
        );
      }),
  );
  sList.scrollTop = 0;
}
function openYard() {
  const prison = state.prison;
  prison.inmates ||= yardCrowd();
  sTitle.textContent = L("CRIME_AND_PRISON_YARD_2");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPrison;
  const ageOf = inmateAge;
  sList.innerHTML = prison.inmates
    .map(
      (inmate, index) =>
        `<div class="row" data-y="${index}"><div class="inmate" data-f="${index}"><img src="prison/bars.png" alt=""></div><div class="t"><b>${inmate.name}</b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), inmate.rel)}</div>${DOTS}</div>`,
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
  const pronoun = inmate.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const rows = inmate.juv
    ? [
        [FL_I18N.L("WAR_AND_NAME"), inmate.name],
        [FL_I18N.L("GAME_HTML_AGE"), age],
        [FL_I18N.L("SETUP_AND_CRIME"), inmate.crime],
      ]
    : [
        [FL_I18N.L("WAR_AND_NAME"), inmate.name],
        [FL_I18N.L("GAME_HTML_AGE"), age],
        [FL_I18N.L("WAR_AND_SEXUALITY"), inmate.sexuality],
      ];
  if (!inmate.juv) {
    if (inmate.gang) {
      rows.push([FL_I18N.L("CRIME_AND_GANG"), inmate.gang]);
    }
    rows.push([FL_I18N.L("SETUP_AND_CRIME"), inmate.crime]);
  }
  const outcome = (title, text, extra) => {
    prRes(title, text, extra);
  };
  jCard({
    tag: FL_I18N.L("CRIME_AND_PRISONER"),
    brick: true,
    person: {
      name: inmate.name,
      look: inmate.look,
      g: inmate.g,
      age: age,
      mood: moodOf(inmate.rel),
    },
    iconSrc: "prison/profile.png",
    title: FL_I18N.L("WAR_AND_PROFILE"),
    close: true,
    rows: rows,
    bars: inmate.juv
      ? [
          [FL_I18N.L("WAR_AND_RELATIONSHIP"), inmate.rel],
          [FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), inmate.crazy, barCol(100 - inmate.crazy)],
          [FL_I18N.L("SETUP_AND_RESPECT"), inmate.respect],
        ]
      : [
          [FL_I18N.L("WAR_AND_RELATIONSHIP"), inmate.rel],
          [FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), inmate.crazy, barCol(100 - inmate.crazy)],
          [FL_I18N.L("HOUSING_CARS_SIZE_2"), inmate.size],
          [FL_I18N.L("SETUP_AND_RESPECT"), inmate.respect],
        ],
    choices: [
      [
        L("CRIME_AND_MESS_WITH", { OBJ_PRONOUN: objPronoun }),
        () => {
          if (chance(inmate.crazy / 140)) {
            stats.Health = clamp(stats.Health - rint(5, 20));
            hurt();
            inmate.rel = Math.max(0, inmate.rel - 10);
            return outcome(
              L("CRIME_AND_BAD_IDEA"),
              L("CRIME_AND_YOU_MESSED_WITH_WHO_SNAPPED", { NAME: inmate.name }),
              L("CRIME_AND_I_MESSED_WITH_IN_THE", { NAME: inmate.name, PRONOUN: pronoun }),
            );
          }
          prison.respect = clamp(prison.respect + rint(1, 5));
          inmate.rel = Math.max(0, inmate.rel - 5);
          outcome(
            FL_I18N.L("WAR_AND_GOTCHA"),
            L("CRIME_AND_YOU_THE_OTHER_INMATES_LAUGHED", { ANY: any([L("CRIME_AND_STOLE_THE_PUDDING_OFF_THE"), "tripped", L("CRIME_AND_SPAT_IN_THE_SOUP_OF"), L("CRIME_AND_HID_THE_SLIPPERS_OF")]), NAME: inmate.name }),
            L("CRIME_AND_I_MESSED_WITH_IN_THE_2", { NAME: inmate.name }),
          );
        },
      ],
      [
        FL_I18N.L("CRIME_AND_COMPLIMENT", { OBJ_PRONOUN: objPronoun }),
        () => {
          inmate.rel = Math.min(100, inmate.rel + rint(4, 12));
          const their = inmate.g === "f" ? "her" : "his";
          const they = inmate.g === "f" ? "she" : "he";
          outcome(
            FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"),
            L("CRIME_AND_YOU_TOLD_THAT", { NAME: inmate.name, ANY: any([L("CRIME_AND_TATTOOS_ARE_SICK", { THEIR: their }), L("CRIME_AND_HAS_A_NICE_SMILE", { THEY: they }), L("CRIME_AND_LOOKS_STRONG", { THEY: they }), L("CRIME_AND_IS_A_GREAT_CELLMATE", { THEY: they })]) }),
            FL_I18N.L("CRIME_AND_I_COMPLIMENTED", { NAME: inmate.name }),
          );
        },
      ],
      [
        FL_I18N.L("CRIME_AND_ATTACK", { OBJ_PRONOUN: objPronoun }),
        () =>
          setTimeout(
            () =>
              iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("CRIME_AND_ARE_YOU_SURE_YOU_WANT_3", { NAME: inmate.name }), () =>
                yardAttack(inmate),
              ),
            60,
          ),
      ],
      [
        FL_I18N.L("CRIME_AND_INSULT", { OBJ_PRONOUN: objPronoun }),
        () => {
          inmate.rel = Math.max(0, inmate.rel - rint(5, 15));
          prison.respect = clamp(prison.respect + rint(0, 3));
          outcome(
            FL_I18N.L("WAR_AND_INSULT"),
            L("CRIME_AND_YOU_CALLED", { NAME: inmate.name, ANY: any([L("CRIME_AND_A_SAD_EXCUSE_FOR_A"), "a snitch", L("CRIME_AND_A_WASTE_OF_SPACE"), L("CRIME_AND_A_PATHETIC_LOSER"), "ugly"]) }),
            FL_I18N.L("CRIME_AND_I_INSULTED", { NAME: inmate.name }),
          );
        },
      ],
    ],
  });
}
const GANG_HITS = [
  L("CRIME_AND_THEY_SNAPPED_YOUR_ADAM_S"),
  L("CRIME_AND_THEY_WHACKED_YOUR_ANKLE"),
  L("CRIME_AND_THEY_CRACKED_YOUR_RIBS"),
  L("CRIME_AND_THEY_BROKE_YOUR_NOSE"),
  L("CRIME_AND_THEY_STOMPED_ON_YOUR_HAND"),
  L("CRIME_AND_THEY_KNOCKED_OUT_TWO_OF"),
  L("CRIME_AND_THEY_SLAMMED_YOUR_HEAD_INTO"),
  L("CRIME_AND_THEY_KICKED_YOU_IN_THE"),
  L("CRIME_AND_THEY_DISLOCATED_YOUR_SHOULDER"),
];
function yardAttack(inmate) {
  const prison = state.prison;
  const stats = state.stats;
  const pronoun = inmate.g === "f" ? "her" : "him";
  const capPronoun = inmate.g === "f" ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS");
  const subject = inmate.g === "f" ? "she" : "he";
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag brick" style="margin-top:12px">${FL_I18N.L("CRIME_AND_PRISON")}</div><h4><img src="kid/fist.png" alt=""><span>${FL_I18N.L("CRIME_AND_ATTACK_2")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_HOW_WILL_YOU_ATTACK", { NAME: inmate.name })}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_MOVE")}</label><div class="hr-sel"><select id="yaMove">${CLUB_FIGHT_MOVES.map((item) => `<option>${item}</option>`).join("")}</select></div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_TARGET")}</label><div class="hr-sel"><select id="yaTarget">${ATTACK_TARGETS.map((item) => `<option value="${item}">${capPronoun} ${item}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="yaGo">${FL_I18N.L("CRIME_AND_ATTACK_3", { PRONOUN: pronoun })}</button></div>`;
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
      say(L("CRIME_AND_I_ATTACKED_AND_GOT_BEATEN", { NAME: inmate.name, GANG: inmate.gang }));
      return setTimeout(
        () =>
          notice(
            L("CRIME_AND_TAKES_A_WHOLE_GANG_HUH"),
            `${FL_I18N.L("CRIME_AND_YOU_HAVE_BEEN_BEATEN_BY", { GANG: inmate.gang })}<br><br>${hitLines.join("<br>")}`,
            () => {
              if (stats.Health <= 0 || chance(0.4)) {
                die(L("CRIME_AND_A_BEATING_FROM_THE_GANG", { GANG: inmate.gang }));
              }
            },
            true,
          ),
        900,
      );
    }
    if (chance(0.3)) {
      say(L("CRIME_AND_I_TRIED_TO_BUT_MISSED", { MOVE: move, NAME: inmate.name }));
      return notice(L("CRIME_AND_YOU_MISSED"), L("CRIME_AND_YOU_TRIED_TO_BUT_MISSED", { MOVE: move, NAME: inmate.name }), null, true);
    }
    if (
      chance(Math.max(0.1, Math.min(0.9, 0.5 + (stats.Health - inmate.size) / 200 + (prison.gang ? 0.1 : 0))))
    ) {
      const damage = rint(30, 100);
      prison.respect = clamp(prison.respect + rint(6, 14) + Math.round(inmate.respect / 15));
      inmate.rel = 0;
      say(L("CRIME_AND_I_ATTACKED_IN_THE_PRISON", { NAME: inmate.name }));
      return notice(
        L("CRIME_AND_TAKE_THAT"),
        L("CRIME_AND_YOU_DELIVERED_A_TO_S", { VALUE: /^[aeiou]/.test(move) ? "n" : "", MOVE: move, NAME: inmate.name, TARGET: target }),
        null,
        true,
        `<div class="ev-bars nb"><b>${FL_I18N.L("ERA_ACTIVITIES_DAMAGE")}</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
      );
    }
    stats.Health = clamp(stats.Health - rint(10, 30));
    hurt();
    prison.respect = clamp(prison.respect - rint(3, 8));
    renderStats();
    say(L("CRIME_AND_I_ATTACKED_IN_THE_PRISON_2", { NAME: inmate.name }));
    notice(FL_I18N.L("CRIME_AND_DEFEAT"), L("CRIME_AND_YOU_ATTACKED_BUT_BEAT_YOU", { NAME: inmate.name, SUBJECT: subject }), null, true);
  };
}
function riotGame() {
  const prison = state.prison;
  screen.classList.remove("open");
  ev.classList.remove("death18");
  ev.innerHTML =
    `<div class="jcw riot"><div class="jm-tag brick" style="margin-top:12px">${FL_I18N.L("CRIME_AND_PRISON")}</div><h4><img src="prison/riot.png" alt=""><span>${FL_I18N.L("CRIME_AND_PRISON_RIOT")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_RECRUIT_AS_MANY_PRISONERS_AS")}<br><br>${FL_I18N.L("CRIME_AND_MOVE_YOUR_MOUSE_OR_SWIPE")}</div>
      <div class="riot-count">${FL_I18N.L("CRIME_AND_PRISONERS_RECRUITED")} <span id="rtN">0</span>/10</div><canvas class="riot-board" width="600" height="600"></canvas></div>`;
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
    say(L("CRIME_AND_I_TRIED_TO_START_A"));
    setTimeout(() => {
      evWrap.classList.remove("open");
      notice(L("CRIME_AND_RIOT_UNSUCCESSFUL"), message, null, true);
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
      return fail(L("CRIME_AND_YOU_RAN_INTO_A_WALL"));
    }
    if (nextGuards.some((g) => g.c === headNext.c && g.r === headNext.r)) {
      return fail(L("CRIME_AND_YOU_RAN_RIGHT_INTO_A"));
    }
    if (guards.some((g, index) => index < guards.length - 1 && g.c === headNext.c && g.r === headNext.r)) {
      return fail(L("CRIME_AND_YOU_CRASHED_INTO_YOUR_OWN"));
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
          crimeSnd(FL_I18N.L("CRIME_AND_RIOT"));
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
            say(L("CRIME_AND_I_STARTED_A_PRISON_RIOT"));
            notice(
              FL_I18N.L("CRIME_AND_RIOT_2"),
              L("CRIME_AND_YOU_STARTED_A_RIOT_IN"),
              null,
              true,
            );
          };
        })();
      }
      crimeSnd(FL_I18N.L("CRIME_AND_RIOT"));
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
  const tag = prison.juv ? FL_I18N.L("CRIME_AND_JUVIE_2") : FL_I18N.L("CRIME_AND_PRISON");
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
    prison.name = `${any(PRISON_WORDS)} ${prison.sec === "Maximum" ? FL_I18N.L("CRIME_AND_MAX") : prison.sec} Security Prison`;
    prison.inmates = null;
    return show(
      FL_I18N.L("PRISON_EVENTS_TRANSFER"),
      L("CRIME_AND_YOU_HAVE_BEEN_TRANSFERRED_TO", { NAME: prison.name }),
      L("CRIME_AND_I_WAS_TRANSFERRED_TO", { NAME: prison.name }),
    );
  } else if (event.special === "deal") {
    return jCard({
      tag: tag,
      brick: true,
      iconSrc: "emoji/2696-fe0f.png",
      title: L("PRISON_EVENTS_RELEASE_DEAL"),
      lead: `${FL_I18N.L("CRIME_AND_THE_WARDEN_SAYS_HE_WILL")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      surprise: true,
      choices: [
        [
          L("CRIME_AND_TELL_HIM_EVERYTHING"),
          () => {
            prison.respect = clamp(prison.respect - 25);
            if (chance(0.45)) {
              return release(
                L("CRIME_AND_I_GAVE_THE_WARDEN_INFORMATION"),
                FL_I18N.L("CRIME_AND_RELEASED"),
              );
            }
            show(
              FL_I18N.L("CRIME_AND_PLAYED"),
              L("CRIME_AND_YOU_TOLD_THE_WARDEN_EVERYTHING"),
              L("CRIME_AND_I_SNITCHED_TO_THE_WARDEN"),
            );
          },
        ],
        [
          L("CRIME_AND_I_AIN_T_NO_SNITCH"),
          () => {
            prison.respect = clamp(prison.respect + 8);
            show(
              FL_I18N.L("CRIME_AND_LOYAL"),
              L("CRIME_AND_YOU_REFUSED_TO_SAY_A"),
              L("CRIME_AND_I_REFUSED_TO_SNITCH_TO"),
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
      lead: `${event.d}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
    tag: prisoner.juv ? FL_I18N.L("CRIME_AND_JUVIE_2") : FL_I18N.L("CRIME_AND_PRISON"),
    brick: true,
    iconSrc: "emoji/2696-fe0f.png",
    title: L("CRIME_AND_PAROLE_BOARD"),
    lead: `${FL_I18N.L("CRIME_AND_YOU_ARE_STANDING_IN_FRONT")}<br><br>"${question}"`,
    surprise: true,
    choices: options.map(([label, delta]) => [
      label,
      () => {
        const odds = Math.max(
          0.03,
          Math.min(0.92, prisoner.behavior / 160 + delta * 0.12 + (prisoner.respect > 70 ? -0.05 : 0)),
        );
        if (chance(odds)) {
          return release(L("CRIME_AND_I_WAS_GRANTED_PAROLE_AFTER", { YRS: yrs(prisoner.served) }), FL_I18N.L("CRIME_AND_PAROLE"));
        }
        say(L("CRIME_AND_I_WAS_DENIED_PAROLE_AFTER", { YRS: yrs(prisoner.served) }));
        notice(
          L("CRIME_AND_PAROLE_DENIED"),
          `${FL_I18N.L("CRIME_AND_THE_PAROLE_BOARD_DID_NOT", { LABEL: label })}<br><br>${FL_I18N.L("CRIME_AND_YOUR_PAROLE_WAS_DENIED_AND")}`,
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
        say(L("CRIME_AND_I_WAS_EXECUTED_BY_AT", { HOW: how, NAME: prison.name }));
        return setTimeout(
          () =>
            whenClear(() =>
              jCard({
                brick: true,
                tag: FL_I18N.L("CRIME_AND_PRISON"),
                iconSrc: "prison/sentence.png",
                title: FL_I18N.L("CRIME_AND_EXECUTION"),
                lead: `${FL_I18N.L("CRIME_AND_TODAY_IS_YOUR_EXECUTION_DATE")}<br><br>${FL_I18N.L("CRIME_AND_YOU_HAVE_BEEN_EXECUTED_BY", { HOW: how, NAME: prison.name })}`,
                ok: () => {
                  state.prison = null;
                  die(L("CRIME_AND_EXECUTION_BY", { HOW: how }));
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
      say(L("CRIME_AND_THE_GOVERNOR_COMMUTED_MY_DEATH"));
      setTimeout(
        () =>
          whenClear(() =>
            notice(
              FL_I18N.L("CRIME_AND_COMMUTED"),
              L("CRIME_AND_THE_GOVERNOR_HAS_COMMUTED_YOUR"),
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
      say(L("CRIME_AND_MY_EXECUTION_WAS_POSTPONED_BY", { YRS: yrs(years) }));
      setTimeout(
        () =>
          whenClear(() =>
            notice(
              FL_I18N.L("CRIME_AND_POSTPONEMENT"),
              L("CRIME_AND_YOUR_SCHEDULED_EXECUTION_HAS_BEEN", { YRS: yrs(years) }),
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
      () => release(L("CRIME_AND_I_WAS_RELEASED_FROM_AFTER", { NAME: prison.name, YRS: yrs(prison.served) })),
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
            tag: FL_I18N.L("CRIME_AND_PRISON"),
            brick: true,
            person: {
              name: inmate.name,
              look: inmate.look,
              g: inmate.g,
              age: inmateAge(inmate),
              mood: "angry",
            },
            iconSrc: "prison/riot.png",
            title: L("CRIME_AND_YARD_FIGHT"),
            lead: `${FL_I18N.L("CRIME_AND_IS_PICKING_A_FIGHT_WITH", { NAME: inmate.name })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            surprise: true,
            choices: [
              [
                L("KID_EVENTS_FIGHT_BACK"),
                () => {
                  if (chance(0.5 + (state.stats.Health - inmate.size) / 200)) {
                    prison.respect = clamp(prison.respect + rint(6, 12));
                    say(L("CRIME_AND_PICKED_A_FIGHT_WITH_ME", { NAME: inmate.name }));
                    return notice(FL_I18N.L("WAR_AND_VICTORY"), L("CRIME_AND_YOU_BEAT_IN_THE_FIGHT", { NAME: inmate.name }));
                  }
                  state.stats.Health = clamp(state.stats.Health - rint(10, 25));
                  hurt();
                  renderStats();
                  say(L("CRIME_AND_PICKED_A_FIGHT_WITH_ME_2", { NAME: inmate.name }));
                  notice(FL_I18N.L("CRIME_AND_DEFEAT"), L("CRIME_AND_BEAT_YOU_UP", { NAME: inmate.name }));
                },
              ],
              [
                L("MILEV_GREENBERETS_WALK_AWAY"),
                () => {
                  prison.respect = clamp(prison.respect - rint(3, 8));
                  say(L("CRIME_AND_I_WALKED_AWAY_FROM_A", { NAME: inmate.name }));
                  notice(L("ACCOUNT_SECURITY_WALKED_AWAY"), L("CRIME_AND_YOU_WALKED_AWAY_SOME_INMATES"));
                },
              ],
              [
                L("PRISON_EVENTS_TELL_A_GUARD"),
                () => {
                  prison.behavior = clamp(prison.behavior + 6);
                  prison.respect = clamp(prison.respect - 12);
                  say(L("CRIME_AND_I_SNITCHED_ON_TO_A", { NAME: inmate.name }));
                  notice(
                    FL_I18N.L("COWORKER_EVENTS_SNITCH"),
                    L("CRIME_AND_YOU_TOLD_A_GUARD_ABOUT", { NAME: inmate.name }),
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
  L("CRIME_AND_A_CARE_PACKAGE"),
  L("CRIME_AND_A_STACK_OF_BOOKS"),
  L("CRIME_AND_SOME_HOMEMADE_COOKIES"),
  L("CRIME_AND_A_WARM_BLANKET"),
  L("CRIME_AND_A_PHOTO_ALBUM"),
  L("CRIME_AND_A_BAG_OF_SNACKS"),
  L("CRIME_AND_SOME_NEW_SOCKS"),
  L("CRIME_AND_A_CROSSWORD_PUZZLE_BOOK"),
  L("CRIME_AND_A_SOFT_PILLOW"),
  L("CRIME_AND_A_DECK_OF_CARDS"),
  L("CRIME_AND_A_FAMILY_PHOTO"),
  L("CRIME_AND_A_SKETCHBOOK_AND_SOME_PENCILS"),
  L("CRIME_AND_A_HANDWRITTEN_LETTER_AND_SOME"),
  L("CRIME_AND_A_BOX_OF_CANDY"),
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
  const pronounCap = parent.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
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
        FL_I18N.L("CRIME_AND_CONFISCATED"),
        `${FL_I18N.L("CRIME_AND_THE_GUARDS_CONFISCATED_FROM_AT", { REPLACE: gift.replace(/^(a|an|some) /, "the "), FROM: from, VALUE: ok ? `<br><br>${FL_I18N.L("CRIME_AND_YOU_STILL_SENT_A_THANK", { PRONOUN: pronoun })}` : "" })}<br><br>${FL_I18N.L("CRIME_AND_NOBODY_RESPECTS_YOU_ENOUGH_IN")}`,
        L("CRIME_AND_SENT_ME_IN_BUT_THE", { CAP_FIRST: capFirst(sender), GIFT: gift, VALUE: prison.juv ? "juvie" : "prison" }),
      );
    }
    state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 10));
    addRel(ok ? rint(6, 12) : rint(2, 5));
    report(
      FL_I18N.L("WAR_AND_GIFT"),
      L("CRIME_AND_YOU_ACCEPTED_FROM", { GIFT: gift, FROM: from, VALUE: ok ? `<br><br>${FL_I18N.L("CRIME_AND_YOU_WROTE_A_HEARTFELT_THANK", { PRONOUN: pronoun, PRONOUN_CAP: pronounCap })}` : "" }),
      L("CRIME_AND_SENT_ME_IN", { CAP_FIRST: capFirst(sender), GIFT: gift, VALUE: prison.juv ? "juvie" : "prison", VALUE_2: ok ? FL_I18N.L("CRIME_AND_I_SENT_A_THANK_YOU", { PRONOUN: pronoun }) : "" }),
    );
  };
  setTimeout(
    () =>
      whenClear(() =>
        jCard({
          tag: prison.juv ? FL_I18N.L("CRIME_AND_JUVIE_2") : FL_I18N.L("CRIME_AND_PRISON"),
          brick: true,
          person: {
            name: `${parent.first} ${parent.last}`,
            look: parent.look,
            g: parent.g,
            age: parent.age,
          },
          iconSrc: "emoji/1f381.png",
          title: FL_I18N.L("WAR_AND_GIFT"),
          lead: `${FL_I18N.L("CRIME_AND_SENT_YOU", { CAP_FIRST: capFirst(from), GIFT: gift })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          surprise: true,
          choices: [
            [L("MILEV_GENERAL_ACCEPT_IT"), () => resolve(false)],
            [
              L("CRIME_AND_SEND_IT_BACK"),
              () => {
                addRel(-rint(5, 12));
                state.stats.Happiness = clamp(state.stats.Happiness - rint(0, 2));
                report(
                  FL_I18N.L("CRIME_AND_RETURNED"),
                  L("CRIME_AND_YOU_SENT_BACK_TO_WAS", { REPLACE: gift.replace(/^(a|an|some) /, "the "), FROM: from, PRONOUN_CAP: pronounCap }),
                  L("CRIME_AND_I_SENT_BACK_THAT_MAILED", { GIFT: gift, SENDER: sender, VALUE: prison.juv ? "juvie" : "prison" }),
                );
              },
            ],
            [L("CRIME_AND_SEND_A_THANK_YOU_NOTE"), () => resolve(true)],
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
      tag: prisoner.juv ? FL_I18N.L("CRIME_AND_JUVIE_2") : FL_I18N.L("CRIME_AND_PRISON"),
      brick: true,
      iconSrc: LEV + level,
      title: title,
      lead: `${lead}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
      L("PRISON_EVENTS_BIG_BRAWL"),
      L("CRIME_AND_RIVAL_GANGS_JUST_STARTED_A", { VALUE: prisoner.juv ? L("CRIME_AND_REC_ROOM") : L("CRIME_AND_PRISON_YARD_3") }),
      [
        [
          FL_I18N.L("SCHOOL_EVENTS_WATCH"),
          () => {
            if (chance(0.25)) {
              state.stats.Health = clamp(state.stats.Health - rint(4, 10));
              hurt();
              return pick2(
                L("CRIME_AND_CAUGHT_IN_IT"),
                L("CRIME_AND_YOU_GOT_HIT_BY_A"),
                L("CRIME_AND_I_GOT_HURT_WATCHING_A"),
              );
            }
            pick2(
              L("CRIME_AND_RINGSIDE_SEAT"),
              L("CRIME_AND_YOU_WATCHED_THE_BRAWL_FROM"),
              L("CRIME_AND_I_WATCHED_A_GANG_BRAWL", { PLACE: place }),
            );
          },
        ],
        [
          L("CRIME_AND_REPORT_IT_TO_A_GUARD"),
          () => {
            prisoner.behavior = clamp(prisoner.behavior + 6);
            prisoner.respect = clamp(prisoner.respect - 10);
            pick2(
              FL_I18N.L("COWORKER_EVENTS_SNITCH"),
              L("CRIME_AND_THE_GUARDS_BROKE_UP_THE"),
              L("CRIME_AND_I_REPORTED_A_GANG_BRAWL"),
            );
          },
        ],
        [
          FL_I18N.L("MILEV_SEALS_LEAVE"),
          () =>
            pick2(
              L("ACCOUNT_SECURITY_WALKED_AWAY"),
              L("CRIME_AND_YOU_SLIPPED_AWAY_BEFORE_ANYONE"),
              L("CRIME_AND_I_WALKED_AWAY_FROM_A_2", { PLACE: place }),
            ),
        ],
      ],
    );
  } else if (kind === "fiend") {
    return scene(
      "fiending.png",
      L("PRISON_EVENTS_FIENDING_FREAKSHOW"),
      L("CRIME_AND_YOUR_IS_GOING_THROUGH_WITHDRAWAL", { VALUE: prisoner.juv ? "roommate" : "cellmate" }),
      [
        [
          FL_I18N.L("KID_EVENTS_CRY"),
          () => {
            state.stats.Happiness = clamp(state.stats.Happiness - rint(3, 7));
            pick2(L("CRIME_AND_ROUGH_NIGHT"), L("CRIME_AND_YOU_CRIED_YOURSELF_TO_SLEEP_2"), L("CRIME_AND_I_CRIED_MYSELF_TO_SLEEP", { PLACE: place }));
          },
        ],
        [
          L("CRIME_AND_HELP_THEM"),
          () => {
            prisoner.respect = clamp(prisoner.respect + 4);
            state.stats.Happiness = clamp(state.stats.Happiness + 2);
            pick2(
              L("CRIME_AND_GOOD_DEED"),
              L("CRIME_AND_YOU_CALMED_THEM_DOWN_AND"),
              L("CRIME_AND_I_HELPED_MY_THROUGH_WITHDRAWAL", { VALUE: prisoner.juv ? "roommate" : "cellmate" }),
            );
          },
        ],
        [
          FL_I18N.L("CRIME_AND_RETALIATE"),
          () => {
            prisoner.respect = clamp(prisoner.respect + 3);
            prisoner.behavior = clamp(prisoner.behavior - 8);
            pick2(
              L("CRIME_AND_LIGHTS_OUT"),
              L("CRIME_AND_YOU_SHOVED_THEM_BACK_INTO"),
              L("CRIME_AND_I_GOT_WRITTEN_UP_FOR", { VALUE: prisoner.juv ? "roommate" : "cellmate" }),
            );
          },
        ],
      ],
    );
  } else if (kind === "call") {
    return scene("prank-call.png", L("CRIME_AND_PRANK_CALL"), L("CRIME_AND_YOU_VE_BEEN_GIVEN_YOUR"), [
      [
        L("CRIME_AND_PRANK_CALL_SOMEONE"),
        () => {
          if (chance(0.4)) {
            prisoner.behavior = clamp(prisoner.behavior - 6);
            return pick2(
              FL_I18N.L("WAR_AND_BUSTED"),
              L("CRIME_AND_A_GUARD_CAUGHT_YOU_PRANK"),
              L("CRIME_AND_I_GOT_CAUGHT_MAKING_A"),
            );
          }
          state.stats.Happiness = clamp(state.stats.Happiness + 4);
          pick2(
            FL_I18N.L("WAR_AND_GOTCHA"),
            L("CRIME_AND_YOU_PRANK_CALLED_A_PIZZA"),
            L("CRIME_AND_I_MADE_A_PRANK_CALL"),
          );
        },
      ],
      [
        L("CRIME_AND_REPORT_MYSELF_MISSING"),
        () => {
          prisoner.behavior = clamp(prisoner.behavior - 10);
          pick2(
            L("WAR_AND_NOT_FUNNY"),
            L("CRIME_AND_THE_POLICE_WERE_NOT_AMUSED"),
            L("CRIME_AND_I_CALLED_THE_POLICE_AND"),
          );
        },
      ],
      [
        L("CRIME_AND_ORDER_FOOD"),
        () => {
          state.stats.Happiness = clamp(state.stats.Happiness + 3);
          pick2(
            FL_I18N.L("CRIME_AND_DELIVERY"),
            L("CRIME_AND_SOMEHOW_A_PIZZA_ACTUALLY_SHOWED"),
            L("CRIME_AND_I_USED_MY_PHONE_CALL"),
          );
        },
      ],
    ]);
  } else if (kind === "bully") {
    return scene(
      "breakfast-bully.png",
      L("CRIME_AND_BREAKFAST_BULLY"),
      L("CRIME_AND_A_BIGGER_KID_IN_THE"),
      [
        [
          FL_I18N.L("MILEV_GREENBERETS_COMPLY"),
          () => {
            prisoner.respect = clamp(prisoner.respect - 6);
            state.stats.Happiness = clamp(state.stats.Happiness - 2);
            pick2(
              FL_I18N.L("CRIME_AND_HUNGRY"),
              L("CRIME_AND_YOU_HANDED_OVER_YOUR_BREAKFAST"),
              L("CRIME_AND_I_GAVE_MY_BREAKFAST_TO"),
            );
          },
        ],
        [
          L("MILEV_GREENBERETS_WALK_AWAY"),
          () => {
            if (chance(0.35)) {
              state.stats.Health = clamp(state.stats.Health - rint(3, 8));
              hurt();
              return pick2(
                FL_I18N.L("CRIME_AND_JUMPED"),
                L("CRIME_AND_THE_BULLY_JUMPED_YOU_WHEN"),
                L("CRIME_AND_A_BULLY_JUMPED_ME_IN"),
              );
            }
            prisoner.respect = clamp(prisoner.respect + 3);
            pick2(
              L("CRIME_AND_STOOD_YOUR_GROUND"),
              L("CRIME_AND_YOU_WALKED_AWAY_AND_THE"),
              L("CRIME_AND_I_WALKED_AWAY_FROM_A_3"),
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
  [L("CRIME_AND_A_RANDOM_CLUB_PROMOTER"), 300, 6000],
  [L("CRIME_AND_A_RANDOM_PIMP"), 500, 9000],
  [L("CRIME_AND_A_RANDOM_PORN_STAR"), 1000, 15000],
  [L("CRIME_AND_A_RANDOM_VENTURE_CAPITALIST"), 5000, 60000],
  [L("CRIME_AND_A_RANDOM_DRUG_DEALER"), 800, 12000],
  [L("CRIME_AND_A_RANDOM_LAWYER"), 2000, 25000],
  [L("CRIME_AND_A_RANDOM_CELEBRITY"), 10000, 90000],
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
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="crime/laptop.png" alt=""><span>${FL_I18N.L("CRIME_AND_HACK")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_YOU_RE_THINKING_ABOUT_HACKING")}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_VICTIM")}</label>
      <div class="hr-sel"><select id="hkVictim">${choices.map((person, index) => `<option value="${index}">${person.random ? person.name : `${person.name} (${person.title})`}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="hkGo">${FL_I18N.L("CRIME_AND_BEGIN_HACK")}</button>`;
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
    hackSnd(FL_I18N.L("CRIME_AND_KEYBOARD"));
    setTimeout(() => hackGame(target), 250);
  };
  evWrap.classList.add("open");
}
function hackGame(target) {
  target.__stages = hackStages(target);
  target.__stage = 1;
  ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><span>${FL_I18N.L("CRIME_AND_HACK")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_YOU_HAVE_ENCOUNTERED_A_FIREWALL")}<br><br>${FL_I18N.L("CRIME_AND_RECONFIGURE_THE_COMPUTER_S_LOGIC")}<br><br><b>${FL_I18N.L("CRIME_AND_STAGE_1_OF", { STAGES: target.__stages })}</b></div>
      <div class="hk-time" id="hkTime">${FL_I18N.L("CRIME_AND_TIME_REMAINING_15_SECONDS")}</div>
      <canvas class="hk-board" id="hkBoard" width="1010" height="1010"></canvas>`;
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
    timer.textContent = L("CRIME_AND_TIME_REMAINING_SECOND", { SECONDS: seconds, VALUE: seconds === 1 ? "" : "s" });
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
      say(L("CRIME_AND_I_HACKED_INTO_BANK_ACCOUNT", { BANK_MINE: bankMine, USD: usd(gain) }));
      hackSnd("ComputerAccessSuccess");
      notice(
        L("CRIME_AND_ACCESS_GRANTED"),
        L("CRIME_AND_YOU_SUCCESSFULLY_HACKED_INTO_BANK", { BANK_NAME: bankName, USD: usd(gain) }),
      );
    } else {
      say(L("CRIME_AND_I_TRIED_TO_HACK_INTO", { BANK_MINE: bankMine }));
      hackSnd("ComputerAccessFailure");
      notice(
        L("CRIME_AND_ACCESS_DENIED"),
        L("CRIME_AND_THE_SYSTEM_KICKED_YOU_OUT", { BANK_NAME: bankName }),
      );
      if (chance(0.3)) {
        busted("hacking", 2);
      }
    }
  }, 700);
}
function hackDots(stage) {
  ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><span>${FL_I18N.L("CRIME_AND_HACK")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_THE_FIREWALL_HAS_A_SECOND")}<br><br>${FL_I18N.L("CRIME_AND_CONNECT_THE_DOTS_IN_ORDER", { VALUE: 8 })}<br><br><b>${FL_I18N.L("CRIME_AND_STAGE_OF", { STAGE: stage.__stage, STAGES: stage.__stages })}</b></div>
      <div class="hk-time" id="hkDotsTime">${FL_I18N.L("CRIME_AND_TIME_REMAINING_12_SECONDS")}</div>
      <canvas id="hkDots" width="640" height="420" style="display:block;width:100%;max-width:620px;margin:8px auto;border:2px solid #2b2f36;border-radius:8px;background:#16171b;touch-action:none"></canvas>`;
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
    timeEl.textContent = L("CRIME_AND_TIME_REMAINING_SECOND_2", { LEFT: left, VALUE: left === 1 ? "" : "s" });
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
      q: L("CRIME_AND_WHICH_PROTOCOL_ENCRYPTS_TRAFFIC_BETWEEN"),
      a: [FL_I18N.L("CRIME_AND_HTTPS"), "FTP", FL_I18N.L("CRIME_AND_SMTP")],
      ok: 0,
    },
    {
      q: L("CRIME_AND_WHAT_DOES_2FA_STAND_FOR"),
      a: [L("CRIME_AND_TWO_FACTOR_AUTHENTICATION"), L("CRIME_AND_SECOND_FIREWALL_ACCESS"), L("CRIME_AND_TWO_FILE_ARCHIVE")],
      ok: 0,
    },
    {
      q: L("CRIME_AND_WHICH_PORT_IS_USED_BY"),
      a: ["21", "443", "8080"],
      ok: 1,
    },
    {
      q: L("CRIME_AND_WHAT_IS_THE_SAFEST_WAY"),
      a: [L("CRIME_AND_ON_A_STICKY_NOTE"), L("CRIME_AND_IN_A_PASSWORD_MANAGER"), L("CRIME_AND_IN_A_GROUP_CHAT")],
      ok: 1,
    },
    {
      q: L("CRIME_AND_WHAT_DOES_A_FIREWALL_DO"),
      a: [L("CRIME_AND_FILTERS_NETWORK_TRAFFIC"), L("CRIME_AND_MAKES_THE_CPU_FASTER"), L("CRIME_AND_BACKS_UP_FILES")],
      ok: 0,
    },
  ];
  const entry = bank[Math.floor(Math.random() * bank.length)];
  ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><span>${FL_I18N.L("CRIME_AND_HACK")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_THE_LAST_LOCK_IS_A")}<br><br><b>${entry.q}</b><br><br><b>${FL_I18N.L("CRIME_AND_STAGE_OF", { STAGE: stage.__stage, STAGES: stage.__stages })}</b></div>
      <div class="hk-time" id="hkQTime">${FL_I18N.L("CRIME_AND_TIME_REMAINING_12_SECONDS")}</div>
      <div id="hkAnswers" style="display:flex;flex-direction:column;gap:8px;margin:12px 0">${entry.a.map((option, index) => `<button class="jm-apply ev-btn gy" data-hkq="${index}">${option}</button>`).join("")}</div>`;
  let left = 12;
  let done = false;
  const qTime = document.getElementById("hkQTime");
  const timer = setInterval(() => {
    left--;
    qTime.textContent = L("CRIME_AND_TIME_REMAINING_SECOND_2", { LEFT: left, VALUE: left === 1 ? "" : "s" });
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
  L("HOUSING_CARS_A_CONSTRUCTION_WORKER"),
  "a jogger",
  L("CRIME_AND_AN_OLD_LADY"),
  "a mailman",
  L("CRIME_AND_A_NOSY_NEIGHBOR"),
  L("CRIME_AND_A_SECURITY_GUARD"),
  L("CRIME_AND_A_DOG_WALKER"),
  L("CRIME_AND_A_CAB_DRIVER"),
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
      L("CRIME_AND_LAYING_LOW"),
      L("CRIME_AND_YOU_VE_ALREADY_STOLEN_4"),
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
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="crime/car-front.png" alt=""><span>${FL_I18N.L("CRIME_AND_GRAND_THEFT_AUTO")}</span></h4>
      <div class="lead">${FL_I18N.L("MAFIA_YOU_SEE_SOME_VULNERABLE_CARS")}</div>
      <label class="hr-lab">${FL_I18N.L("MAFIA_PICK_YOUR_VEHICLE")}</label>
      <div class="hr-sel"><select id="gtaCar">${cars.map((car, index) => `<option value="${index}">${carName(car)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="gtaGo">${FL_I18N.L("CRIME_AND_STEAL_IT")}</button>`;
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
    say(L("CRIME_AND_I_PROWLED_THE_STREETS"));
    const done = () => {
      chosen.stolen = true;
      state.cars.push(chosen);
      renderStats();
      crimeSnd(FL_I18N.L("SPEND_EVENTS_CAR"));
      say(FL_I18N.L("CRIME_AND_I_STOLE_A", { CAR_LABEL: carLabel }));
      notice(L("CRIME_AND_LET_S_GO"), L("CRIME_AND_YOU_SUCCESSFULLY_STOLE_THE", { CAR_LABEL: carLabel }));
    };
    const caught = () => {
      if (mods.neverCaught) {
        return done();
      }
      crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
      say(L("CRIME_AND_I_TRIED_TO_STEAL_A", { CAR_LABEL: carLabel }));
      notice(
        FL_I18N.L("CRIME_AND_YIKES"),
        L("CRIME_AND_YOU_TRIED_TO_STEAL_THE", { CAR_LABEL: carLabel, PICK_R: pickR(GTA_WITNESSES) }),
      );
      busted(L("CRIME_AND_GRAND_THEFT_AUTO_2"), 3);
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
            title: L("CRIME_AND_GRAND_THEFT_AUTO"),
            lead: `${FL_I18N.L("CRIME_AND_YOU_RE_HAVING_A_HARD", { CAR_LABEL: carLabel })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [L("KID_EVENTS_KEEP_TRYING"), () => (chance(0.5) ? done() : caught())],
              [
                L("CRIME_AND_FLEE_THE_SCENE"),
                () => {
                  say(L("CRIME_AND_I_FLED_THE_SCENE_BEFORE", { CAR_LABEL: carLabel }));
                  notice(FL_I18N.L("CRIME_AND_PHEW"), L("CRIME_AND_YOU_FLED_THE_SCENE_BEFORE", { CAR_LABEL: carLabel }));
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
  [L("CRIME_AND_TEDDY_BEAR"), "teddy", 5, 90],
  [L("CRIME_AND_STACK_OF_CASH"), "dollar-bill", 40, 9000],
];
const BURGLE_OWNERS = [
  [L("CRIME_AND_NUT_PICKER"), 0.2],
  ["DJ", 0.55],
  [L("CRIME_AND_BUS_DRIVER"), 0.25],
  ["hipster", 0.35],
  [L("CRIME_AND_LOCAL_POLITICIAN"), 0.8],
  [L("CRIME_AND_RETIRED_TEACHER"), 0.3],
  [L("CRIME_AND_PLASTIC_SURGEON"), 0.95],
  [L("JOBS_AND_COLLEGE_STUDENT"), 0.1],
  ["dentist", 0.75],
  [L("CRIME_AND_REAL_ESTATE_AGENT"), 0.6],
  ["nurse", 0.45],
  [L("CRIME_AND_CONSTRUCTION_WORKER"), 0.35],
  ["lawyer", 0.85],
  ["librarian", 0.3],
  ["influencer", 0.65],
  [L("CRIME_AND_TECH_ENTREPRENEUR"), 0.9],
  ["pastor", 0.3],
  [L("CRIME_AND_DOG_WALKER"), 0.2],
  [L("CRIME_AND_MAIL_CARRIER"), 0.3],
  [L("CRIME_AND_PRO_ATHLETE"), 1],
  [L("CRIME_AND_FRY_COOK"), 0.15],
  ["stockbroker", 0.9],
  [L("JOBS_AND_YOGA_INSTRUCTOR"), 0.4],
  [L("CRIME_AND_BOUNTY_HUNTER"), 0.5],
  ["mime", 0.1],
  [L("CRIME_AND_CROSSING_GUARD"), 0.2],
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
      : FL_I18N.L("CRIME_AND_AND", { JOIN: list.slice(0, -1).join(", "), LIST: list[list.length - 1] });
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
      home: L("CRIME_AND_THE_S_HOME", { OWNER: owner }),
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
    return notice(FL_I18N.L("CRIME_AND_BURGLARY"), L("CRIME_AND_YOU_ARE_UNABLE_TO_FIND"), null, true);
  }
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_RED}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="crime/raccoon.png" alt=""><span>${FL_I18N.L("CRIME_AND_BURGLARY")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_YOU_RE_THINKING_ABOUT_BURGLING")}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_A_HOME")}</label>
      <div class="hr-sel"><select id="bgHome">${homes2.map((home, index) => `<option value="${index}">${capFirst(home.home)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="bgGo">${FL_I18N.L("CRIME_AND_BURGLE_THE_HOME")}</button>`;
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
  const header = L("CRIME_AND_I_DECIDED_TO_BURGLE", { HOME: home.home });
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
  ev.innerHTML = `<div class="jcw bgl"><div class="jm-tag" style="margin-top:12px">${loot.tag || FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="${loot.icon || "crime/raccoon.png"}" alt=""><span>${loot.title || FL_I18N.L("CRIME_AND_BURGLARY")}</span></h4>
      <div class="lead">${loot.lead || L("CRIME_AND_STEAL_AS_MANY_ITEMS_AS", { HOME: home.home })}<br><br>${FL_I18N.L("CRIME_AND_SWIPE_TO_CHANGE_DIRECTIONS")}</div>
      <canvas class="bgl-board"></canvas>
      <div class="bgl-got"><b>${loot.gotLabel || L("CRIME_AND_COLLECTED_ITEMS")}</b><span id="bgGot"></span></div></div>`;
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
        crimeSnd(FL_I18N.L("CRIME_AND_BARK"));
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
      crimeSnd(FL_I18N.L("FAMILY_EVENTS_SCREAM"));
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
    crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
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
          say(FL_I18N.L("CRIME_AND_I_STOLE", { HEADER: header, LISTED: listed }));
          return onDone(total, listed, home);
        } else {
          state.money += total;
          renderStats();
          say(L("CRIME_AND_I_STOLE_AND_THE_PAWN", { HEADER: header, LISTED: listed, USD: usd(total) }));
          return notice(
            FL_I18N.L("CRIME_AND_BURGLARY"),
            `${FL_I18N.L("CRIME_AND_YOU_BURGLED_AND_STOLE", { HOME: home.home, LISTED: listed })}<br><br>${FL_I18N.L("CRIME_AND_THE_PAWN_SHOP_GAVE_YOU", { USD: usd(total) })}`,
            null,
            true,
          );
        }
      } else {
        say(L("CRIME_AND_I_ESCAPED_WITHOUT_STEALING_ANYTHING", { HEADER: header }));
        return notice(
          FL_I18N.L("CRIME_AND_BURGLARY"),
          L("CRIME_AND_YOU_ESCAPED_FROM_WITHOUT_STEALING", { HOME: home.home }),
          null,
          true,
        );
      }
    }
    if (who.type === "dog" && chance(0.5)) {
      state.stats.Health = clamp(state.stats.Health - rint(4, 12));
      renderStats();
      say(L("CRIME_AND_THEIR_DOG_CAUGHT_ME_BUT", { HEADER: header }));
      return notice(
        FL_I18N.L("CRIME_AND_BURGLARY"),
        `${FL_I18N.L("CRIME_AND_THE_S_DOG_CAUGHT_YOU_2", { OCC: home.occ })}<br><br>${FL_I18N.L("CRIME_AND_YOU_MANAGED_TO_FLEE_BEFORE")}`,
        null,
        true,
      );
    }
    const msg =
      who.type === "owner"
        ? L("CRIME_AND_THE_HOMEOWNER_CAUGHT_YOU_AND")
        : who.type === "dog"
          ? L("CRIME_AND_THE_S_DOG_CAUGHT_YOU", { OCC: home.occ })
          : barked
            ? `${FL_I18N.L("CRIME_AND_THE_S_DOG_BARKED_AND", { OCC: home.occ })}<br><br>${FL_I18N.L("CRIME_AND_THE_POLICE_OFFICER_CAUGHT_YOU")}`
            : L("CRIME_AND_THE_POLICE_OFFICER_CAUGHT_YOU");
    say(
      L("CRIME_AND_CAUGHT_ME_IN_THE_ACT", { HEADER: header, VALUE: who.type === "owner" ? L("CRIME_AND_THE_HOMEOWNER") : who.type === "dog" ? L("CRIME_AND_THEIR_DOG") : L("CRIME_AND_A_POLICE_OFFICER") }),
    );
    notice(FL_I18N.L("CRIME_AND_BUSTED"), msg, null, true);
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
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_RED}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SETUP_AND_CRIME")}</div>
      <h4><img src="crime/${/\.(png|svg|webp)$/.test(icon) ? icon : icon + ".png"}" alt=""><span>${title}</span></h4>
      <div class="lead">${lead}</div>
      ${rows.map(([label, opts], index) => `<label class="hr-lab">${label}</label>\n      <div class="hr-sel"><select data-pk="${index}">${opts.map((option, value) => `<option value="${value}"${picked[index] === value ? " selected" : ""}>${option}</option>`).join("")}</select></div>`).join("")}
      <button class="jm-apply ev-btn" id="cpGo">${choices}</button>`;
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
    t: L("CRIME_AND_SMALL_FIRE"),
    s: L("CRIME_AND_TORCH_A_CAR_A_DUMPSTER"),
    ico: "trash-can",
    need: 0,
  },
  {
    tier: 1,
    t: L("CRIME_AND_BUILDING_FIRE"),
    s: L("CRIME_AND_BURN_DOWN_A_HOME_OR"),
    ico: "house",
    need: 0,
  },
  {
    tier: 2,
    t: L("CRIME_AND_BIG_BLAZE"),
    s: L("CRIME_AND_TORCH_SOMEWHERE_PACKED_WITH_PEOPLE"),
    ico: "office-building",
    need: 25,
  },
  {
    tier: 3,
    t: L("CRIME_AND_INFAMOUS_LANDMARK"),
    s: L("CRIME_AND_BURN_A_FAMOUS_LANDMARK_TO"),
    ico: "classical-building",
    need: 60,
  },
  {
    tier: -1,
    t: L("CRIME_AND_RANDOM_FIRE"),
    s: L("CRIME_AND_LET_FATE_PICK_A_TARGET"),
    ico: "fire",
    need: 0,
  },
];
const ARSON_NICKS = [
  L("CRIME_AND_THE_MIDNIGHT_TORCH"),
  L("CRIME_AND_THE_FIREBUG"),
  L("CRIME_AND_THE_MATCHSTICK_MENACE"),
  L("CRIME_AND_THE_INFERNO"),
  L("CRIME_AND_THE_PHANTOM_ARSONIST"),
  L("CRIME_AND_THE_BLAZE"),
  L("CRIME_AND_CAPTAIN_KINDLING"),
  L("CRIME_AND_THE_HUMAN_TORCH"),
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
  sTitle.textContent = FL_I18N.L("CRIME_AND_ARSON_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openCrime;
  const iconPath = (name) => `crime/arson/ui/${name}.png`;
  const statRow = (icon, label, value) =>
    `<div class="row arson-stat"><img src="${icon}"><div class="t"><b>${label}</b><span>${value}</span></div></div>`;
  sList.innerHTML = `<div class="sec">${FL_I18N.L("CRIME_AND_REPUTATION")}</div><div class="row arson-stat"><img src="${iconPath("fire")}"><div class="t"><b>${FL_I18N.L("CRIME_AND_NOTORIETY")}</b>${sBar("", rec.noto)}</div></div>${statRow(iconPath("newspaper"), L("CRIME_AND_MEDIA_NICKNAME"), rec.nick || (rec.noto >= 30 ? "" : L("CRIME_AND_THE_MEDIA_HAS_NOT_NOTICED")))}<div class="sec">${FL_I18N.L("CRIME_AND_ARSON_RECORD")}</div>${statRow(iconPath("fire-truck"), L("CRIME_AND_FIRES_SET"), rec.fires.toLocaleString("en-US"))}${statRow(iconPath("money-flying"), L("CRIME_AND_ESTIMATED_DAMAGE"), usd(rec.dmg))}${statRow(iconPath("skull"), FL_I18N.L("CRIME_AND_KILLS"), rec.kills.toLocaleString("en-US"))}${statRow(iconPath("ambulance"), FL_I18N.L("CRIME_AND_INJURIES"), rec.inj.toLocaleString("en-US"))}${statRow(iconPath("siren"), L("CRIME_AND_TIMES_ARRESTED"), rec.arrests)}<div class="sec">${FL_I18N.L("CRIME_AND_LIGHT_A_FIRE")}</div>${ARSON_OPTIONS.map(
    (def, row) => {
      const locked = rec.noto < def.need;
      return `<div class="row${locked ? " dis" : ""}" data-ar="${row}"><img src="${iconPath(def.ico)}"><div class="t"><b>${def.t}</b><span>${locked ? L("CRIME_AND_REQUIRES_NOTORIETY", { NEED: def.need }) : def.s}</span></div>${locked ? "" : DOTS}</div>`;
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
    chargeList.push(counts(pend.inj, L("CRIME_AND_AGGRAVATED_ASSAULT")));
  }
  const key =
    chargeList.length > 2
      ? FL_I18N.L("CRIME_AND_AND_2", { JOIN: chargeList.slice(0, -1).join(", "), CHARGE_LIST: chargeList[chargeList.length - 1] })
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
      say(L("CRIME_AND_I_DECIDED_NOT_TO_SET", { THE_NAME: theName }));
      return notice(FL_I18N.L("CRIME_AND_ARSON"), L("CRIME_AND_YOU_DECIDED_TO_LEAVE_ALONE", { THE_NAME: theName }), null, true);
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
        setTimeout(() => crimeSnd(FL_I18N.L("FAMILY_EVENTS_SCREAM")), 900);
      }
      const victimLine =
        kills && inj
          ? L("CRIME_AND_INJURED_AND_KILLED_IN_THE", { PEOPLE: people(inj, inj === 1 ? "was" : "were"), PEOPLE_2: people(kills, kills === 1 ? "was" : "were") })
          : kills
            ? L("CRIME_AND_KILLED_IN_THE_FIRE", { PEOPLE: people(kills, kills === 1 ? "was" : "were") })
            : inj
              ? L("CRIME_AND_INJURED_IN_THE_FIRE", { PEOPLE: people(inj, inj === 1 ? "was" : "were") })
              : "";
      say(
        L("CRIME_AND_I_SET_ON_FIRE", { THE_NAME: theName, VALUE: kind === 1 ? FL_I18N.L("CRIME_AND_AND_POURED_MORE_FUEL_ON") : kind === 2 ? FL_I18N.L("CRIME_AND_AND_STAYED_TO_WATCH_IT") : "", VALUE_2: victimLine ? " " + victimLine : "" }),
      );
      const fuelLine =
        kind === 1
          ? `<br><br>${FL_I18N.L("CRIME_AND_THE_EXTRA_FUEL_MADE_THE")}`
          : kind === 2
            ? `<br><br>${FL_I18N.L("CRIME_AND_YOU_STAYED_AND_WATCHED_IT")}`
            : "";
      openArson();
      notice(
        FL_I18N.L("CRIME_AND_ARSON"),
        `${picked.ok}${fuelLine}<br><br>${FL_I18N.L("CRIME_AND_THE_FIRE_CAUSED_AN_ESTIMATED", { USD: usd(dmg), VALUE: victimLine ? "<br><br>" + victimLine : "" })}`,
        null,
        true,
      );
      if (!rec.nick && rec.noto >= 30) {
        rec.nick = pickR(ARSON_NICKS);
        notice(
          L("CRIME_AND_BREAKING_NEWS"),
          L("CRIME_AND_THE_MEDIA_HAS_STARTED_CALLING", { NICK: rec.nick }),
          () => {
            crimeSnd(FL_I18N.L("BUSINESSES_AND_STAMP"));
            openArson();
          },
        );
      } else if ((noto < 25 && rec.noto >= 25) || (noto < 60 && rec.noto >= 60)) {
        notice(
          FL_I18N.L("CRIME_AND_NOTORIETY"),
          L("CRIME_AND_YOUR_NOTORIETY_AS_AN_ARSONIST"),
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
        say(L("CRIME_AND_I_BURNED_TO_DEATH_TRYING", { THE_NAME: theName }));
        return notice(
          FL_I18N.L("CRIME_AND_ARSON"),
          L("CRIME_AND_THE_FLAMES_FLARED_UP_AND", { THE_NAME: theName }),
          () => die(L("CRIME_AND_BURNS_FROM_SETTING_ON_FIRE", { THE_NAME: theName })),
          true,
        );
      } else {
        say(L("CRIME_AND_I_BADLY_BURNED_MYSELF_TRYING", { THE_NAME: theName }));
        return notice(
          FL_I18N.L("RELATIONSHIPS_AND_OUCH"),
          L("CRIME_AND_THE_FLAMES_FLARED_UP_AND_2", { THE_NAME: theName }),
          null,
          true,
        );
      }
    } else if (roll < cut1 + mid + high) {
      say(L("CRIME_AND_I_TRIED_TO_SET_ON", { THE_NAME: theName }));
      return notice(FL_I18N.L("CRIME_AND_ARSON"), L("CRIME_AND_YOU_TRIED_TO_SET_ON", { THE_NAME: theName }), null, true);
    } else {
      say(L("CRIME_AND_I_WAS_CAUGHT_TRYING_TO", { THE_NAME: theName }));
      notice(FL_I18N.L("CRIME_AND_BUSTED"), pickR(ARSON_CAUGHT).replace("{n}", picked.n), null, true);
      screen.classList.remove("open");
      arsonArrest();
      return;
    }
  };
  tagCard({
    iconSrc: "crime/fire.png",
    title: FL_I18N.L("CRIME_AND_ARSON"),
    lead: `${picked.d}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [L("CRIME_AND_SET_ON_FIRE", { THE_NAME: theName }), () => choose(0)],
      [L("CRIME_AND_POUR_MORE_FUEL_ON_IT"), () => choose(1)],
      [L("CRIME_AND_WATCH_IT_BURN"), () => choose(2)],
      [L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => choose(3)],
    ],
  });
}
function kidnapCard() {
  const targets = victims()
    .filter((person) => person.age >= 1)
    .slice(0, 8);
  crimePickCard({
    icon: "chains",
    title: FL_I18N.L("CRIME_AND_KIDNAPPING"),
    lead: L("CRIME_AND_YOU_RE_THINKING_ABOUT_KIDNAPPING"),
    picks: [
      [
        L("CRIME_AND_PICK_YOUR_VICTIM"),
        [...targets.map((person) => `${person.name} (${person.title})`), L("CRIME_AND_A_RANDOM_STRANGER")],
      ],
    ],
    btn: L("CRIME_AND_KIDNAP_THEM"),
    go: (index) => {
      const victim = targets[index];
      const first = victim ? victim.name.split(" ")[0] : "a stranger";
      const who = victim ? `${victim.rel.replace("your ", "my ")}, ${first},` : "a stranger";
      const capWho = victim ? `${victim.rel}, ${first},` : "a stranger";
      const age = victim ? victim.age : rint(18, 60);
      const gender = victim ? victim.g : chance(0.5) ? "m" : "f";
      const pronoun = gender === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
      const objPronoun = gender === "f" ? "her" : "him";
      const fighter = victim ? capFirst(capWho) : L("CRIME_AND_THE_STRANGER");
      const target = victim ? first : L("CRIME_AND_THE_STRANGER_2");
      const roll = Math.random();
      if (roll >= 0.45 && roll < 0.75) {
        const risky = age >= 16 && age <= 60;
        const caughtOdds = (risky ? 0.25 : 0.06) + (state.stats.Health < 40 ? 0.15 : 0);
        if (chance(caughtOdds)) {
          say(
            L("CRIME_AND_I_TRIED_TO_KIDNAP_BUT", { REPLACE: who.replace(/,$/, ""), TO_LOWER_CASE: pronoun.toLowerCase() }),
          );
          return notice(
            L("CRIME_AND_FOUGHT_BACK"),
            `${FL_I18N.L("CRIME_AND_FOUGHT_BACK_WHILE_YOU_TRIED", { FIGHTER: fighter, OBJ_PRONOUN: objPronoun })}<br><br>${FL_I18N.L("CRIME_AND_OVERPOWERED_YOU_AND_BEAT_YOU", { PRONOUN: pronoun })}`,
            () => die(L("CRIME_AND_A_BEATING_FROM_DURING_A", { TARGET: target })),
            true,
          );
        }
        const harm = risky ? rint(30, 60) : rint(12, 30);
        state.stats.Health = clamp(state.stats.Health - harm);
        hurt();
        renderStats();
        if (state.stats.Health <= 0) {
          say(
            L("CRIME_AND_I_TRIED_TO_KIDNAP_BUT", { REPLACE: who.replace(/,$/, ""), TO_LOWER_CASE: pronoun.toLowerCase() }),
          );
          return notice(
            L("CRIME_AND_FOUGHT_BACK"),
            L("CRIME_AND_FOUGHT_BACK_AND_LEFT_YOU", { FIGHTER: fighter }),
            () => die(L("CRIME_AND_INJURIES_FROM_A_BOTCHED_KIDNAPPING")),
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
            L("CRIME_AND_I_TRIED_TO_KIDNAP_BUT_2", { REPLACE: who.replace(/,$/, ""), TO_LOWER_CASE: pronoun.toLowerCase() }),
          );
          notice(
            L("CRIME_AND_FOUGHT_BACK"),
            `${FL_I18N.L("CRIME_AND_FOUGHT_BACK_WHILE_YOU_TRIED", { FIGHTER: fighter, OBJ_PRONOUN: objPronoun })}<br><br>${FL_I18N.L("CRIME_AND_BADLY_INJURED_YOU_AND_CALLED", { PRONOUN: pronoun })}`,
            null,
            true,
          );
          state.record++;
          return arrest("kidnapping");
        } else {
          say(
            L("CRIME_AND_I_TRIED_TO_KIDNAP_BUT_3", { REPLACE: who.replace(/,$/, ""), TO_LOWER_CASE: pronoun.toLowerCase() }),
          );
          return notice(
            L("CRIME_AND_FOUGHT_BACK"),
            `${FL_I18N.L("CRIME_AND_FOUGHT_BACK_WHILE_YOU_TRIED", { FIGHTER: fighter, OBJ_PRONOUN: objPronoun })}<br><br>${FL_I18N.L("CRIME_AND_BADLY_INJURED_YOU_BUT_YOU", { PRONOUN: pronoun })}`,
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
          say(L("CRIME_AND_I_KIDNAPPED_AND_COLLECTED_A", { WHO: who, USD: usd(ransom) }));
          return notice(
            FL_I18N.L("CRIME_AND_KIDNAPPING"),
            `${FL_I18N.L("CRIME_AND_YOU_KIDNAPPED_AND_DEMANDED_FOR", { CAP_WHO: capWho, USD: usd(ransom) })}<br><br>${FL_I18N.L("CRIME_AND_THE_RANSOM_WAS_PAID_AND")}`,
            null,
            true,
          );
        } else {
          say(L("CRIME_AND_I_KIDNAPPED_BUT_NOBODY_PAID", { WHO: victim ? who : "a stranger," }));
          return notice(
            FL_I18N.L("CRIME_AND_KIDNAPPING"),
            `${FL_I18N.L("CRIME_AND_YOU_KIDNAPPED_AND_DEMANDED_BUT", { CAP_WHO: capWho, USD: usd(ransom) })}<br><br>${FL_I18N.L("CRIME_AND_YOU_LET_THEM_GO")}`,
            null,
            true,
          );
        }
      }
      say(L("CRIME_AND_I_BUNGLED_THE_KIDNAPPING_OF", { REPLACE: who.replace(/,$/, "") }));
      notice(FL_I18N.L("CRIME_AND_BUSTED"), L("CRIME_AND_YOU_BUNGLED_THE_KIDNAPPING_OF", { CAP_WHO: capWho }), null, true);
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
    title: L("CRIME_AND_SELL_DRUGS"),
    lead: L("CRIME_AND_YOU_RE_THINKING_ABOUT_SELLING"),
    picks: [
      [
        L("CRIME_AND_PICK_A_BUYER"),
        [...targets.map((person) => `${person.name} (${person.title})`), L("CRIME_AND_A_STRANGER_ON_THE_STREET")],
      ],
      [L("CRIME_AND_PICK_A_DRUG"), STREET_DRUGS.map((pair) => capFirst(pair[0]))],
    ],
    btn: L("CRIME_AND_MAKE_THE_DEAL"),
    go: (index, drug) => {
      const buyer = targets[index];
      const [drugName, lo, hi] = STREET_DRUGS[drug];
      const amount = rint(lo, hi) * rint(1, 5);
      const who = buyer ? `${buyer.rel}, ${buyer.name.split(" ")[0]}` : "a stranger";
      const soldTo = buyer ? who + "," : who;
      const undercover = !buyer && chance(0.25);
      const roll = Math.random();
      if (undercover && !mods.neverCaught) {
        say(L("CRIME_AND_I_TRIED_TO_SELL_TO", { DRUG_NAME: drugName }));
        notice(FL_I18N.L("CRIME_AND_BUSTED"), L("CRIME_AND_THE_STRANGER_YOU_TRIED_TO", { DRUG_NAME: drugName }), null, true);
        state.record++;
        return arrest(L("CRIME_AND_DRUG_DEALING"));
      } else if (roll < 0.65 || mods.neverCaught) {
        state.money += amount;
        renderStats();
        chaChing();
        say(L("CRIME_AND_I_SOLD_TO_FOR", { DRUG_NAME: drugName, REPLACE: soldTo.replace("your ", "my "), USD: usd(amount) }));
        return notice(L("CRIME_AND_SELL_DRUGS"), L("CRIME_AND_YOU_SOLD_SOME_TO_FOR", { DRUG_NAME: drugName, SOLD_TO: soldTo, USD: usd(amount) }), null, true);
      } else if (roll < 0.85 || !buyer) {
        say(L("CRIME_AND_I_TRIED_TO_SELL_TO_2", { DRUG_NAME: drugName, REPLACE: who.replace("your ", "my ") }));
        return notice(
          L("CRIME_AND_SELL_DRUGS"),
          L("CRIME_AND_YOU_OFFERED_TO_SELL_SOME", { DRUG_NAME: drugName, WHO: who }),
          null,
          true,
        );
      } else {
        say(
          L("CRIME_AND_REPORTED_ME_TO_THE_POLICE", { CAP_FIRST: capFirst(soldTo.replace("your ", "my ")), DRUG_NAME: drugName }),
        );
        notice(
          FL_I18N.L("CRIME_AND_BUSTED"),
          L("CRIME_AND_REPORTED_YOU_TO_THE_POLICE", { CAP_FIRST: capFirst(soldTo), DRUG_NAME: drugName }),
          null,
          true,
        );
        state.record++;
        arrest(L("CRIME_AND_DRUG_DEALING"));
        return;
      }
    },
  });
}
const VANDAL_TARGETS = [
  L("CRIME_AND_A_CONVENIENCE_STORE"),
  L("CRIME_AND_YOUR_SCHOOL"),
  L("CRIME_AND_A_NEIGHBOR_S_CAR"),
  L("CRIME_AND_A_PARK_BENCH"),
  L("CRIME_AND_A_BUS_STOP"),
  L("CRIME_AND_A_POLICE_CAR"),
  "a church",
  L("CRIME_AND_THE_TOWN_HALL"),
];
const VANDAL_METHODS = [
  [L("CRIME_AND_SPRAY_PAINT_GRAFFITI_ON_IT"), L("CRIME_AND_SPRAY_PAINTED_GRAFFITI_ON"), 0.65],
  [L("CRIME_AND_SMASH_THE_WINDOWS"), L("CRIME_AND_SMASHED_THE_WINDOWS_OF"), 0.45],
  [L("CRIME_AND_EGG_IT"), "egged", 0.75],
  [L("CRIME_AND_TOILET_PAPER_IT"), "toilet-papered", 0.7],
  [L("CRIME_AND_KEY_IT"), "keyed", 0.55],
  [L("CRIME_AND_KICK_IT_UNTIL_IT_BREAKS"), L("CRIME_AND_KICKED_IN"), 0.5],
];
function vandalCard() {
  const targets = VANDAL_TARGETS.slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
  crimePickCard({
    icon: "vandalism",
    title: FL_I18N.L("CRIME_AND_VANDALISM"),
    lead: L("CRIME_AND_YOU_RE_THINKING_ABOUT_VANDALIZING"),
    picks: [
      [L("CRIME_AND_PICK_A_TARGET"), targets.map(capFirst)],
      [L("CRIME_AND_PICK_A_METHOD"), VANDAL_METHODS.map((pair) => pair[0])],
    ],
    btn: L("CRIME_AND_VANDALIZE_IT"),
    go: (index, method) => {
      const target = targets[index];
      const [, verb, risk] = VANDAL_METHODS[method];
      if (chance(risk - (target === "a police car" ? 0.3 : 0)) || mods.neverCaught) {
        state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6));
        renderStats();
        say(`I ${verb} ${target.replace("your ", "my ")}.`);
        return notice(FL_I18N.L("CRIME_AND_VANDALISM"), L("CRIME_AND_YOU_AND_GOT_AWAY_WITH", { VERB: verb, TARGET: target }), null, true);
      }
      say(L("CRIME_AND_I_GOT_CAUGHT_VANDALIZING", { REPLACE: target.replace("your ", "my ") }));
      busted("vandalism", target === "a police car" ? 3 : 1);
    },
  });
}
const BANK_WEAPONS = [
  [FL_I18N.L("CRIME_AND_SICKLE"), "a sickle"],
  [L("CRIME_AND_BB_GUN"), L("CRIME_AND_A_BB_GUN")],
  [L("CRIME_AND_TOY_GUN"), L("CRIME_AND_A_TOY_GUN")],
  [L("CRIME_AND_STUN_GUN"), L("CRIME_AND_A_STUN_GUN")],
  [FL_I18N.L("CRIME_AND_MACHETE"), "a machete"],
  [FL_I18N.L("CRIME_AND_KATANA"), "a katana"],
  [FL_I18N.L("CRIME_AND_CLEAVER"), "a cleaver"],
  [L("CRIME_AND_GOLF_CLUB"), L("CRIME_AND_A_GOLF_CLUB")],
  [L("CRIME_AND_MOLOTOV_COCKTAIL"), L("CRIME_AND_A_MOLOTOV_COCKTAIL")],
  [L("CRIME_AND_SILLY_STRING"), L("CRIME_AND_SILLY_STRING_2")],
  [L("CRIME_AND_SHARP_ACRYLIC_NAILS"), L("CRIME_AND_SHARP_ACRYLIC_NAILS_2")],
  [L("CRIME_AND_UNRAVELLED_PAPERCLIP"), L("CRIME_AND_AN_UNRAVELLED_PAPERCLIP")],
  [FL_I18N.L("CRIME_AND_PISTOL"), "a pistol"],
  [L("CRIME_AND_BASEBALL_BAT"), L("CRIME_AND_A_BASEBALL_BAT")],
  [L("CRIME_AND_BANANA_IN_MY_POCKET"), L("CRIME_AND_A_BANANA_IN_YOUR_POCKET")],
  [L("CRIME_AND_FAKE_BOMB"), L("CRIME_AND_A_FAKE_BOMB")],
];
const BANK_DISGUISES = [
  [L("CRIME_AND_PURGE_MASK"), L("CRIME_AND_IN_A_PURGE_MASK")],
  [L("CRIME_AND_GUY_FAWKES_MASK"), L("CRIME_AND_IN_A_GUY_FAWKES_MASK")],
  [L("CRIME_AND_FURRY_SUIT"), L("CRIME_AND_IN_A_FURRY_SUIT")],
  [L("CRIME_AND_SHREK_COSTUME"), L("CRIME_AND_IN_A_SHREK_COSTUME")],
  [L("CRIME_AND_WILLY_WONKA_COSTUME"), L("CRIME_AND_IN_A_WILLY_WONKA_COSTUME")],
  [L("CRIME_AND_BATMAN_SUIT"), L("CRIME_AND_IN_A_BATMAN_SUIT")],
  [L("CRIME_AND_SANTA_CLAUS_COSTUME"), L("CRIME_AND_AS_SANTA_CLAUS")],
  [L("CRIME_AND_POLICE_OFFICER"), L("CRIME_AND_AS_A_POLICE_OFFICER")],
  [L("CRIME_AND_HOMELESS_PERSON"), L("CRIME_AND_AS_A_HOMELESS_PERSON")],
  [L("CRIME_AND_SKI_MASK"), L("CRIME_AND_IN_A_SKI_MASK")],
  [L("CRIME_AND_CLOWN_MAKEUP"), L("CRIME_AND_IN_CLOWN_MAKEUP")],
  [L("CRIME_AND_PANTYHOSE_OVER_MY_FACE"), L("CRIME_AND_WITH_PANTYHOSE_OVER_YOUR_FACE")],
];
const BANK_GETAWAYS = [
  [FL_I18N.L("KID_EVENTS_BUS"), L("CRIME_AND_ON_A_BUS")],
  [FL_I18N.L("CRIME_AND_TAXI"), L("CRIME_AND_IN_A_TAXI")],
  [FL_I18N.L("FIGHT_EVENTS_SUBWAY"), L("CRIME_AND_ON_THE_SUBWAY")],
  [FL_I18N.L("CRIME_AND_TRAIN"), L("CRIME_AND_ON_A_TRAIN")],
  [L("CRIME_AND_POGO_STICK"), L("CRIME_AND_ON_A_POGO_STICK")],
  [L("CRIME_AND_ROLLER_SKATES"), L("CRIME_AND_ON_ROLLER_SKATES")],
  [L("CRIME_AND_ELECTRIC_SCOOTER"), L("CRIME_AND_ON_AN_ELECTRIC_SCOOTER")],
  [FL_I18N.L("CRIME_AND_HOVERBOARD"), L("CRIME_AND_ON_A_HOVERBOARD")],
  [L("CRIME_AND_STOLEN_CAR"), L("CRIME_AND_IN_A_STOLEN_CAR")],
  [FL_I18N.L("KID_EVENTS_BICYCLE"), L("CRIME_AND_ON_A_BICYCLE")],
  [L("CRIME_AND_ON_FOOT"), L("CRIME_AND_ON_FOOT_2")],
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
      (city) => L("CRIME_AND_COMMUNITY_BANK", { CITY: city }),
      () => L("CRIME_AND_CREDIT_UNION", { CITY_NAME: cityName }),
      (city) => L("CRIME_AND_SAVINGS_LOAN", { CITY: city }),
      () => L("CRIME_AND_FIRST_NATIONAL_BANK_OF", { CITY_NAME: cityName }),
      (city) => FL_I18N.L("CRIME_AND_TRUST", { CITY: city }),
      () => L("CRIME_AND_BANK_OF", { HOME_CITY: homeCity }),
      (city) => L("CRIME_AND_FEDERAL_CREDIT_UNION", { CITY: city }),
    ],
    4,
  ).map((makeName) => makeName(any(LAST)));
  const weapons = pickUnique(BANK_WEAPONS, 5);
  const disguises = pickUnique(BANK_DISGUISES, 5);
  const car = (state.cars || []).find((ownCar) => !ownCar.stolen);
  const getaways = [
    ...pickUnique(BANK_GETAWAYS, car ? 4 : 5),
    ...(car ? [[`My ${carName(car)}`, L("CRIME_AND_IN_YOUR", { CAR_NAME: carName(car) }), true]] : []),
  ];
  crimePickCard({
    icon: "bank",
    title: L("CRIME_AND_BANK_ROBBERY"),
    lead: L("CRIME_AND_YOU_ARE_PLANNING_A_BANK"),
    btn: L("CRIME_AND_ROB_IT"),
    picks: [
      [L("CRIME_AND_PICK_YOUR_BANK"), bankNames],
      [L("CRIME_AND_PICK_YOUR_WEAPON"), weapons.map((label) => label[0])],
      [L("CRIME_AND_PICK_YOUR_DISGUISE"), disguises.map((label) => label[0])],
      [L("CRIME_AND_PICK_YOUR_GETAWAY"), getaways.map((label) => label[0])],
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
          L("CRIME_AND_I_ROBBED_USING_WHILE_DISGUISED", { PLACE: place, REPLACE: weaponName.replace("your", "my"), REPLACE_2: disguiseName.replace("your", "my"), REPLACE_3: getawayName.replace("your", "my"), USD: usd(take) }),
        );
        return notice(
          L("CRIME_AND_SUCCESSFUL_HEIST"),
          `${FL_I18N.L("CRIME_AND_YOU_SUCCESSFULLY_ROBBED_USING_WHILE", { PLACE: place, WEAPON_NAME: weaponName, DISGUISE_NAME: disguiseName })}<br><br>${FL_I18N.L("CRIME_AND_YOU_ESCAPED_AND_MADE_OFF", { GETAWAY_NAME: getawayName, USD: usd(take) })}`,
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
      crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
      say(L("CRIME_AND_I_WAS_CAUGHT_TRYING_TO_2", { PLACE: place }));
      notice(
        L("CRIME_AND_HORRIBLE_HEIST"),
        `${FL_I18N.L("CRIME_AND_YOU_WERE_CAUGHT_TRYING_TO", { PLACE: place, WEAPON_NAME: weaponName, DISGUISE_NAME: disguiseName })}<br><br>${FL_I18N.L("CRIME_AND_THE_POLICE_HAVE_ARRIVED_TO")}`,
        () => busted(L("MARKET_HORSES_BANK_ROBBERY")),
        true,
      );
    },
  });
}
const ID_JOBS = [
  [FL_I18N.L("JOBS_CASHIER"), FL_I18N.L("JOBS_BARISTA"), FL_I18N.L("JOBS_JANITOR"), L("JOBS_BUS_DRIVER"), FL_I18N.L("RELATIONSHIPS_AND_STUDENT"), L("CRIME_AND_RETIRED_MAIL_CARRIER")],
  [FL_I18N.L("JOBS_ACCOUNTANT"), FL_I18N.L("JOBS_NURSE"), FL_I18N.L("JOBS_TEACHER"), FL_I18N.L("JOBS_ELECTRICIAN"), L("JOBS_REAL_ESTATE_AGENT"), L("CRIME_AND_RETIRED_TEACHER_2")],
  [FL_I18N.L("AVATAR_AND_SURGEON"), FL_I18N.L("JOBS_LAWYER"), L("CRIME_AND_INVESTMENT_BANKER"), L("CRIME_AND_SOFTWARE_ENGINEER"), FL_I18N.L("JOBS_DENTIST"), L("CRIME_AND_RETIRED_CEO")],
];
const ID_TAGS = [
  L("CRIME_AND_AN_ORDINARY_FACE_AN_EXTRAORDINARY"),
  L("CRIME_AND_NOBODY_CHECKS_THE_SIGNATURE_ANYWAY"),
  L("CRIME_AND_SAME_HEIGHT_SAME_HAIR_CLOSE"),
  L("CRIME_AND_A_SPOTLESS_CREDIT_SCORE_FOR"),
  L("CRIME_AND_THEY_NEVER_SHRED_THEIR_MAIL"),
  L("CRIME_AND_THEIR_PASSWORD_IS_PROBABLY_THEIR"),
];
const riskOf = (risk) =>
  risk < 35 ? [FL_I18N.L("MY_JOB_LOW"), "#2fa03b"] : risk < 65 ? [FL_I18N.L("MY_JOB_MODERATE"), "#f5841f"] : [FL_I18N.L("MY_JOB_HIGH"), "#d32f2f"];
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
      edu: kind === 2 ? L("JOBS_GRADUATE_SCHOOL") : kind ? FL_I18N.L("JOBS_UNIVERSITY") : L("JOBS_HIGH_SCHOOL"),
      marital: any([FL_I18N.L("RELATIONSHIPS_AND_SINGLE"), FL_I18N.L("HOUSING_CARS_MARRIED"), FL_I18N.L("RELATIONSHIPS_AND_DIVORCED"), age > 65 ? FL_I18N.L("HOUSING_CARS_WIDOWED") : FL_I18N.L("HOUSING_CARS_MARRIED")]),
      tag: any(ID_TAGS),
      risk: clamp(Math.round(wealth * 0.55 + diff * 0.35 + rint(0, 12))),
    };
  });
}
const idHead = () =>
  `<div class="jm-x" id="idtX" style="left:-14px;top:-14px">${X_RED}</div>
    <div class="ev-tag" style="margin-top:12px"><i class="idt-me"></i><span class="who">${state.first} ${SURNAME}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>`;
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
  [L("CRIME_AND_PHISHING_EMAIL"), 0.05, 1],
  [L("CRIME_AND_STEAL_THEIR_MAIL"), 0.02, 0.8],
  [L("CRIME_AND_DIG_THROUGH_THEIR_TRASH"), 0.08, 0.6],
  [L("CRIME_AND_CARD_SKIMMER_AT_A_GAS"), -0.03, 1.1],
  [L("CRIME_AND_PRETEND_TO_BE_THEIR_BANK"), 0.02, 1.2],
  [L("CRIME_AND_HACK_THEIR_SOCIAL_MEDIA"), -0.08, 1.4],
];
function identityTheftCard(people2 = idCandidates(), index = [0, 0]) {
  crimePickCard({
    icon: "idcard.png",
    title: L("CRIME_AND_IDENTITY_THEFT"),
    lead: L("CRIME_AND_YOU_RE_THINKING_ABOUT_STEALING"),
    btn: L("CRIME_AND_VIEW_IDENTITY"),
    sel: index,
    picks: [
      [
        L("CRIME_AND_PICK_YOUR_TARGET"),
        people2.map((person) => `${person.first} ${person.last} (${person.job}, ${person.age})`),
      ],
      [L("CRIME_AND_PICK_YOUR_METHOD"), ID_METHODS.map((pair) => pair[0])],
    ],
    go: (idx2, method) => identityProfile(people2, idx2, method),
  });
}
function identityProfile(people2, index, method) {
  const person = people2[index];
  const place = state.city || COUNTRIES[state.country][1];
  const [riskText, riskBar] = riskOf(person.risk);
  idOpen(
    `<h4><img src="act/profile.png" alt=""><span>${FL_I18N.L("CRIME_AND_IDENTITY_PROFILE")}</span></h4>
      <div class="idt-who">${faceTag(person, "idt-face")}<div><b>${person.first} ${person.last}</b><span>${FL_I18N.L("CRIME_AND_RISK")} <em style="color:${riskBar}">${riskText}</em></span></div></div>
      <table class="jc idt-tb"><tbody>${[
      [FL_I18N.L("GAME_HTML_AGE"), person.age],
      [FL_I18N.L("GAME_HTML_OCCUPATION"), person.job],
      [FL_I18N.L("SPEND_EVENTS_EDUCATION"), person.edu],
      [L("CRIME_AND_MARITAL_STATUS"), person.marital],
      [FL_I18N.L("WEB_AND_LOCATION_2"), place],
      [FL_I18N.L("CRIME_AND_METHOD"), ID_METHODS[method][0]],
    ]
      .map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`)
      .join(
        "",
      )}</tbody></table>
      <div class="ev-bars">${idBar(FL_I18N.L("HOUSING_CARS_WEALTH"), person.wealth)}${idBar(FL_I18N.L("CRIME_AND_SUSPICION"), person.risk, riskBar)}${idBar(FL_I18N.L("CRIME_AND_DIFFICULTY"), person.diff, riskOf(person.diff)[1])}${idBar(L("CRIME_AND_YOUR_CRIME_SKILL"), idSkill(), "#2fa03b")}</div>
      <div class="idt-tag">${person.tag}</div>
      <button class="jm-apply ev-btn" id="idtGo">${FL_I18N.L("CRIME_AND_ATTEMPT_IDENTITY_THEFT")}</button><button class="jm-apply ev-btn" id="idtBack">${FL_I18N.L("CRIME_AND_CHOOSE_SOMEONE_ELSE")}</button>`,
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
      L("CRIME_AND_I_STOLE_S_IDENTITY_OPENED", { FULL_NAME: fullName, CARDS: cards, VALUE: cards > 1 ? "s" : "", VALUE_2: person.g === "f" ? "her" : "his", USD: usd(gain) }),
    );
    return idOpen(
      `<h4><img src="crime/idcard.png" alt=""><span>${FL_I18N.L("CRIME_AND_IDENTITY_STOLEN")}</span></h4>
        <div class="idt-who">${faceTag(person, "idt-face")}<b>${fullName}</b></div>
        <div class="lead">${FL_I18N.L("CRIME_AND_YOU_PASSED_AS_OPENED_CREDIT", { FULL_NAME: fullName, VALUE: person.g === "f" ? "her" : "his" })}</div>
        <table class="jc idt-tb"><tbody><tr><td><b>${FL_I18N.L("CRIME_AND_MONEY_TAKEN")}</b> ${usd(gain)}</td></tr><tr><td><b>${FL_I18N.L("CRIME_AND_CREDIT_CARDS_OPENED")}</b> ${cards}</td></tr></tbody></table>
        <button class="jm-apply ev-btn hr-green" id="idtOk">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button>`,
      (done) => {
        document.getElementById("idtOk").onclick = () => {
          play("choice");
          done();
        };
      },
    );
  }
  crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
  say(L("CRIME_AND_I_WAS_CAUGHT_TRYING_TO_3", { FULL_NAME: fullName }));
  idOpen(
    `<img class="idt-cop" src="emoji/1f46e.png" alt=""><h4 class="idt-caught"><span>${FL_I18N.L("ARTTHEFT_CAUGHT_IN_THE_ACT")}</span></h4>
      <div class="lead">${FL_I18N.L("CRIME_AND_YOUR_ATTEMPT_TO_IMPERSONATE_RAISED", { FULL_NAME: fullName })}</div>
      <div class="idt-cons"><p>${FL_I18N.L("CRIME_AND_CONSEQUENCES")}</p><div class="ev-bars nb">${idBar(L("CRIME_AND_IDENTITY_ATTEMPT_FAILED"), 85, "#d32f2f")}${idBar(L("CRIME_AND_REPUTATION_DECREASED"), 60, "#f5841f")}${idBar(L("CRIME_AND_POLICE_ATTENTION_HIGH"), 85, "#d32f2f")}</div></div>
      <button class="jm-apply ev-btn" id="idtOk">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button>`,
    (done) => {
      document.getElementById("idtOk").onclick = () => {
        play("choice");
        done();
        screen.classList.remove("open");
        busted(L("CRIME_AND_IDENTITY_THEFT_2"));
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
      kind: FL_I18N.L("SETUP_AND_CRIME"),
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
      desc: L("CRIME_AND_WHAT_KIND_OF_MISCHIEF_DO"),
      choices: [
        [
          L("CRIME_AND_EGG_A_HOUSE"),
          () =>
            attempt(
              0.75,
              () =>
                fx(
                  {
                    Happiness: 5,
                  },
                  L("CRIME_AND_I_EGGED_A_HOUSE_IN"),
                ),
              "vandalism",
              1,
            ),
        ],
        [
          L("CRIME_AND_MAKE_A_PRANK_CALL"),
          () =>
            attempt(
              0.85,
              () =>
                fx(
                  {
                    Happiness: 4,
                  },
                  L("CRIME_AND_I_MADE_A_PRANK_CALL_2"),
                ),
              L("CRIME_AND_MAKING_PRANK_CALLS"),
              1,
            ),
        ],
        [
          L("CRIME_AND_SPRAY_GRAFFITI"),
          () =>
            attempt(
              0.6,
              () =>
                fx(
                  {
                    Happiness: 6,
                  },
                  L("CRIME_AND_I_SPRAY_PAINTED_GRAFFITI_ON"),
                ),
              "vandalism",
              1,
            ),
        ],
        [
          L("CRIME_AND_DING_DONG_DITCH"),
          () =>
            attempt(
              0.8,
              () =>
                fx(
                  {
                    Happiness: 4,
                  },
                  L("CRIME_AND_I_PLAYED_DING_DONG_DITCH"),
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
      desc: L("CRIME_AND_WHICH_STORE_DO_YOU_WANT"),
      choices: [
        [
          L("CRIME_AND_A_GROCERY_STORE"),
          () =>
            attempt(
              0.7,
              () =>
                fx(
                  {
                    Happiness: 3,
                  },
                  L("CRIME_AND_I_SHOPLIFTED_A_CANDY_BAR"),
                ),
              "shoplifting",
              1,
            ),
        ],
        [
          L("CRIME_AND_A_CLOTHING_STORE"),
          () =>
            attempt(
              0.55,
              () => steal(rint(40, 200), L("CRIME_AND_I_SHOPLIFTED_A_JACKET_FROM")),
              "shoplifting",
              1,
            ),
        ],
        [
          L("CRIME_AND_AN_ELECTRONICS_STORE"),
          () =>
            attempt(
              0.4,
              () =>
                steal(
                  rint(300, 1200),
                  L("CRIME_AND_I_SHOPLIFTED_A_PAIR_OF"),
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
      desc: L("CRIME_AND_YOU_SPOT_A_YEAR_OLD", { FIRST: newPerson.first, AGE: newPerson.age, KID: newPerson.kid, VALUE: newPerson.he === "he" ? "his" : "her" }),
      choices: [
        [
          L("CRIME_AND_GRAB_THE_WALLET"),
          () =>
            attempt(
              0.6,
              () => steal(rint(5, 400), L("CRIME_AND_I_PICKPOCKETED_AND_GOT_AWAY", { FIRST: newPerson.first })),
              "pickpocketing",
              1,
            ),
        ],
        [L("CRIME_AND_BACK_OUT"), () => L("CRIME_AND_I_CHICKENED_OUT_OF_PICKPOCKETING", { FIRST: newPerson.first })],
      ],
    });
  }
  if (kind === "porch") {
    return openMenu({
      desc: L("CRIME_AND_THERE_S_A_PACKAGE_SITTING"),
      choices: [
        [
          L("CRIME_AND_STEAL_IT"),
          () =>
            attempt(
              0.75,
              () => {
                const [loot, value] = pickR([
                  [L("CRIME_AND_A_PAIR_OF_SNEAKERS"), 90],
                  [L("CRIME_AND_A_PHONE_CASE"), 15],
                  [L("CRIME_AND_A_SMART_SPEAKER"), 60],
                  [L("CRIME_AND_A_BOX_OF_DOG_FOOD"), 30],
                  [L("CRIME_AND_A_DESIGNER_HANDBAG"), 400],
                  [L("MONEY_AND_A_GAMING_CONSOLE"), 450],
                  [L("CRIME_AND_A_BAG_OF_SOCKS"), 8],
                ]);
                return steal(value, L("CRIME_AND_I_STOLE_A_PACKAGE_OFF", { LOOT: loot }));
              },
              L("CRIME_AND_MAIL_THEFT"),
              1,
            ),
        ],
        [L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => L("CRIME_AND_I_LEFT_MY_NEIGHBOR_S")],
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
      desc: L("CRIME_AND_A_CARGO_TRAIN_FULL_OF"),
      choices: [
        [
          L("CRIME_AND_ROB_IT"),
          () =>
            attempt(
              0.2,
              () => steal(rint(100000, 2000000), L("CRIME_AND_I_ROBBED_A_TRAIN_AND")),
              L("MARKET_HORSES_TRAIN_ROBBERY"),
              4,
            ),
        ],
        [L("CRIME_AND_BACK_OUT"), () => L("CRIME_AND_I_CHICKENED_OUT_OF_ROBBING")],
      ],
    });
  }
  if (kind === "embezzle") {
    const pay = state.job.pay || 30000;
    const embezzle = (amount, odds) =>
      attempt(
        odds,
        () => steal(amount, L("CRIME_AND_I_EMBEZZLED_FROM", { USD: usd(amount), EMP: state.job.emp || "work" })),
        "embezzlement",
        3,
      );
    return openMenu({
      desc: L("CRIME_AND_HOW_MUCH_DO_YOU_WANT", { EMP: state.job.emp || L("CRIME_AND_YOUR_EMPLOYER") }),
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
    return notice(who, L("CRIME_AND_THERE_IS_NOBODY_IN_YOUR"));
  }
}
