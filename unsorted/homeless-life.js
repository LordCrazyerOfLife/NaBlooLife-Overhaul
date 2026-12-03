/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const MAX_ACTS = 4;

  const hasLife = () =>
    !!(typeof state !== "undefined" && state && state.homeless && !state.prison && !state.dead);

  const actsLeft = () => {
    if (!hasLife()) return 0;
    if (state.homelessActsYear !== state.age) {
      state.homelessActsYear = state.age;
      state.homelessActs = 0;
    }
    return Math.max(0, MAX_ACTS - (Number(state.homelessActs) || 0));
  };

  const spend = () => {
    if (!hasLife()) return false;
    if (actsLeft() <= 0) {
      if (typeof notice === "function")
        notice(
          "No actions left",
          "You have used all four survival actions this year. Age up to get more.",
          null,
          !0,
        );
      return false;
    }
    state.homelessActs = (Number(state.homelessActs) || 0) + 1;
    return true;
  };

  const cash = (n) => {
    state.money = Math.max(0, (Number(state.money) || 0) + n);
  };

  const stat = (key, n) => {
    if (!state.stats) state.stats = {};
    state.stats[key] = clamp((Number(state.stats[key]) || 0) + n);
  };

  const finish = (text, title, body) => {
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(text);
    if (title && typeof notice === "function") setTimeout(() => notice(title, body, null, !0), 60);
  };

  const leftText = () => {
    const n = actsLeft();
    return `${n} survival action${n === 1 ? "" : "s"} left this year`;
  };

  const choose = (title, icon, lead, options, run) => {
    if (!hasLife()) return;
    if (actsLeft() <= 0) {
      if (typeof notice === "function")
        notice(
          "No actions left",
          "You have used all four survival actions this year. Age up to get more.",
          null,
          !0,
        );
      return;
    }
    if (typeof play === "function") play("choice");
    if (typeof jCard !== "function") return;
    jCard({
      tag: "Survival",
      iconSrc: icon,
      title,
      close: !0,
      lead: `${lead}<br><br>You have <b>${leftText()}</b>.`,
      choices: options.map((o) => [o, () => run(o)]),
    });
  };

  const simpleCard = (title, icon, lead, label, run) => {
    if (!hasLife()) return;
    if (typeof play === "function") play("choice");
    if (typeof jCard !== "function") return run();
    jCard({
      tag: "Survival",
      iconSrc: icon,
      title,
      close: !0,
      lead: `${lead}<br><br>You have <b>${leftText()}</b>.`,
      choices: [[label, run]],
    });
  };

  // ------------------------------------------------------------------ scavenge
  const SCAV = {
    "Dumpster behind restaurant": {
      low: "dumpster behind the restaurant",
      cash: [2, 18],
      food: 0.45,
      sick: 0.18,
      value: 0,
      guard: 0.02,
    },
    "Park bins": {
      low: "park bins",
      cash: [2, 12],
      food: 0.25,
      sick: 0.14,
      value: 0,
      guard: 0.02,
    },
    Junkyard: {
      low: "junkyard",
      cash: [8, 40],
      food: 0.1,
      sick: 0.12,
      value: 0.12,
      guard: 0.15,
    },
    "Construction site": {
      low: "construction site",
      cash: [10, 40],
      food: 0.08,
      sick: 0.1,
      value: 0.1,
      guard: 0.12,
    },
  };

  function scavenge(area) {
    if (!spend()) return false;
    const key = SCAV[area] ? area : pickR(Object.keys(SCAV));
    const a = SCAV[key];
    if (a.value && chance(a.value)) {
      const m = rint(50, 300);
      cash(m);
      finish(
        `I found something valuable in the ${a.low} and sold it for ${usd(m)}.`,
        "Lucky find",
        `You found something worth selling in the ${a.low}. You got ${usd(m)} for it.`,
      );
    } else if (chance(a.guard)) {
      stat("Happiness", -rint(2, 6));
      finish(
        `I got caught by a guard digging through the ${a.low}, and he chased me off.`,
        "Caught snooping",
        `A guard saw you digging through the ${a.low} and ran you off.`,
      );
    } else if (chance(a.sick)) {
      stat("Health", -rint(3, 9));
      finish(
        `I ate something rotten from the ${a.low} and got sick.`,
        "Food poisoning",
        `You ate something spoiled from the ${a.low} and spent the rest of the day sick.`,
      );
    } else if (chance(0.08)) {
      stat("Health", -rint(2, 6));
      finish(
        `I cut myself on something sharp in the ${a.low} and the wound got infected.`,
        "Injury",
        `You cut yourself on something sharp in the ${a.low}. The wound got infected.`,
      );
    } else if (chance(a.food)) {
      stat("Health", rint(2, 6));
      finish(
        `I found some leftover food in the ${a.low}. It wasn't pretty, but it was food.`,
        "Found food",
        `You found enough food in the ${a.low} to get through the day.`,
      );
    } else if (chance(0.65)) {
      const m = rint(a.cash[0], a.cash[1]);
      cash(m);
      finish(
        `I collected cans and scrap from the ${a.low} and sold it for ${usd(m)}.`,
        "Scrap money",
        `You collected cans and scrap and sold it for ${usd(m)}.`,
      );
    } else {
      finish(`I searched the ${a.low} and found nothing but trash.`);
    }
    return true;
  }

  // ----------------------------------------------------------------------- beg
  const BEG = {
    "Subway station": "at the subway station",
    "Supermarket entrance": "outside the supermarket",
    Downtown: "downtown",
    "Church steps": "on the church steps",
  };

  function beg(place) {
    if (!spend()) return false;
    const key = BEG[place] ? place : pickR(Object.keys(BEG));
    const where = BEG[key];
    const looks = Number(state.stats && state.stats.Looks) || 50;
    let m = rint(0, 35);
    if (looks >= 65) m = Math.min(35, m + rint(1, 8));
    else if (looks <= 35) m = Math.max(0, m - rint(1, 6));
    const night = "night" in state ? !!state.night : chance(0.3);
    if (night) m = Math.round(m * 0.6);
    cash(m);
    if (chance(0.12)) {
      stat("Happiness", -rint(1, 3));
      finish(
        `I begged ${where} and made ${usd(m)} before the police moved me along.`,
        "Moved along",
        `The police told you to move along ${where}. You still made ${usd(m)}.`,
      );
    } else if (chance(0.18)) {
      stat("Health", rint(2, 5));
      finish(
        `I begged ${where}. A stranger handed me a sandwich, and I made ${usd(m)} too.`,
        "A kind stranger",
        `Someone gave you food ${where}. You also collected ${usd(m)} in change.`,
      );
    } else if (chance(0.15)) {
      stat("Happiness", -rint(2, 6));
      finish(
        `I begged ${where} and someone called me a loser. I still made ${usd(m)}.`,
        "Insulted",
        `A stranger insulted you ${where}. You still collected ${usd(m)}.`,
      );
    } else if (m === 0) {
      finish(`I begged ${where} and nobody gave me a thing.`);
    } else {
      finish(`I begged ${where} and made ${usd(m)} in change.`);
    }
    return true;
  }

  // --------------------------------------------------------------------- steal
  const STEAL = {
    "Corner store": [10, 45, 0.3],
    Supermarket: [15, 70, 0.35],
    Pharmacy: [20, 90, 0.38],
    "Clothing store": [25, 120, 0.4],
  };

  function steal(store) {
    if (!spend()) return false;
    const key = STEAL[store] ? store : pickR(Object.keys(STEAL));
    const [lo, hi, caught] = STEAL[key];
    if (chance(caught)) {
      if (typeof busted === "function") busted("shoplifting");
      else {
        cash(-rint(10, 50));
        stat("Happiness", -rint(3, 8));
      }
      finish(
        `I tried to steal from the ${key.toLowerCase()} and got caught.`,
        "Caught stealing",
        `You were caught shoplifting at the ${key.toLowerCase()}. The police were called.`,
      );
    } else if (chance(0.25)) {
      stat("Health", rint(2, 5));
      finish(
        `I stole some food from the ${key.toLowerCase()} and ate it before anyone noticed.`,
        "Stolen meal",
        `You stole food from the ${key.toLowerCase()} and got away with it.`,
      );
    } else {
      const m = rint(lo, hi);
      cash(m);
      finish(
        `I stole from the ${key.toLowerCase()} and sold the goods for ${usd(m)}.`,
        "Clean getaway",
        `You stole goods from the ${key.toLowerCase()} and sold them for ${usd(m)}.`,
      );
    }
    if (typeof mischief === "function") mischief();
    return true;
  }

  // --------------------------------------------------------------------- fight
  function fight() {
    if (!spend()) return false;
    const st = state.stats || {};
    const strength = Number(
      st.Strength != null ? st.Strength : state.strength != null ? state.strength : st.Health != null ? st.Health : 50,
    );
    const health = Number(st.Health) || 0;
    const odds = Math.max(0.2, Math.min(0.85, 0.3 + (strength + health) / 400));
    if (chance(odds)) {
      const m = rint(5, 60);
      cash(m);
      stat("Health", -rint(0, 3));
      stat("Happiness", rint(0, 3));
      finish(
        `I fought another homeless person for some change and won ${usd(m)}.`,
        "Won the fight",
        `You won the fight and took ${usd(m)}.`,
      );
    } else {
      stat("Health", -rint(3, 10));
      stat("Happiness", -rint(2, 6));
      const lost = Math.min(Number(state.money) || 0, rint(0, 20));
      cash(-lost);
      if (chance(0.08)) {
        stat("Health", -rint(6, 12));
        finish(
          `I lost the fight, got hurt, and woke up in the hospital. They took my ${usd(lost)}.`,
          "Hospital",
          `You lost the fight and woke up in the hospital. They took the ${usd(lost)} you had left.`,
        );
      } else {
        finish(
          `I lost the fight and got hurt. They took ${usd(lost)} from me.`,
          "Lost the fight",
          `You lost the fight and they took ${usd(lost)} from you.`,
        );
      }
    }
    return true;
  }

  // --------------------------------------------------------------------- chaos
  const CHAOS = {
    "Smash windows": "I smashed the windows of an empty building",
    "Flip a food cart": "I flipped a food cart",
    "Start a fire in a trash can": "I started a fire in a trash can",
    "Scream at traffic": "I screamed at passing traffic",
  };

  function chaos(action) {
    if (!spend()) return false;
    const key = CHAOS[action] ? action : pickR(Object.keys(CHAOS));
    const line = CHAOS[key];
    if (state.art && typeof state.art.fame === "number")
      state.art.fame = clamp(state.art.fame - rint(1, 3));
    stat("Happiness", rint(1, 5));
    if (typeof mischief === "function") mischief();
    if (chance(0.55)) {
      if (typeof busted === "function") busted("vandalism");
      finish(`${line} and the police grabbed me.`, "Busted", "You were arrested for vandalism.");
    } else if (chance(0.25)) {
      const m = rint(2, 15);
      cash(m);
      finish(
        `${line}. Some change fell out of the chaos and I grabbed ${usd(m)}.`,
        "Chaos pays",
        `You caused chaos and grabbed ${usd(m)} that fell out of the mess.`,
      );
    } else if (chance(0.2)) {
      stat("Health", rint(1, 4));
      finish(`${line} and found half a sandwich in the mess.`, "Chaos dinner", "At least you ate.");
    } else if (chance(0.5)) {
      finish(
        `${line}. A crowd filmed it and someone yelled, "Do it again!"`,
        "Caught on camera",
        "A crowd filmed your chaos. At least somebody enjoyed it.",
      );
    } else {
      finish(`${line}. Nobody cared.`);
    }
    return true;
  }

  // ------------------------------------------------------------------- shelter
  function shelter() {
    if (!spend()) return false;
    if (chance(0.2)) {
      stat("Happiness", -rint(2, 5));
      finish(
        "I got to the shelter too late and every bed was taken. I slept outside.",
        "Shelter full",
        "The shelter was full, so you slept outside again.",
      );
    } else {
      stat("Health", rint(3, 7));
      finish("I slept at the shelter and got a warm bed for the night.", "Safe night", "You slept in a warm bed at the shelter.");
    }
    return true;
  }

  // --------------------------------------------------------------------- menu
  const row = (id, icon, title, sub, dots) =>
    `<div class="row" id="${id}"><img src="${icon}" alt=""><div class="t"><b>${title}</b><span>${sub}</span></div>${dots}</div>`;

  function rowsHtml() {
    if (!hasLife()) return "";
    const n = actsLeft();
    const dots = n > 0 ? CHEV : "";
    const sec = `Survival · ${n} action${n === 1 ? "" : "s"} left this year`;
    return (
      `<div class="sec">${sec}</div>` +
      row("hlScavenge", "emoji/1f5d1-fe0f.png", "Scavenge", "Search dumpsters, bins, junkyards and construction sites", dots) +
      row("hlBeg", "emoji/1f4b0.png", "Beg in the street", "Ask strangers for spare change", dots) +
      row("hlSteal", "act/crime.png", "Steal from a shop", "Steal food or goods and hope nobody notices", dots) +
      row("hlFight", "act/fight.png", "Fight for change", "Fight another homeless person for a few coins", dots) +
      row("hlChaos", "emoji/1f4a5.png", "Cause chaos", "Smash things, flip carts, start fires or scream at traffic", dots) +
      row("hlShelter", "emoji/1f6cf-fe0f.png", "Shelter", "Sleep in a shelter bed for the night", dots)
    );
  }

  const openScavenge = () =>
    choose("Scavenge", "emoji/1f5d1-fe0f.png", "Where do you want to look for food and valuables?", Object.keys(SCAV), scavenge);
  const openBeg = () =>
    choose("Beg in the street", "emoji/1f4b0.png", "Where do you want to beg for change?", Object.keys(BEG), beg);
  const openSteal = () =>
    choose("Steal from a shop", "act/crime.png", "Which store do you want to rob?", Object.keys(STEAL), steal);
  const openChaos = () =>
    choose("Cause chaos", "emoji/1f4a5.png", "What kind of chaos do you want to cause?", Object.keys(CHAOS), chaos);
  const openFight = () =>
    simpleCard(
      "Fight for change",
      "act/fight.png",
      "Another homeless person has a few coins. Do you want to fight them for it?",
      "Fight for change",
      fight,
    );
  const openShelter = () =>
    simpleCard("Shelter", "emoji/1f6cf-fe0f.png", "Sleep in a shelter bed tonight?", "Sleep at the shelter", shelter);

  function boot() {
    if (typeof openActivities !== "function" || typeof sList === "undefined" || !document.getElementById("ageBtn"))
      return setTimeout(boot, 250);
    const orig = openActivities;
    window.openActivities = openActivities = function () {
      const r = orig.apply(this, arguments);
      try {
        const html = rowsHtml();
        if (html && sList) {
          const all = [...sList.querySelectorAll(".sec")].find((e) => "All" === e.textContent.trim());
          all ? all.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("afterbegin", html);
          const bind = (id, fn) => {
            const el = document.getElementById(id);
            if (el) el.onclick = fn;
          };
          bind("hlScavenge", openScavenge);
          bind("hlBeg", openBeg);
          bind("hlSteal", openSteal);
          bind("hlFight", openFight);
          bind("hlChaos", openChaos);
          bind("hlShelter", openShelter);
        }
      } catch (e) {
        if (window.console) console.warn("[homeless-life] menu", e);
      }
      return r;
    };
  }

  function wireAge() {
    const btn = document.getElementById("ageBtn");
    if (!btn) return setTimeout(wireAge, 250);
    let seen = state.age;
    btn.addEventListener("click", () => {
      if (state.age === seen) return;
      seen = state.age;
      state.homelessActs = 0;
      state.homelessActsYear = state.age;
    });
  }

  wireAge();
  boot();

  window.HOMELESS = {
    MAX_ACTS,
    hasLife,
    left: actsLeft,
    scavenge,
    beg,
    steal,
    fight,
    chaos,
    shelter,
    rowsHtml,
    SCAV,
    BEG,
    STEAL,
    CHAOS,
  };
})();
