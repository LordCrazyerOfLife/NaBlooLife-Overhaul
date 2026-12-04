// Spirits and ghosts, found items, celebrity feuds, prayer, paranormal events, the casino and blackjack,
// the 3D globe, Mind & Body activities (diets, memory test) and custom dropdowns.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. SPIRITS AND GHOSTS (line 27)
//  2. FANS, FAME AND BIRTHDAY HAUNTINGS (line 182)
//  3. FOUND ITEMS (line 276)
//  4. CELEBRITY FEUDS (line 642)
//  5. ANXIETY AND THE RANDOM YEARLY EVENTS (line 735)
//  6. PRAYER AND THE HEIRLOOM BUTTON (line 778)
//  7. CURSING THE DEVS AND PRAYER OFFERS (line 901)
//  8. PARANORMAL PHENOMENA (line 991)
//  9. CASINO (line 1189)
//  10. GOLDEN NEKO AND THE BLACKJACK TABLE (line 1327)
//  11. CURRENCY SYMBOLS ON THE PHONE (line 1605)
//  12. 3D GLOBE (line 1643)
//  13. MIND AND BODY: SHARED HELPERS AND ACTIVITY LIST (line 2427)
//  14. DIETS (line 2599)
//  15. MIND AND BODY ACTIVITIES (line 2827)
//  16. MEMORY TEST (line 3288)
//  17. CUSTOM DROPDOWNS (line 3419)

// =================================================================================================
// 1. SPIRITS AND GHOSTS
// =================================================================================================
/** Spirits list for one property: each ghost with a face and an activeness bar. */
function openSpirits(property) {
  const ghosts = ensureGhosts(property);
  sTitle.textContent = "SPIRITS";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openPropertyScreen(property);
  sList.innerHTML = ghosts
    .map(
      (ghost, index) =>
        `<div class="row sm" data-gh="${index}"><i class="ghf" data-gi="${index}"></i><div class="t"><b>${ghost.name} <em>(Ghost)</em></b><div class="rel">Activeness <i><u style="width:${Math.max(2, ghost.active)}%;background:#f5841f"></u></i></div></div>${DOTS}</div>`,
    )
    .join("");
  sList.querySelectorAll("i.ghf").forEach((face) => {
    const ghost = ghosts[+face.dataset.gi];
    face.replaceWith(npcFace(ghost.look, ghost.g, ghost.age, "happy", "face"));
  });
  sList.querySelectorAll("[data-gh]").forEach(
    (row) =>
      (row.onclick = () => {
        play("ghost");
        ghostCard(property, ghosts[+row.dataset.gh]);
      }),
  );
  sList.scrollTop = 0;
}
/** Ghost profile card with Exorcise and Summon buttons. */
function ghostCard(property, ghost) {
  const bar = (label, value, color) =>
    `<b>${label}</b><i><u style="width:${Math.max(value, 2)}%;background:${color}"></u></i>`;
  ev.classList.remove("death18");
  ev.innerHTML = `<div data-ghost><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${ghost.name}</span><span class="kind">Ghost</span></div>\n      <h4><img src="act/profile.png"><span>Profile</span></h4>\n      <table class="prof"><tbody><tr><td><b>Name:</b> ${ghost.name}</td></tr><tr><td><b>Entity:</b> Ghost</td></tr></tbody></table>\n      <div class="ev-bars">${bar("Friendliness", ghost.friend, barCol(ghost.friend))}${bar("Activeness", ghost.active, "#f5841f")}</div>\n      <button class="jm-apply ev-btn" data-gc="exorcise">Exorcise it</button><button class="jm-apply ev-btn" data-gc="summon">Try to summon it</button></div>`;
  ev.querySelector(".ev-av").replaceWith(npcFace(ghost.look, ghost.g, ghost.age, "happy", "ev-av"));
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = () => {
    play("dismiss");
    close();
  };
  ev.querySelector('[data-gc="exorcise"]').onclick = () => {
    close();
    setTimeout(() => exorcismCard(property, ghost), 80);
  };
  ev.querySelector('[data-gc="summon"]').onclick = () =>
    iosConfirm("Confirm", `Are you sure you want to try to summon ${ghost.name}?`, () => {
      close();
      summonGhost(property, ghost);
    });
  evWrap.classList.add("open");
}
/** Exorcist offer. Price is a random 150 to 600; banishing a ghost depends on its activeness. */
function exorcismCard(property, ghost) {
  const price = ep(rint(15, 60) * 10);
  const propLower = property.name.toLowerCase();
  jCard({
    tag: "Ghost",
    person: {
      name: ghost.name,
      look: ghost.look,
      g: ghost.g,
      age: ghost.age,
    },
    iconSrc: "ghost/exorcism.png",
    title: "Exorcism",
    close: true,
    lead: `Hire your local exorcist to perform an exorcism on ${ghost.name} today!`,
    rows: [["Cost", usd(price)]],
    choices: [
      [
        "Hire the exorcist",
        () => {
          if (state.money < price) {
            return notice("Flat broke", "You can't afford the exorcist.", null, true, brokeRows(price));
          }
          state.money -= price;
          renderStats();
          snapClose();
          // Calmer ghosts (low activeness) are easier to banish.
          if (chance(0.25 + (100 - ghost.active) / 160)) {
            property.ghosts.splice(property.ghosts.indexOf(ghost), 1);
            say(`I hired an exorcist who banished ${ghost.name} from my ${propLower}.`);
            if (property.ghosts.length) {
              return notice(
                "The power compels you",
                `The exorcist banished ${ghost.name} from your ${propLower}.`,
              );
            }
            property.sprite = property.sprite.replace(/-haunted$/, "");
            property.name = property.name.replace(/^Haunted /, "");
            property.price = Math.round(property.price / 0.7);
            return notice(
              "The power compels you",
              `The exorcist banished ${ghost.name}. Your ${property.name.toLowerCase()} is no longer haunted!`,
            );
          }
          ghost.active = clamp(ghost.active + rint(3, 10));
          say(`I tried to have ${ghost.name} exorcised from my ${propLower}, but it failed.`);
          notice("The power is uncompelling", `Your attempt to exorcise ${ghost.name} failed.`);
          return;
        },
      ],
    ],
  });
}
/** Summon a ghost. A friendly ghost (friend 50+) chats; an unfriendly one trashes a property. */
function summonGhost(property, ghost) {
  snapClose();
  const after = null;
  // Chance grows with activeness.
  if (chance(0.15 + ghost.active / 200)) {
    play("ghost");
    if (ghost.friend >= 50) {
      ghost.friend = clamp(ghost.friend + rint(2, 6));
      fx(
        {
          Happiness: +rint(3, 8),
        },
        "",
      );
      say(`I summoned ${ghost.name}. We had a pleasant chat.`);
      return notice(
        "Spooky encounter",
        `${ghost.name} appeared before you, smiled, and floated around the room for a while.`,
        after,
        true,
      );
    } else {
      ghost.friend = clamp(ghost.friend - rint(1, 4));
      property.cond = Math.max(0, property.cond - rint(2, 6));
      fx(
        {
          Happiness: -rint(3, 8),
          Health: -rint(1, 5),
        },
        "",
      );
      say(`I summoned ${ghost.name}, who trashed my ${property.name.toLowerCase()}.`);
      notice(
        "Poltergeist!",
        `${ghost.name} appeared in a rage and hurled furniture across the room!`,
        after,
        true,
      );
      return;
    }
  } else {
    say(`I tried to summon ${ghost.name}, but nothing happened.`);
    return notice("No luck", `You were unable to summon ${ghost.name}.`, after, true);
  }
}
// =================================================================================================
// 2. FANS, FAME AND BIRTHDAY HAUNTINGS
// =================================================================================================
/** Random event: fans want you to join a social network you have not joined yet. */
function fansWantSocial() {
  const available = SOCIALS.filter(
    ([key, , , , , minAge]) =>
      !state.social[key] && state.age >= minAge && key !== "onlyfans" && socLive(key) && !NON_SOCIAL.has(key),
  ).map((entry) => socOf(entry[0]));
  if (!available.length) {
    return;
  }
  const [siteKey, siteName] = any(available);
  const article = /^[AEIOU]/.test(siteName) ? "an" : "a";
  jCard({
    tag: "Social",
    iconSrc: `social/${siteKey}.png`,
    title: siteName,
    surprise: true,
    lead: `Your fans are demanding that you join ${siteName}.<br><br>What will you do?`,
    choices: [
      [
        `Sign up for ${siteName}`,
        () =>
          pickEmail(siteName, (email) =>
            signUpWithPw(siteKey, siteName, email, () =>
              notice(
                pickR(["Need...followers...", "Building a community", "Hello, world"]),
                `You signed up for ${article} ${siteName} account on ${email}.`,
              ),
            ),
          ),
      ],
      [
        "Stay away from it",
        () => {
          say(`I ignored my fans' demands to join ${siteName}.`);
          if (chance(0.3)) {
            state.art.fame = clamp(state.art.fame - rint(1, 3));
          }
          renderStats();
        },
      ],
    ],
  });
}
ageBtnEl.addEventListener("click", () => {
  if (!state.dead) {
    for (const prop of state.props) {
      for (const ghost of prop.ghosts || []) {
        ghost.active = clamp(ghost.active + rint(-6, 6));
        if (chance(ghost.active / 900)) {
          say(`${ghost.name} kept me up all night in my ${prop.name.toLowerCase()}.`);
          fx(
            {
              Happiness: -rint(1, 4),
            },
            "",
          );
          queuePopup(() => {
            play("ghost");
            notice(
              "Things that go bump",
              `${ghost.name} rattled chains and moaned all night long in your ${prop.name.toLowerCase()}.`,
            );
          });
        }
      }
    }
  }
});
ageBtnEl.addEventListener("click", () => {
  const art = state.art;
  if (state.dead || !art || !art.fameOn) {
    return;
  }
  const change = chance(0.12) ? rint(8, 15) * (chance(0.5) ? 1 : -1) : rint(-5, 5);
  art.fame = Math.max(1, Math.min(100, art.fame + change));
  renderStats();
  let total = 0;
  for (const social in state.social) {
    const account = state.social[social];
    if (account.banned || notSocial(social)) {
      continue;
    }
    const gain = Math.round(art.fame ** 2 * rint(8, 45) * (1 + account.momentum * 0.1));
    account.subs += gain;
    total += gain;
  }
  if (total) {
    say(`My fame earned me ${fmtN(total)} new followers on social media.`);
  }
  socialStarCheck();
});
// =================================================================================================
// 3. FOUND ITEMS
// =================================================================================================
/** Found items (modern era): [name, phrase, image]. Drugs are in FOUND_DRUGS. */
const FOUND_ITEMS = [
  ["Man Purse", "man purse", "emoji/1f45c.png"],
  ["Wallet", "wallet", "emoji/1f45b.png"],
  ["Purse", "purse", "emoji/1f45c.png"],
  ["Briefcase", "briefcase", "emoji/1f4bc.png"],
  ["Backpack", "backpack", "found/backpack.png"],
  ["Gold Watch", "gold watch", "found/watch-gold.png"],
  ["Cell Phone", "cell phone", "emoji/1f4f1.png"],
];
/** Found drugs: [name, phrase, image, kind]. Kind decides what happens if you use it. */
const FOUND_DRUGS = [
  ["Pills", "bag of pills", "found/pill.png", "pills"],
  ["Weed", "bag of weed", "found/weed.png", "weed"],
  ["Syringe", "used syringe", "found/syringe.png", "heroin"],
  ["Mushrooms", "bag of mushrooms", "found/mushroom.png", "shrooms"],
  ["White Powder", "bag of white powder", "found/pill.png", "cocaine"],
];
/** Found items (old-west era): [name, phrase, image, kind, gun key, value]. Value 0 is worthless. */
const FOUND_OLD = [
  ["Rifle", "lever-action rifle", "hunt/lever.png", "gun", "lever", 250],
  ["Shotgun", "double-barrel shotgun", "hunt/shotgun.png", "gun", "shotgun", 200],
  ["Revolver", "loaded revolver", "freelife/apple/1f52b.png", "cash", null, 300],
  ["Bowie Knife", "bowie knife", "freelife/apple/1f52a.png", "cash", null, 60],
  ["Pocket Watch", "gold pocket watch", "found/watch-gold.png", "cash", null, 900],
  ["Coin Purse", "leather coin purse", "freelife/apple/1f45b.png", "cash", null, 400],
  ["Carpetbag", "carpetbag", "freelife/apple/1f45c.png", "cash", null, 300],
  ["Gold Nugget", "gold nugget", "freelife/apple/1faa8.png", "cash", null, 1500],
  ["Greenbacks", "roll of greenbacks", "freelife/apple/1f4b5.png", "cash", null, 700],
  ["Money Sack", "sack of silver dollars", "freelife/apple/1f4b0.png", "cash", null, 2000],
  ["Brooch", "jeweled brooch", "freelife/apple/1f48e.png", "cash", null, 1200],
  ["Top Hat", "silk top hat", "freelife/apple/1f3a9.png", "cash", null, 80],
  ["Spectacles", "pair of gold spectacles", "freelife/apple/1f453.png", "cash", null, 150],
  ["Fiddle", "fiddle in a case", "freelife/apple/1f3bb.png", "cash", null, 250],
  ["Family Bible", "family Bible", "freelife/apple/1f4d6.png", "cash", null, 40],
  ["Land Deed", "land deed", "freelife/apple/1f4dc.png", "cash", null, 0],
  ["Love Letter", "sealed love letter", "freelife/apple/1f48c.png", "letter", null, 0],
  ["Rag Doll", "lost rag doll", "freelife/apple/1f9f8.png", "cash", null, 0],
  ["Loaded Dice", "pair of loaded dice", "freelife/apple/1f3b2.png", "cash", null, 20],
  ["Crystal Ball", "fortune teller's crystal ball", "freelife/apple/1f52e.png", "cash", null, 350],
];
/** Found vices (old-west era): [name, phrase, image, kind]. */
const FOUND_OLD_VICE = [
  ["Whiskey Jug", "jug of whiskey", "freelife/apple/1f943.png", "whiskey"],
  ["Laudanum", "bottle of laudanum", "freelife/apple/1f9ea.png", "laudanum"],
  ["Opium Tin", "tin of opium", "freelife/apple/1fa94.png", "opium"],
  ["Tobacco Plug", "plug of chewing tobacco", "freelife/apple/1f6ac.png", "tobacco"],
];
/** Old-west find: a vice to drink, smoke or pour out, or a valuable item to turn in, keep or sell. */
function foundItemOld() {
  // About 30% of old-era finds are vices, from age 13.
  const isVice = state.age >= 13 && chance(0.3);
  const lawman = chance(0.5) ? "sheriff" : "constable";
  const place = any([
    "On the way home from the general store",
    "Walking along the wagon road",
    "Down by the creek",
    "Behind the livery stable",
    "Along the railroad tracks",
    "In the tall grass by the churchyard",
    "Under the boardwalk on Main Street",
    "Near the old mill",
  ]);
  if (isVice) {
    const [viceName, viceDesc, viceImg, viceKind] = any(FOUND_OLD_VICE);
    const det = /^[aeiou]/.test(viceDesc) ? "an" : "a";
    return jCard({
      tag: "Citizen",
      iconSrc: viceImg,
      title: viceName,
      surprise: true,
      lead: `${place}, you find ${det} ${viceDesc}.<br><br>What will you do?`,
      choices: [
        [
          `Take it to the ${lawman}`,
          () => {
            fx(
              {
                Happiness: +rint(1, 3),
              },
              "",
            );
            state.respect = clamp((state.respect ?? 40) + 2);
            say(`I took ${det} ${viceDesc} I found to the ${lawman}.`);
            notice(
              "Upstanding citizen",
              `You handed the ${viceDesc} over to the ${lawman}, who tipped his hat to you.`,
            );
          },
        ],
        [
          viceKind === "tobacco" ? "Take a chaw" : "Take a swig",
          () => {
            if ((viceKind === "laudanum" || viceKind === "opium") && chance(0.08)) {
              say(`I took ${det} ${viceDesc} I found.`);
              return setTimeout(
                () => die(viceKind === "opium" ? "an opium overdose" : "an overdose of laudanum"),
                300,
              );
            }
            if (state.age < 18 && chance(0.35)) {
              state.respect = clamp((state.respect ?? 40) - 3);
              fx(
                {
                  Happiness: -rint(2, 5),
                },
                "",
              );
              say(`I got caught with ${det} ${viceDesc} I found and was marched to the woodshed.`);
              return notice(
                "Caught red-handed",
                `Your ${chance(0.5) ? "father" : "mother"} caught you with the ${viceDesc} and took you straight to the woodshed.`,
              );
            }
            const lines = {
              whiskey: ["You drank until the stars spun.", "You sang loud enough to wake the whole county."],
              laudanum: [
                "A warm, heavy dream settled over you for hours.",
                "You floated through the afternoon like a cloud.",
              ],
              opium: [
                "Strange, slow dreams carried you through the night.",
                "You lost a whole day to sweet, foggy dreams.",
              ],
              tobacco: [
                "You turned green as a frog and spat for an hour.",
                "Your head spun but you kept it down.",
              ],
            }[viceKind];
            fx(
              {
                Happiness: +rint(2, 8),
                Health: -rint(2, viceKind === "tobacco" ? 4 : 8),
              },
              "",
            );
            say(`I ${viceKind === "tobacco" ? "chewed" : "drank"} ${det} ${viceDesc} I found.`);
            notice(any(["Feeling queer", "Woozy", "Head spinning"]), any(lines));
          },
        ],
        [
          viceKind === "tobacco" ? "Toss it in the creek" : "Pour it out",
          () => say(`I found ${det} ${viceDesc} and got rid of it.`),
        ],
      ],
    });
  }
  const [itemName, desc, img, kind, gunKey, value] = any(FOUND_OLD);
  const article = /^[aeiou]/.test(desc) ? "an" : "a";
  jCard({
    tag: "Citizen",
    iconSrc: img,
    title: itemName,
    surprise: true,
    lead: `${place}, you find ${article} ${desc}.<br><br>What will you do?`,
    choices: [
      [
        `Take it to the ${lawman}`,
        () => {
          const reward = value && chance(0.6) ? ep(rint(1, 4) * 25) : 0;
          if (reward) {
            state.money += reward;
            renderStats();
          }
          fx(
            {
              Happiness: +rint(1, 4),
            },
            "",
          );
          state.respect = clamp((state.respect ?? 40) + 2);
          say(
            `I turned in ${article} ${desc} I found to the ${lawman}.${reward ? ` The owner gave me a ${usd(reward)} reward.` : ""}`,
          );
          notice(
            "Honest as the day is long",
            `You turned the ${desc} in to the ${lawman}.${reward ? `<br><br>The owner came by and gave you a ${usd(reward)} reward for your honesty!` : " He thanked you kindly."}`,
          );
        },
      ],
      [
        {
          gun: "Keep it",
          letter: "Read it",
          cash: "Keep it",
        }[kind],
        () => {
          if (kind === "letter") {
            fx(
              {
                Happiness: +rint(2, 5),
              },
              "",
            );
            say("I found a sealed love letter and read it.");
            return notice(
              "Scandalous!",
              any([
                "It was from the parson's wife, and it was not addressed to the parson.",
                "It was a heartfelt proposal of marriage, signed only with an initial.",
                "It was full of poetry so bad you laughed until you cried.",
              ]),
            );
          }
          if (kind === "gun") {
            if (state.age < 12) {
              say(`I found ${article} ${desc}, but Father took it away from me.`);
              return notice(
                "Not for children",
                `Father took the ${desc} away and hung it over the fireplace until you're older.`,
              );
            }
            if (!hasGun(gunKey)) {
              (state.guns ||= []).push(gunKey);
              const ammoType = gunOf(gunKey).cls;
              (state.ammo ||= {})[ammoType] = ammoOf(ammoType) + rint(3, 10);
              play("gunCock");
              say(`I found ${article} ${desc} and kept it.`);
              return notice(
                "Finders keepers",
                `The ${desc} is yours now, along with a few rounds still in it.`,
              );
            }
            const price = ep(value);
            state.money += price;
            renderStats();
            say(`I found ${article} ${desc} and sold it to the gunsmith for ${usd(price)}.`);
            return notice(
              "Sold to the gunsmith",
              `You already have one, so you sold the ${desc} to the gunsmith for ${usd(price)}.`,
            );
          }
          const reward = value ? ep(rint(Math.round(value * 0.4), value)) : 0;
          if (reward) {
            state.money += reward;
            renderStats();
          }
          say(`I kept ${article} ${desc} I found.${reward ? ` It fetched ${usd(reward)}.` : ""}`);
          notice(
            "Finders keepers",
            reward
              ? `You sold the ${desc} for ${usd(reward)}.`
              : itemName === "Land Deed"
                ? "The deed was for a swamp three counties over. Worthless."
                : `The ${desc} wasn't worth a plugged nickel, but you kept it anyway.`,
          );
        },
      ],
      ["Leave it alone", () => say(`I found ${article} ${desc} and left it alone.`)],
    ],
  });
}
/** Modern find: an item or drug on the street. Turn it in, keep it, or (drugs) use it. */
function foundItem() {
  if (isOldEra()) {
    return foundItemOld();
  }
  // Drugs are about 35% of finds, from age 13.
  const isDrug = state.age >= 13 && chance(0.35);
  const [itemName, desc, img, kind] = any(isDrug ? FOUND_DRUGS : FOUND_ITEMS);
  const article = /^[aeiou]/.test(desc) ? "an" : "a";
  const spot = any(["On your walk", "While on your walk", "Walking through the park", "On your way home"]);
  const turnIn = () => {
    const reward = isDrug ? rint(1, 5) * 100 : rint(0, 4) * 50;
    if (reward) {
      state.money += reward;
      renderStats();
    }
    fx(
      {
        Happiness: +rint(1, 4),
      },
      "",
    );
    say(
      `I turned in ${article} ${desc} I found to the police.${reward ? ` They gave me a ${usd(reward)} reward.` : ""}`,
    );
    notice(
      isDrug ? "Model citizen" : "Good Samaritan",
      `You turned the ${desc} in to the police.${reward ? `<br><br>They thanked you with a ${usd(reward)} reward for your honesty!` : " They thanked you for your honesty."}`,
    );
  };
  jCard({
    tag: "Citizen",
    iconSrc: "found/eyes.png",
    title: itemName,
    surprise: true,
    lead: `${spot}, you find ${article} ${desc}.<br><br>What will you do?`,
    choices: isDrug
      ? [
          ["Turn it in", turnIn],
          [
            "Consume it",
            () => {
              const roll = Math.random();
              // 12% overdose, then 20% caught by the police, otherwise a high.
              if (roll < 0.12) {
                say(`I consumed ${article} ${desc} I found on the street.`);
                return setTimeout(
                  () =>
                    die(
                      {
                        pills: "a pill overdose",
                        weed: "a drug overdose",
                        heroin: "a heroin overdose",
                        shrooms: "a bad mushroom trip",
                        cocaine: "a cocaine overdose",
                      }[kind],
                    ),
                  300,
                );
              } else if (roll < 0.32 && state.age >= 13) {
                say(`I was caught consuming ${article} ${desc} I found on the street.`);
                return setTimeout(() => arrest("drug possession"), 300);
              } else {
                fx(
                  {
                    Happiness: +rint(3, 10),
                    Health: -rint(2, 8),
                  },
                  "",
                );
                say(`I consumed ${article} ${desc} I found on the street.`);
                notice(
                  any(["Trippy", "What a rush", "Seeing colors"]),
                  `You consumed the ${desc}. ${any(["The walls started breathing.", "You felt amazing for a few hours.", "Everything was hilarious for a while."])}`,
                );
                return;
              }
            },
          ],
          ["Leave it alone", () => say(`I found ${article} ${desc} and left it alone.`)],
        ]
      : [
          ["Turn it in", turnIn],
          [
            "Keep it, it's mine now",
            () => {
              const reward =
                itemName === "Gold Watch"
                  ? rint(200, 3000)
                  : itemName === "Cell Phone"
                    ? rint(50, 400)
                    : rint(0, 500);
              if (reward) {
                state.money += reward;
                renderStats();
              }
              say(
                `I kept ${article} ${desc} I found.${reward ? ` It ${/Watch|Phone/.test(itemName) ? "was worth" : "contained"} ${usd(reward)}.` : ""}`,
              );
              notice(
                "I saw it, I wanted it, I took it",
                reward
                  ? `The ${desc} ${/Watch|Phone/.test(itemName) ? "was worth" : "contained"} ${usd(reward)}.`
                  : `The ${desc} was empty.`,
              );
            },
          ],
          ["Leave it alone", () => say(`I found ${article} ${desc} and left it alone.`)],
        ],
  });
}
// =================================================================================================
// 4. CELEBRITY FEUDS
// =================================================================================================
/** Celebrity feud word lists: jobs, insults, places and comebacks (all shown to the player). */
const FEUD_JOBS = [
  "rapper",
  "actor",
  "pop star",
  "supermodel",
  "reality star",
  "comedian",
  "talk show host",
  "rock star",
  "YouTuber",
];
const FEUD_INSULTS = [
  "an untalented pumpkinhead",
  "a washed-up nobody",
  "a walking participation trophy",
  "a human sleeping pill",
  "a glorified potato",
  "the human version of a wet sock",
  "a total clown",
  "a one-hit wonder",
];
const FEUD_PLACES = [
  "in a radio interview",
  "on a late-night talk show",
  "in a viral tweet",
  "during a red carpet interview",
  "on a podcast",
];
const FEUD_BACK = [
  "an overpaid cockalorum",
  "a talentless hack",
  "a thirsty clout chaser",
  "a has-been",
  "a walking airhorn",
  "a bargain-bin celebrity",
];
/** Random event: a famous person insults you in public. You can answer back or ignore it. */
function celebrityFeud() {
  const celeb = person(25, 60);
  const job = any(FEUD_JOBS);
  const pronoun = celeb.g === "m" ? "him" : "her";
  const art = state.art;
  const shiftFame = (amount) => {
    art.fame = clamp(art.fame + amount);
    renderStats();
  };
  jCard({
    tag: "Fame",
    iconSrc: "emoji/1f92c.png",
    title: "Celebrity Feud",
    surprise: true,
    lead: `The famous ${job}, ${celeb.full}, mentioned you were ${any(FEUD_INSULTS)} ${any(FEUD_PLACES)}.<br><br>What will you do?`,
    choices: [
      [
        "Return the insult",
        () => {
          const insult = any(FEUD_BACK);
          const venue = any([
            "in an award acceptance speech",
            "on live TV",
            "in a diss track",
            "on social media",
          ]);
          if (chance(0.5)) {
            shiftFame(-rint(6, 15));
          } else {
            shiftFame(+rint(4, 10));
          }
          say(
            `The famous ${job}, ${celeb.full}, called me names, so I called ${pronoun} ${insult} ${venue}.`,
          );
          notice("Oh yeah?", `You called ${pronoun} ${insult} ${venue}.`);
        },
      ],
      [
        `Ignore ${pronoun}`,
        () => {
          const roll = Math.random();
          if (roll < 0.15) {
            shiftFame(-rint(1, 4));
          } else if (roll < 0.3) {
            shiftFame(+rint(1, 4));
          }
          say(`I ignored the famous ${job}, ${celeb.full}, who insulted me.`);
        },
      ],
    ],
  });
}
// =================================================================================================
// 5. ANXIETY AND THE RANDOM YEARLY EVENTS
// =================================================================================================
/** Each birthday from age 8: anxiety clears when happiness is 60+; low happiness can trigger an anxiety episode. */
ageBtnEl.addEventListener("click", () =>
  setTimeout(() => {
    if (state.dead || state.age < 8) {
      return;
    }
    const happiness = state.stats.Happiness;
    if (hasIll("Anxiety")) {
      if (happiness < 60 || ills().find((ill) => ill.name === "Anxiety").inherited) {
        return;
      }
      state.ills = ills().filter((ill) => ill.name !== "Anxiety");
      say("I got my happiness back and recovered from anxiety.");
      return queuePopup(() => curedCard("You are no longer suffering from anxiety."));
    }
    if (happiness < 30 ? chance(0.6) : happiness < 45 && chance(0.2)) {
      queuePopup(anxietyEvent);
    }
  }, 250),
);
ageBtnEl.addEventListener("click", () => {
  if (state.dead || state.prison) {
    return;
  }
  const famous = state.art && state.art.fameOn && state.art.fame >= 20;
  const events = [];
  if (famous && state.age >= 13 && chance(0.2)) {
    events.push(fansWantSocial);
  }
  if (famous && state.age >= 16 && chance(0.12)) {
    events.push(celebrityFeud);
  }
  if (state.age >= 8 && chance(0.07)) {
    events.push(foundItem);
  }
  if (events.length) {
    queuePopup(any(events));
  }
});
SND.curse = new Audio("sounds/a16_sndCurse.wav");
// =================================================================================================
// 6. PRAYER AND THE HEIRLOOM BUTTON
// =================================================================================================
/** Prayer wishes. The order matches the wish dropdown. */
const PRAY_WISHES = ["Wealth", "General", "Happiness", "Health", "Love", "Fertility"];
const heirIco = heirBtn.querySelector("img");
const heirTxt = heirBtn.querySelector("span");
/** True while the Pray button is showing instead of the heirloom button. */
const prayShown = () => !prayBtn.classList.contains("hide");
/** Switch the heirloom button between a Pray offer and the normal heirloom button. */
function showPrayOffer(show) {
  if (show && prayShown()) {
    if (state.prayOffer) {
      showPrayOffer(false);
    }
  } else if (show) {
    state.prayOffer ||= {
      hid: heirBtn.classList.contains("hide"),
    };
    heirBtn.classList.remove("hide");
    heirBtn.classList.add("praying");
    heirIco.src = "ui/rightButtonPrayIcon.png";
    heirTxt.textContent = "Pray";
  } else {
    state.prayOffer;
    state.prayOffer = null;
    heirBtn.classList.remove("praying");
    heirIco.src = "heirloom/ui-multiPurposeHeirloomIcon.png";
    heirTxt.textContent = "New Heirloom!";
    heirBtn.classList.toggle("hide", !heirReady());
  }
}
/** Prayer card: pick a wish and pray, or curse the devs instead. */
function prayCard() {
  if (state.dead || overlayOpen()) {
    return;
  }
  jCard({
    tag: "You",
    person: {
      name:
        state.royal && !state.royal.abdicated
          ? state.royal.title
          : document.getElementById("pname").textContent,
      look: state.look,
      g: PG(),
      age: state.age,
    },
    iconSrc: "act/pray.png",
    title: "Pray",
    close: true,
    lead: `Pray to the NaBlooLife devs today!<label class="hr-lab" style="text-align:left;margin-top:16px">Pick your wish:</label><div class="hr-sel"><select id="praySel">${PRAY_WISHES.map((wish) => `<option>${wish}</option>`).join("")}</select></div>`,
    choices: [
      [
        '<img src="heirloom/ui-video.png" alt="" style="height:20px;vertical-align:-4px;margin-right:8px">Pray to the BitLife devs',
        () => answerPrayer(document.getElementById("praySel")?.value || "General"),
        "dark",
      ],
      [
        "Curse them instead",
        () => iosConfirm("Confirm", "Are you sure you want to curse the NaBlooLife devs?", curseDevs),
      ],
    ],
  });
  const button = ev.querySelector('[data-c="0"]');
  if (button) {
    button.classList.add("pray-dev");
  }
}
/** Prayer result. Once per year; the wish effect is applied and shown as a notice. */
function answerPrayer(wish) {
  showPrayOffer(false);
  if (state.prayedAt === state.age) {
    say("I prayed to the NaBlooLife devs again, but they were done listening for the year.");
    return notice("Unanswered prayers", "The NaBlooLife devs already answered your prayers this year.");
  }
  state.prayedAt = state.age;
  say(`I prayed to the NaBlooLife devs for ${wish === "General" ? "a better life" : wish.toLowerCase()}.`);
  // 30% of prayers go unanswered.
  if (!chance(0.7)) {
    return notice("Unanswered prayers", "The NaBlooLife devs didn't answer your prayers.");
  }
  const stats = state.stats;
  const boost = () => rint(10, 25);
  const effects = {
    Wealth: () => {
      const money = rint(5, 50) * (state.age >= 18 ? 1000 : 100);
      state.money += money;
      return `The NaBlooLife devs blessed you with ${usd(money)}!`;
    },
    General: () => {
      for (const stat in stats) {
        stats[stat] = clamp(stats[stat] + rint(3, 8));
      }
      return "You feel better about everything.";
    },
    Happiness: () => {
      stats.Happiness = clamp(stats.Happiness + boost());
      return "You feel a wave of happiness wash over you.";
    },
    Health: () => {
      stats.Health = clamp(stats.Health + boost());
      return "You feel healthier than you have in years.";
    },
    Love: () => {
      const lover = state.lovers.find((candidate) => candidate.main) || state.lovers[0];
      if (lover) {
        lover.rel = clamp(lover.rel + boost());
        return `You and ${lover.first} feel closer than ever.`;
      } else {
        stats.Happiness = clamp(stats.Happiness + rint(3, 8));
        return "You feel like love is just around the corner.";
      }
    },
    Fertility: () => {
      state.attrs = state.attrs || {};
      state.attrs.Fertility = clamp((state.attrs.Fertility ?? 50) + boost());
      return "You feel more fertile than ever.";
    },
  }[wish]();
  renderStats();
  notice("Answered prayers", effects);
}
// =================================================================================================
// 7. CURSING THE DEVS AND PRAYER OFFERS
// =================================================================================================
/** Lightning and shake effect for cursing the devs. */
function devStrike() {
  SND.curse.currentTime = 0;
  SND.curse.play().catch(() => {});
  const strike = document.createElement("div");
  strike.className = "tm-strike";
  strike.innerHTML =
    '<img class="b1" src="ui/tm-lightning1.png" alt=""><img class="b2" src="ui/tm-lightning2.png" alt="">';
  const phone = document.querySelector(".phone");
  phone.append(strike);
  phone.classList.remove("tm-shake");
  phone.offsetWidth;
  phone.classList.add("tm-shake");
  setTimeout(() => phone.classList.remove("tm-shake"), 1550);
  setTimeout(() => strike.classList.add("out"), 1700);
  setTimeout(() => strike.remove(), 2200);
}
/** Curse the devs: they may take part of your cash, or wreck all of your stats. */
function curseDevs() {
  showPrayOffer(false);
  say(
    any([
      "I cursed the NaBlooLife devs and spat at the ground.",
      "I cursed the NaBlooLife devs at the top of my lungs.",
      "While at a hockey game, I thought about the NaBlooLife devs and spat at the ground.",
    ]),
  );
  devStrike();
  const roll = Math.random();
  let note = "";
  // 35% chance they take cash; otherwise 25% chance they wreck your stats.
  if (roll < 0.35 && state.money > 0) {
    const taken = Math.round(state.money * (0.3 + Math.random() * 0.7));
    state.money -= taken;
    say(`The NaBlooLife devs took ${usd(taken)} from me.`);
    note = `<br><br>The devs took ${usd(taken)} from your bank account.`;
  } else if (roll < 0.6) {
    for (const stat in state.stats) {
      state.stats[stat] = rint(0, 12);
    }
    say("The NaBlooLife devs wrecked my life.");
    note = "<br><br>The devs struck back and wrecked all of your stats.";
  }
  renderStats();
  setTimeout(() => notice("How the turns have tabled", `You cursed the NaBlooLife devs!${note}`), 1900);
}
/** The heirloom button opens the prayer card while a prayer offer is showing. */
heirBtn.addEventListener(
  "click",
  (evt) => {
    if (state.prayOffer) {
      evt.stopImmediatePropagation();
      if (!overlayOpen()) {
        play("pray");
        prayCard();
      }
    }
  },
  true,
);
/** Each birthday: with a stat under 20, a prayer offer may appear (40%); it goes away when no stat is low. */
ageBtnEl.addEventListener("click", () => {
  if (state.dead) {
    return;
  }
  const anyLow = Object.values(state.stats).some((value) => value < 20);
  if (!state.prayOffer && anyLow && chance(0.4)) {
    showPrayOffer(true);
  } else if (state.prayOffer && !anyLow) {
    showPrayOffer(false);
  }
});
/** Shortly after load, show a prayer offer that was pending. */
setTimeout(() => {
  if (state.prayOffer) {
    showPrayOffer(true);
  }
}, 1500);
/** Clears a pending prayer offer when the Pray button is hidden. */
new MutationObserver(() => {
  if (prayShown() && state.prayOffer) {
    showPrayOffer(false);
  }
}).observe(prayBtn, {
  attributes: true,
  attributeFilter: ["class"],
});
// =================================================================================================
// 8. PARANORMAL PHENOMENA
// =================================================================================================
/** Sounds for paranormal events. */
SND.paranormal = new Audio("sounds/a16_sndParanormal.wav");
SND.scream = new Audio("sounds/a16_sndScream.wav");
/** Gives the current event card the ghostly look. */
const ghostlyCard = () => {
  ev.querySelector(".jcw")?.setAttribute("data-ghost", "");
  ev.classList.add("ghostly");
};
/** Random phenomena (texts) for a haunted home. */
const PHENOMENA = [
  "While heading to bed after your nightly routine, you sense an icy chill running up the back of your neck. Your hair follicles sharpen as the room gets noticeably colder.",
  "You hear slow footsteps pacing the hallway outside your bedroom, but nobody else is home.",
  "Every door in the house slams shut at the same time while you are eating dinner.",
  "The rocking chair in the corner of your living room starts rocking on its own.",
  "You wake up at 3 AM to the sound of someone humming a lullaby in the attic.",
  'Your bathroom mirror fogs up and the words "GET OUT" appear on the glass.',
];
/** Random apparitions (texts) for a ghost encounter. */
const APPARITIONS = [
  "A raven-haired female specter thinly cloaked in diaphanous lace suddenly appears, tiptoeing toward you with a seductive gaze.",
  "A headless figure in a tattered suit drifts through the wall and points at you.",
  "A pale little girl clutching a doll appears at the foot of your bed and giggles.",
  "A translucent old man in a nightgown floats down the staircase, moaning your name.",
  "A shadowy monk with glowing eyes rises out of the floorboards in front of you.",
];
/** The first property that has ghosts, or undefined. */
const hauntedHome = () => state.props.find((prop) => isHaunted(prop) && ensureGhosts(prop).length);
/** Haunted home event: hide, investigate, or ignore it. */
function phenomena() {
  const house = hauntedHome();
  if (house && !state.dead) {
    SND.paranormal.currentTime = 0;
    SND.paranormal.play().catch(() => {});
    jCard({
      tag: "Paranormal",
      iconSrc: "found/cold-face.png",
      title: "Phenomena",
      surprise: true,
      lead: `${any(PHENOMENA)}<br><br>What will you do?`,
      choices: [
        [
          "Hide",
          () => {
            fx(
              {
                Happiness: -rint(1, 3),
              },
              "",
            );
            say("I hid under the covers until morning after something creepy happened in my house.");
          },
        ],
        ["Investigate", () => setTimeout(() => encounter(house), 120)],
        [
          "Think nothing of it",
          () => {
            if (chance(0.4)) {
              return setTimeout(() => encounter(house), 120);
            }
            say("Something creepy happened in my house, but I thought nothing of it.");
          },
        ],
      ],
    });
    ghostlyCard();
  }
}
/** Ghost encounter: four choices with chance-based outcomes. Your Terror is a random 30 to 95. */
function encounter(house) {
  if (state.dead) {
    return;
  }
  SND.scream.currentTime = 0;
  SND.scream.play().catch(() => {});
  state.paraCount = (state.paraCount || 0) + 1;
  const terror = rint(30, 95);
  const outcome = (title, text, thought, effect) => {
    fx(effect, "");
    say(thought);
    notice(title, text, schizoCheck);
  };
  jCard({
    tag: "Paranormal",
    iconSrc: "ghost/ghost.png",
    title: "Encounter",
    surprise: true,
    lead: `${any(APPARITIONS)}<br><br>What will you do?`,
    bars: [["Your Terror", terror, "#b3261e"]],
    choices: [
      [
        "Ask it to leave me alone",
        () =>
          outcome(
            "To the Boohamas with you",
            "You begged it to leave you alone.<br><br>It vanished as quickly as it appeared.",
            "I encountered a ghost and begged it to leave me alone.",
            {
              Happiness: -rint(1, 4),
            },
          ),
      ],
      [
        "Insult it",
        () =>
          chance(0.5)
            ? outcome(
                "Poltergeist!",
                "You insulted the ghost. It shrieked and hurled a lamp at your head!",
                "I insulted a ghost and it threw a lamp at me.",
                {
                  Health: -rint(3, 10),
                  Happiness: -rint(2, 5),
                },
              )
            : outcome(
                "Ghosted",
                "You insulted the ghost. It looked hurt and faded away.",
                "I insulted a ghost until it faded away.",
                {
                  Happiness: +rint(1, 3),
                },
              ),
      ],
      [
        "Run for my life",
        () =>
          outcome(
            "Run, Forrest, run!",
            "You ran screaming out of the house and spent the night in your car.",
            "I ran for my life from a ghost.",
            {
              Health: -rint(0, 3),
              Happiness: -rint(2, 6),
            },
          ),
      ],
      [
        "Try to stay calm",
        () =>
          chance(0.55)
            ? outcome(
                "Nerves of steel",
                "You stayed perfectly calm. The ghost got bored and disappeared.",
                "I stayed calm during a ghost encounter.",
                {
                  Happiness: +rint(0, 2),
                },
              )
            : outcome(
                "Lost it",
                "You tried to stay calm, but you fainted the moment it touched your shoulder.",
                "I fainted during a ghost encounter.",
                {
                  Health: -rint(2, 6),
                  Happiness: -rint(3, 6),
                },
              ),
      ],
    ],
  });
  ghostlyCard();
}
/** After 3+ paranormal events, with health under 50, a 35% chance of a schizophrenia diagnosis. */
function schizoCheck() {
  if (
    !state.dead &&
    !hasIll("Schizophrenia") &&
    !((state.paraCount || 0) < 3) &&
    !(state.stats.Health >= 50) &&
    !!chance(0.35)
  ) {
    ills().push({
      name: "Schizophrenia",
      drain: rint(2, 4),
      known: true,
      cureLeft: rint(20, 40),
    });
    state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 12));
    renderStats();
    say("I was diagnosed with schizophrenia.");
    queuePopup(() =>
      illnessCard("found/brain.png", "Schizophrenia", "You are suffering from schizophrenia."),
    );
  }
}
/** Each birthday: a haunted home may produce a phenomenon (22%); adults 18+ may get a vice card (4%). */
ageBtnEl.addEventListener("click", () => {
  if (!state.dead && !state.prison) {
    if (hauntedHome() && chance(0.22)) {
      queuePopup(phenomena);
    } else if (state.age >= 18 && chance(0.04)) {
      queuePopup(() => viceCard(true));
    }
  }
});
// =================================================================================================
// 9. CASINO
// =================================================================================================
for (const sound of ["CardFlip", "CardFlipFast", "CasinoDraw", "CasinoWin2", "CasinoLose2", "CasinoOpen"]) {
  SND[sound] = new Audio(`sounds/a16_snd${/^Casino/.test(sound) ? sound : "Casino" + sound}.wav`);
}
/** Play a sound effect from the start. */
const sfx = (key) => {
  const audio = SND[key];
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
};
/** Casino names. Two are picked at random when you open the blackjack list. */
const CASINO_NAMES = [
  "Secret Hotel & Casino",
  "Aurora Resort & Gaming",
  "Golden Horseshoe Casino",
  "Lucky Seven Lounge",
  "The Grand Royale",
  "Silver Spur Casino",
  "Neon Palms Resort",
  "Diamond Dunes Casino",
  "The Velvet Room",
  "High Roller Hotel & Casino",
];
/** Dealers as [name, gender]. */
const DEALERS = [
  ["Felicity", "f"],
  ["Marco", "m"],
  ["Destiny", "f"],
  ["Vince", "m"],
  ["Gloria", "f"],
  ["Tony", "m"],
  ["Candice", "f"],
  ["Rocco", "m"],
  ["Bianca", "f"],
  ["Sal", "m"],
];
/** Casino games list. Only blackjack works; the others say Coming soon. Under 18s are turned away. */
function openCasinoGames() {
  syncProfile();
  sTitle.textContent = "CASINO GAMES";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const row = (key, title, sub) =>
    `<div class="row" data-cg="${key}"><img src="casino/casino-${key}.png"><div class="t"><b>${title}</b><span>${sub}</span></div><img class="seal" src="casino/seal.png" alt=""></div>`;
  const phone = document.querySelector(".phone");
  const premium = phone.classList.contains("flui");
  sList.innerHTML = `<div class="row" data-cg="blackjack"><img src="casino/casino-blackjack.png"><div class="t"><b>Blackjack</b><span>Play blackjack</span></div>${DOTS}</div>${premium ? "" : '<div class="sec">Premium Casino Games</div>' + row("craps", "Craps", "Play at a craps table") + row("high-low", "High-Low", "Play at a high-low table") + row("keno", "Keno", "Play at a keno table") + row("roulette", "Roulette", "Play at a roulette table") + row("slots", "Slots", "Play at a slot machine") + row("sports-betting", "Sports Betting", "Participate in sports betting") + '<div class="row" data-cg="texas"><img src="casino/casino-texas.png"><div class="t"><b>Texas Hold\'em</b><span>Play Texas hold\'em</span></div><img class="free-badge" src="casino/free.png" alt="FREE!"></div>'}`;
  sList.querySelectorAll("[data-cg]").forEach(
    (item) =>
      (item.onclick = () => {
        if (item.dataset.cg !== "blackjack") {
          return comingSoon();
        }
        if (state.age < 18) {
          return notice("Too Young", "You must be at least 18 to gamble at a casino.", null, true);
        }
        jCard({
          tag: "Leisure",
          iconSrc: "casino/spade-suit.png",
          title: "Blackjack",
          close: true,
          lead: "Which local casino will you visit to play blackjack?",
          choices: (state.casinos ||= [...CASINO_NAMES].sort(() => Math.random() - 0.5).slice(0, 2)).map(
            (casino) => [
              casino,
              () => {
                snapClose();
                sfx("CasinoOpen");
                setTimeout(
                  () =>
                    blackjackBet({
                      casino: casino,
                      earned: 0,
                      dealer: any(DEALERS),
                    }),
                  120,
                );
              },
            ],
          ),
        });
      }),
  );
  sList.scrollTop = 0;
  screen.classList.add("open");
}
/** Bet screen. Bets run from $10 to $10 million, in steps of 10, 100 or 1000 depending on cash. */
function blackjackBet(session) {
  if (state.dead) {
    return;
  }
  if (state.money < 10) {
    return leaveCasino(session, true);
  }
  const cap = Math.max(10, Math.min(state.money, 10000000));
  const step = cap >= 1000000 ? 1000 : cap >= 10000 ? 100 : 10;
  const bet = Math.max(step, Math.min(cap, session.last || Math.round((cap * 0.1) / step) * step));
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="bjX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Casino</div>\n      <h4><img src="casino/spade-suit.png" alt=""><span>${session.casino}</span></h4>\n      <div class="lead">${state.casinoLife ? `You have lifetime casino ${state.casinoLife > 0 ? "earnings" : "losses"} of ${usd(Math.abs(state.casinoLife))}.<br><br>` : ""}Place your blackjack bets!</div>\n      <table class="jc"><tbody><tr><td><b>Bank Balance:</b> ${usd(state.money)}</td></tr><tr><td><b>Session Earnings:</b> ${session.earned < 0 ? `-${usd(-session.earned)}` : usd(session.earned)}</td></tr></tbody></table>\n      <div class="gm-row" style="margin-top:18px"><span class="hr-lab" style="margin:0">Bet</span><b id="bjAmt">${usd(bet)}</b></div>\n      <input type="range" class="gm-range" id="bjRange" min="${step}" max="${Math.floor(cap / step) * step || step}" step="${step}" value="${bet}">\n      <button class="jm-apply ev-btn" id="bjDeal">Deal them!</button><button class="jm-apply ev-btn" id="bjLeave">Leave the casino</button></div>`;
  ev.style.overflow = "visible";
  const range = document.getElementById("bjRange");
  range.oninput = () => {
    document.getElementById("bjAmt").textContent = usd(+range.value);
  };
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("bjX").onclick = () => {
    play("dismiss");
    closeCard();
    leaveCasino(session);
  };
  document.getElementById("bjLeave").onclick = () => {
    closeCard();
    leaveCasino(session);
  };
  document.getElementById("bjDeal").onclick = () => {
    const amount = Math.min(+range.value, state.money);
    session.last = amount;
    blackjackTable(session, amount);
  };
  evWrap.classList.add("open");
}
/** Leave the casino. If broke, say so; otherwise maybe offer the Golden Neko statue. */
function leaveCasino(session, broke) {
  if (broke) {
    return notice("Flat broke", `You ran out of money at ${session.casino}.`, null, true);
  }
  if (!nekoLuck()) {
    setTimeout(nekoOffer, 150);
  }
}
// =================================================================================================
// 10. GOLDEN NEKO AND THE BLACKJACK TABLE
// =================================================================================================
/** True if you own the Golden Neko statue (or the golden neko mod): winnings are 20% bigger. */
const nekoLuck = () => !!state.neko || !!mods.goldenNeko;
/** Offer the Golden Neko statue as you leave the casino, if you don't have one yet. */
function nekoOffer() {
  if (state.dead || nekoLuck() || overlayOpen()) {
    return;
  }
  jCard({
    tag: "Casino",
    iconSrc: "casino/neko.png",
    title: "Golden Neko Statue",
    surprise: true,
    lead: "Just as you're leaving the casino, you see a little old lady counting the biggest pile of coins you've ever seen.<br><br>She tells you that ever since she bought a Golden Neko Statue, her casino winnings have increased by 20%.<br><br>What will you do?",
    choices: [
      [
        "Get one of my own",
        () => {
          state.neko = true;
          say("I got my own Golden Neko Statue for luck at the casino.");
          notice(
            "Lucky cat",
            "You got your very own Golden Neko Statue!<br><br>You now have luck at gambling. Your winnings will be 20% bigger.",
            null,
            true,
          );
        },
      ],
      ["Leave the casino", () => {}],
    ],
  });
  const heading = ev.querySelector("h4");
  heading.querySelector("img").remove();
  heading.insertAdjacentHTML("afterend", '<img class="neko-big" src="casino/neko.png" alt="">');
  ev.querySelector('[data-c="0"]').classList.add("pray-dev", "neko-get");
}
/** Blackjack hand total. Ranks are 0 to 12: 0-7 are 2 to 9, 8-11 are face cards (10), 12 is an ace (11, or 1 when needed). */
const bjValue = (cards) => {
  let total = 0;
  let aces = 0;
  for (const card of cards) {
    if (card.r === 12) {
      aces++;
      total += 11;
    } else {
      total += card.r >= 8 ? 10 : card.r + 2;
    }
  }
  while (total > 21 && aces) {
    total -= 10;
    aces--;
  }
  return total;
};
/** One blackjack hand: shuffled 52-card deck, you hit or stand, dealer draws to 17. Blackjack pays 2.5x, a win 2x, a push returns the bet. */
function blackjackTable(session, bet) {
  state.money -= bet;
  renderStats();
  const deck = [];
  // 4 suits x 13 ranks = 52 cards, shuffled below.
  for (let suit = 0; suit < 4; suit++) {
    for (let rank = 0; rank < 13; rank++) {
      deck.push({
        s: suit,
        r: rank,
      });
    }
  }
  deck.sort(() => Math.random() - 0.5);
  const playerHand = [];
  const dealerHand = [];
  const [dealerName, gender] = session.dealer;
  session.dealerLook ||= randomLook(gender, (session.dealerAge ||= rint(24, 55)));
  evWrap.classList.remove("open");
  ev.style.overflow = "";
  setTimeout(() => {
    ev.classList.remove("death18");
    ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Blackjack</div>\n      <h4><i class="bj-face"></i><span>${dealerName} (Dealer)</span></h4>\n      <div class="lead">Get as close as possible to 21 without going over!<br><br>You have ${usd(bet)} riding on this bet.</div>\n      <div class="bj-table"><div class="bj-hand" id="bjD"></div>\n        <div class="bj-score"><span class="dl" id="bjDl">${dealerName}: <b id="bjDs">0</b></span><br><span id="bjPl">You: <b id="bjPs">0</b></span></div>\n        <div class="bj-hand" id="bjP"></div></div>\n      <div id="bjEnd"><button class="jm-apply ev-btn" id="bjHit">Hit me</button><button class="jm-apply ev-btn" id="bjStand">I'll stand</button></div></div>`;
    ev.querySelector("i.bj-face").replaceWith(
      npcFace(session.dealerLook, gender, session.dealerAge, "happy", "bj-face"),
    );
    const tableEl = ev.querySelector(".bj-table");
    const dealerEl = document.getElementById("bjD");
    const playerEl = document.getElementById("bjP");
    const endEl = document.getElementById("bjEnd");
    let revealed = false;
    let canAct = false;
    const makeCard = (card, back) => {
      const el = document.createElement("div");
      el.className = "bj-card" + (back ? " back" : "");
      el.innerHTML = ((info) =>
        `<img class="rk" src="casino/${info.s === 1 || info.s === 2 ? "red" : "black"}${info.r}.png" alt=""><img class="st" src="casino/suit${info.s}.png" alt="">`)(
        card,
      );
      return el;
    };
    const showTotal = (box, label, total) => {
      label.textContent = total;
      if (total > 21) {
        setTimeout(() => {
          label.textContent = "Bust!";
          box.classList.add("bust");
        }, 300);
      }
    };
    const showPlayer = () =>
      showTotal(document.getElementById("bjPl"), document.getElementById("bjPs"), bjValue(playerHand));
    const showDealer = () => {
      document.getElementById("bjDl").style.visibility = "visible";
      showTotal(
        document.getElementById("bjDl"),
        document.getElementById("bjDs"),
        bjValue(revealed ? dealerHand : dealerHand.slice(1)),
      );
    };
    const dealTo = (hand, handEl, faceDown) => {
      const card = deck.pop();
      hand.push(card);
      const tableRect = tableEl.getBoundingClientRect();
      const handRect = handEl.getBoundingClientRect();
      const lastCard = handEl.lastElementChild;
      const slot = lastCard
        ? lastCard.getBoundingClientRect().left - tableRect.left + 29
        : (tableRect.width - 40) / 2;
      const flyCard = makeCard(card, faceDown);
      flyCard.classList.add("bj-fly");
      Object.assign(flyCard.style, {
        left: tableRect.width - 40 - 4 + "px",
        top: handRect.top - tableRect.top + (handRect.height - 56) / 2 + "px",
        opacity: 0.5,
      });
      tableEl.append(flyCard);
      flyCard.offsetWidth;
      Object.assign(flyCard.style, {
        left: `${slot}px`,
        opacity: 1,
      });
      sfx("CardFlipFast");
      setTimeout(() => {
        flyCard.remove();
        handEl.append(makeCard(card, faceDown));
      }, 70);
      setTimeout(hand === playerHand ? showPlayer : showDealer, 190);
    };
    function dealerPlays(skipDraw) {
      (() => {
        const backCard = dealerEl.firstElementChild;
        sfx("CardFlip");
        backCard.classList.add("squeeze");
        setTimeout(() => {
          backCard.classList.remove("back");
          revealed = true;
          showDealer();
          backCard.classList.remove("squeeze");
        }, 135);
      })();
      const drawMore = () => {
        if (!skipDraw && bjValue(dealerHand) < 17) {
          dealTo(dealerHand, dealerEl);
          setTimeout(drawMore, 630);
        } else {
          setTimeout(settle, bjValue(dealerHand) > 21 ? 1000 : 700);
        }
      };
      setTimeout(drawMore, 420);
    }
    function settle() {
      const pTotal = bjValue(playerHand);
      const dTotal = bjValue(dealerHand);
      const natural = pTotal === 21 && playerHand.length === 2 && (dTotal !== 21 || dealerHand.length !== 2);
      const outcome =
        pTotal > 21
          ? "lose"
          : natural
            ? "blackjack"
            : dTotal > 21 || pTotal > dTotal
              ? "win"
              : pTotal === dTotal
                ? "push"
                : "lose";
      let payout =
        outcome === "blackjack"
          ? Math.round(bet * 2.5)
          : outcome === "win"
            ? bet * 2
            : outcome === "push"
              ? bet
              : 0;
      // Golden Neko: winnings are 20% bigger.
      if (payout > bet && nekoLuck()) {
        payout += Math.round((payout - bet) * 0.2);
      }
      const net = payout - bet;
      state.money += payout;
      session.earned += net;
      state.casinoLife = (state.casinoLife || 0) + net;
      renderStats();
      if (net > 0) {
        sfx("CasinoWin2");
      } else if (net < 0) {
        sfx("CasinoLose2");
      }
      say(
        net > 0
          ? `I won ${usd(net)} on a hand of blackjack at ${session.casino}.`
          : net < 0
            ? `I lost ${usd(-net)} on a hand of blackjack at ${session.casino}.`
            : `I broke even on a hand of blackjack at ${session.casino}.`,
      );
      endEl.innerHTML = `<div class="bj-result">${outcome === "blackjack" ? "Blackjack!" : outcome === "win" ? "You Won!" : outcome === "push" ? "Push!" : "You Lost!"}</div>\n        <button class="jm-apply ev-btn bj-pop" id="bjCont">Continue</button>`;
      document.getElementById("bjCont").onclick = () => {
        evWrap.classList.remove("open");
        ev.style.overflow = "";
        const [title, message] =
          net > 0
            ? [
                outcome === "blackjack" ? "Blackjack!" : any(["High roller", "Winner winner", "Lady luck"]),
                `You won ${usd(net)} on the hand of blackjack!`,
              ]
            : net < 0
              ? [
                  any(["What was I thinking", "House always wins", "Easy come, easy go"]),
                  `You lost ${usd(-net)} on the hand of blackjack.`,
                ]
              : ["Push", "You broke even on the hand of blackjack."];
        notice(title, message, () => setTimeout(() => blackjackBet(session), 80), true);
      };
    }
    playerHand.push(deck.pop());
    playerEl.append(makeCard(playerHand[0]));
    showPlayer();
    setTimeout(() => dealTo(dealerHand, dealerEl, true), 70);
    setTimeout(() => dealTo(playerHand, playerEl), 280);
    setTimeout(() => dealTo(dealerHand, dealerEl), 480);
    setTimeout(() => {
      if (bjValue(playerHand) === 21) {
        endEl.innerHTML = "";
        return dealerPlays(true);
      }
      canAct = true;
    }, 760);
    document.getElementById("bjHit").onclick = () => {
      if (canAct) {
        canAct = false;
        // Golden Neko: 35% chance to swap a busting card for one that does not bust.
        if (nekoLuck() && chance(0.35) && bjValue([...playerHand, deck[deck.length - 1]]) > 21) {
          const index = deck.findIndex((card) => bjValue([...playerHand, card]) <= 21);
          if (index >= 0) {
            deck.push(deck.splice(index, 1)[0]);
          }
        }
        dealTo(playerHand, playerEl);
        setTimeout(() => {
          const total = bjValue(playerHand);
          if (total > 21) {
            endEl.innerHTML = "";
            setTimeout(settle, 1000);
          } else if (total === 21) {
            endEl.innerHTML = "";
            dealerPlays();
          } else {
            canAct = true;
          }
        }, 300);
      }
    };
    document.getElementById("bjStand").onclick = () => {
      if (canAct) {
        canAct = false;
        endEl.innerHTML = "";
        dealerPlays();
      }
    };
    evWrap.classList.add("open");
  }, 160);
}
// =================================================================================================
// 11. CURRENCY SYMBOLS ON THE PHONE
// =================================================================================================
/** Replaces the game's $ signs in page text with the local currency symbol. */
const curFix = (node) => {
  const symbol = cur();
  if (symbol === "$") {
    return;
  }
  const walk = (piece) => {
    if (piece.nodeType !== 3) {
      if (piece.nodeType === 1 && !piece.matches("script, style, input, textarea, .news")) {
        piece.childNodes.forEach(walk);
      }
    } else if (
      /(?<![A-Za-z$])\$\d/.test(piece.nodeValue) &&
      !piece.parentElement?.closest(".news, script, style")
    ) {
      piece.nodeValue = piece.nodeValue.replace(/(?<![A-Za-z$])\$(?=\d)/g, symbol);
    }
  };
  walk(node);
};
/** Re-run the currency fix whenever the phone's text changes. */
new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.type === "characterData") {
      curFix(mutation.target);
    } else {
      mutation.addedNodes.forEach(curFix);
    }
  }
}).observe(document.querySelector(".phone"), {
  childList: true,
  subtree: true,
  characterData: true,
});
curFix(document.querySelector(".phone"));
// =================================================================================================
// 12. 3D GLOBE
// =================================================================================================
/** Globe data. GL_ALIAS maps country codes to map names. */
const GL_ALIAS = {
  cd: "Dem. Rep. Congo",
  cz: "Czechia",
  do: "Dominican Rep.",
  us: "United States of America",
};
/** Fixed [lon, lat] points for small countries that have no shape on the map. */
const GL_POINTS = {
  ad: [1.52, 42.51],
  aw: [-69.97, 12.52],
  hk: [114.17, 22.32],
  mc: [7.42, 43.74],
  sg: [103.82, 1.35],
  ws: [-172.1, -13.76],
  fr: [2.4, 46.6],
  us: [-98, 39],
  no: [9, 61],
  ru: [90, 60],
  nl: [5.3, 52.2],
  gb: [-2, 53.5],
  dk: [9.5, 56],
  cl: [-71, -33],
  nz: [172, -41],
};
/** Ice Age cave locations as [lon, lat]. */
const GL_CAVE = {
  "the Dordogne Valley (France)": [1, 45],
  "the Swabian Jura (Germany)": [9.6, 48.4],
  "the Altai Mountains (Siberia)": [86, 50],
  "the Zagros Mountains (Iran)": [47, 33.5],
  "the Great Rift Valley (East Africa)": [36.5, -0.5],
  "the Cantabrian coast (Spain)": [-4.5, 43.3],
  "the Carpathian Mountains (Romania)": [25, 46],
};
/** Globe state: loaded world map shapes and lookup by name. */
let glReady = null;
let glFeat = null;
let glByName = null;
/** Loads the d3, topojson and map scripts in order, once. Later calls reuse the same promise. */
const glLoad = () =>
  (glReady ||= ["globe/d3.min.js", "globe/topojson-client.min.js", "globe/countries-110m.js"]
    .reduce(
      (chain, file) =>
        chain.then(
          () =>
            new Promise((resolve, reject) => {
              const script = document.createElement("script");
              script.src = file;
              script.onload = resolve;
              script.onerror = reject;
              document.head.append(script);
            }),
        ),
      Promise.resolve(),
    )
    .then(() => {
      glFeat = topojson.feature(WORLD_TOPO, WORLD_TOPO.objects.countries).features;
      glByName = Object.fromEntries(glFeat.map((feature) => [feature.properties.name, feature]));
      for (const code of Object.keys(COUNTRIES)) {
        const found = glFeatureOf(code);
        if (found) {
          found.code = code;
        }
      }
    }));
/** The map shape for a country code (using the aliases). */
const glFeatureOf = (code) => glByName[GL_ALIAS[code] || (COUNTRIES[code] || [""])[0]];
/** Map point for a country code: a fixed point, or the centre of its shape. */
const glPointOf = (code) => GL_POINTS[code] || (glFeatureOf(code) ? d3.geoCentroid(glFeatureOf(code)) : null);
/** Cache of portrait images for the globe. */
const glImgs = {};
/** The cached image if it has loaded, otherwise null. */
const glImg = (src) => {
  const img = (glImgs[src] ||= Object.assign(new Image(), {
    src: src,
  }));
  if (img.complete && img.naturalWidth) {
    return img;
  } else {
    return null;
  }
};
/** Ice Age face from the cave sprite sheets. Stage: baby under 3, kid under 14, adult under 40, else elder. */
function glCaveFace(person) {
  const age = person.life;
  const stage = age < 3 ? "baby" : age < 14 ? "kid" : age < 40 ? "adult" : "elder";
  const matches = FT_CAVE_SPRITES.filter(
    (sprite) => sprite[5] === stage && (sprite[4] === person.g || sprite[4] === "x"),
  );
  const pool = matches.length ? matches : FT_CAVE_SPRITES.filter((sprite) => sprite[5] === stage);
  const spriteKey = stage + person.g;
  person.sprites ??= {};
  person.sprites[spriteKey] ??= rint(0, pool.length - 1);
  const [sheet, sx, sy, size] = pool[person.sprites[spriteKey] % pool.length];
  const [sheetSrc] = FT_CAVE_SHEETS[sheet];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 250;
  const img = new Image();
  img.onload = () =>
    canvas.getContext("2d").drawImage(img, sx - size / 2, sy - size / 2, size, size, 0, 0, 250, 250);
  img.src = sheetSrc;
  return canvas;
}
/** Face image for a globe person, cached on the entry. */
function glFace(entry) {
  if (entry.face) {
    return entry.face;
  }
  const who = entry.p;
  if (who.cave) {
    return (entry.face = glCaveFace(who));
  }
  if (who === state) {
    return (entry.face = npcFace(state.look, PG(), state.age, "happy"));
  }
  const [born, endYear] = ftYears(who);
  const age = Math.max(0, Math.min(endYear - born, 90));
  return (entry.face = who.look ? npcFace(who.look, who.g || who.gender || "m", age, "happy") : null);
}
/** Relatives and clan members for the globe, with relationship, side (P dad, M mom, Y you, C Ice Age) and order. */
function glPeople() {
  const setup = ftSetup();
  const ctx = ftCtx();
  try {
    ftInheritAll(setup, ctx);
  } catch (err) {}
  const people = [];
  const greatName = (gen) =>
    gen === 0 ? "Great-grandparent" : gen === 1 ? "Great-great-grandparent" : `${gen + 1}× great-grandparent`;
  const add = (who, rel, side, order) => {
    if (!who) {
      return;
    }
    const years = who.cave ? null : ftYears(who);
    people.push({
      p: who,
      rel: rel,
      side: side,
      order: order,
      name:
        who === state
          ? `${state.first} ${SURNAME}`
          : `${who.first} ${who.anc ? who.last || "" : who === ctx.dad || who === ctx.mom ? SURNAME : who.last || SURNAME}`.trim(),
      born: years ? years[0] : who.born,
      died: who.cave ? who.born + who.life : years && (who.anc || who.dead) ? years[1] : null,
      country: who.cave ? null : who.country || state.country,
      moved: who.movedTo || null,
      where: who.cave ? who.where : null,
      conds: who.cave ? [] : ftConds(who),
    });
  };
  add(state, "You", "Y", 0);
  add(ctx.dad, "Father", "P", 1);
  add(ctx.mom, "Mother", "M", 1);
  setup.gp.forEach((gp, index) =>
    add(
      gp,
      `${index % 2 ? "Grandmother" : "Grandfather"} (${index < 2 ? "dad's" : "mom's"} side)`,
      index < 2 ? "P" : "M",
      2,
    ),
  );
  setup.p.forEach((group, gen) =>
    group.forEach((who) => add(who, `${greatName(gen)} (dad's side)`, "P", 3 + gen)),
  );
  setup.m.forEach((group, gen) =>
    group.forEach((who) => add(who, `${greatName(gen)} (mom's side)`, "M", 3 + gen)),
  );
  const cave = setup.cave;
  if (cave) {
    [cave.elder, cave.dad, cave.mom, ...cave.kids].forEach((who) =>
      add(who, `${cave.clan}, Ice Age`, "C", 99),
    );
  }
  return people;
}
/** Groups people into places (cave or country), biggest first. */
function glPlaces(people) {
  const byKey = new Map();
  for (const who of people) {
    const key = who.where ? "cave" : who.country;
    if (key) {
      if (!byKey.has(key)) {
        byKey.set(key, {
          key: key,
          cave: !!who.where,
          name: who.where ? who.where : ftCountryName(key),
          short: who.where ? "Ice Age clan" : ftCountryName(key),
          pt: who.where ? GL_CAVE[who.where] || [36.5, -0.5] : glPointOf(key),
          people: [],
        });
      }
      byKey.get(key).people.push(who);
    }
  }
  return [...byKey.values()]
    .filter((place) => place.pt)
    .sort((first, second) => second.people.length - first.people.length);
}
/** Globe page elements. */
const glEl = document.getElementById("glWrap");
const glCv = document.getElementById("glCanvas");
const glInfo = document.getElementById("glInfo");
const glChipsEl = document.getElementById("glChips");
/** Globe state. mode is 'anc' (ancestry) or 'traits'; side and trait are the filters. */
const G = {
  mode: "anc",
  trait: "",
  side: "all",
  sel: null,
  focus: null,
  rot: [0, -20],
  vel: [0, 0],
  drag: null,
  idle: 0,
  raf: 0,
  people: [],
  places: [],
  hits: [],
};
/** Opens the globe, loads the map data and starts the spin loop. */
async function openGlobe(mode = "anc") {
  glEl.classList.add("open");
  glInfo.innerHTML = '<div class="gl-empty">Loading the world map…</div>';
  try {
    await glLoad();
  } catch (err) {
    glInfo.innerHTML = '<div class="gl-empty">The world map files (globe/) are missing.</div>';
    return;
  }
  G.people = glPeople();
  G.places = glPlaces(G.people);
  G.sel = G.focus = null;
  G.people.forEach(glFace);
  const start = glPointOf(state.country) || [0, 20];
  G.rot = [-start[0], -Math.max(-50, Math.min(50, start[1]))];
  G.vel = [0, 0];
  glSetMode(mode);
  cancelAnimationFrame(G.raf);
  G.last = performance.now();
  G.raf = requestAnimationFrame(glTick);
}
/** Switches between ancestry and traits and rebuilds the filter chips. */
function glSetMode(mode) {
  G.mode = mode;
  G.sel = G.focus = null;
  glEl
    .querySelectorAll("[data-gm]")
    .forEach((button) => button.classList.toggle("on", button.dataset.gm === mode));
  if (mode === "traits") {
    const traits = FT_CONDS.map((cond) => [
      cond,
      G.people.filter((who) => who.conds.some((item) => item.id === cond.id)).length,
    ]).filter(([, count]) => count);
    if (G.trait && !traits.some(([trait]) => trait.id === G.trait)) {
      G.trait = "";
    }
    glChipsEl.innerHTML = `<button data-gt="" class="${G.trait ? "" : "on"}">All traits</button>${traits.map(([cond, count]) => `<button data-gt="${cond.id}" style="--cc:${cond.col}" class="${G.trait === cond.id ? "on" : ""}">${ftIco(cond.id)}${cond.name} <b>${count}</b></button>`).join("")}`;
    glChipsEl.querySelectorAll("[data-gt]").forEach(
      (button) =>
        (button.onclick = () => {
          play("choice");
          G.trait = button.dataset.gt;
          G.focus = null;
          glChipsEl
            .querySelectorAll("[data-gt]")
            .forEach((item) => item.classList.toggle("on", item === button));
          glPanel();
        }),
    );
  } else {
    const sides = [
      ["all", "Everyone", "#3e8ee8"],
      ["P", "Dad's side", "#2f7fd8"],
      ["M", "Mom's side", "#e05a9c"],
      ["C", "Ice Age", "#8d6e63"],
    ];
    glChipsEl.innerHTML = sides
      .map(
        ([side, label, color]) =>
          `<button data-gs="${side}" style="--cc:${color}" class="${G.side === side ? "on" : ""}">${label}</button>`,
      )
      .join("");
    glChipsEl.querySelectorAll("[data-gs]").forEach(
      (button) =>
        (button.onclick = () => {
          play("choice");
          G.side = button.dataset.gs;
          G.focus = null;
          G.sel = null;
          glChipsEl
            .querySelectorAll("[data-gs]")
            .forEach((item) => item.classList.toggle("on", item === button));
          glPanel();
        }),
    );
  }
  glChipsEl.classList.add("on");
  glPanel();
}
/** True if a person passes the current trait or side filter. */
const glHas = (who) =>
  G.mode === "traits"
    ? G.trait
      ? who.conds.some((cond) => cond.id === G.trait)
      : who.conds.length > 0
    : G.side === "all" || who.side === G.side || (who.side === "Y" && G.side !== "C");
/** Flag image for a country code. */
const glFlag = (code) => `flags/${code}.png`;
/** Picture for a place: a cave icon or a flag. */
const glPlacePic = (place, cls) =>
  place.cave
    ? `<i class="${cls} gl-cavepic" data-fc="${G.people.indexOf(place.people[0])}"></i>`
    : `<img class="${cls}" src="${glFlag(place.key)}" alt="">`;
/** Draws the portrait canvases after the panel is rendered. */
function glFillFaces(root) {
  root.querySelectorAll("i[data-fc]").forEach((icon) => {
    const face = glFace(G.people[+icon.dataset.fc]);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 120;
    canvas.className = icon.className;
    const draw = () => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, 120, 120);
      if (face) {
        ctx.drawImage(face, 0, 0, 120, 120);
      }
    };
    draw();
    setTimeout(draw, 300);
    setTimeout(draw, 900);
    icon.replaceWith(canvas);
  });
}
/** One-line life summary for a person (dates and places). */
const glLife = (who) =>
  who.where
    ? `c. ${(-who.born).toLocaleString("en-US")} BC`
    : who.died
      ? `${ftY(who.born)} – ${ftY(who.died)}`
      : `born ${ftY(who.born)}`;
/** Renders the place list, or the selected place's people, into the globe panel. */
function glPanel() {
  const groups = (G.sel ? [G.sel] : G.places)
    .map((place) => [place, place.people.filter(glHas).sort((first, second) => first.order - second.order)])
    .filter(([, list]) => list.length || G.sel);
  const total = groups.reduce((sum, [, people]) => sum + people.length, 0);
  const heading =
    G.mode === "traits"
      ? `Where ${G.trait ? FT_COND[G.trait].name : "the family's traits"} came from`
      : G.sel
        ? G.sel.name
        : `The ${SURNAME} family around the world`;
  glInfo.innerHTML = `<h4>${G.sel ? glPlacePic(G.sel, "gl-hpic") : '<img class="gl-hpic" src="emoji/1f30e.png" alt="">'}${heading}<small class="gl-cnt">${total} ${total === 1 ? "person" : "people"}</small></h4>${G.sel ? '<button class="gl-all" id="glAll">‹ Whole family</button>' : ""}${
    groups.length
      ? groups
          .map(
            ([place, people]) =>
              `<div class="gl-grp${place.cave ? " cave" : ""}"><div class="gl-gh" data-pl="${place.key}">${glPlacePic(place, "gl-gpic")}<b>${place.name}</b><span class="n">${people.length}</span></div>${
                people.length
                  ? people
                      .map((who) => {
                        const index = G.people.indexOf(who);
                        return `<div class="gl-row${G.focus === who ? " on" : ""}" data-pp="${index}"><i class="gl-fc" data-fc="${index}"></i><div class="t"><b>${who.name}</b><small>${who.rel}</small><small>${glLife(who)}${who.moved ? ` · moved to <img class="mini" src="flags/${who.moved}.png" alt="">${ftCountryName(who.moved)}` : ""}</small></div><span class="gl-tr">${who.conds
                          .slice(0, 4)
                          .map((cond) => ftIco(cond.id))
                          .join("")}</span></div>`;
                      })
                      .join("")
                  : '<div class="gl-empty">Nobody from here.</div>'
              }</div>`,
          )
          .join("")
      : `<div class="gl-empty">${G.mode === "traits" ? `Nobody in the bloodline has ${G.trait ? FT_COND[G.trait].name : "a hereditary trait"}.` : "Nobody here."}</div>`
  }`;
  glFillFaces(glInfo);
  glInfo.querySelectorAll("[data-pp]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        glFocus(G.people[+row.dataset.pp]);
      }),
  );
  glInfo.querySelectorAll("[data-pl]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        glSelect(G.places.find((place) => place.key === row.dataset.pl));
      }),
  );
  const allBtn = document.getElementById("glAll");
  if (allBtn) {
    allBtn.onclick = () => {
      play("choice");
      glSelect(null);
    };
  }
}
/** The place a person belongs to. */
const glPlaceOf = (who) => G.places.find((place) => place.people.includes(who));
/** Turns the globe so a point faces the viewer. */
const glTurnTo = (point) => {
  G.target = [-point[0], -Math.max(-60, Math.min(60, point[1]))];
  G.vel = [0, 0];
};
/** Selects a place. */
function glSelect(place) {
  G.sel = place;
  G.focus = null;
  if (place && place.pt) {
    glTurnTo(place.pt);
  }
  glPanel();
  glInfo.scrollTop = 0;
}
/** Focuses a person (again to clear) and turns the globe to them. */
function glFocus(who) {
  G.focus = G.focus === who ? null : who;
  const place = glPlaceOf(who);
  if (place) {
    glTurnTo(place.pt);
  }
  glInfo
    .querySelectorAll("[data-pp]")
    .forEach((row) => row.classList.toggle("on", G.people[+row.dataset.pp] === G.focus));
}
/** Animation frame: applies the spin speed, which slows down over time, and redraws. */
function glTick(now) {
  if (!glEl.classList.contains("open")) {
    return;
  }
  const step = Math.min(50, now - (G.last || now));
  G.last = now;
  if (!G.drag) {
    if (G.target) {
      G.rot[0] += (((((G.target[0] - G.rot[0]) % 360) + 540) % 360) - 180) * 0.12;
      G.rot[1] += (G.target[1] - G.rot[1]) * 0.12;
      if (
        Math.abs(G.target[1] - G.rot[1]) < 0.1 &&
        Math.abs(((((G.target[0] - G.rot[0]) % 360) + 540) % 360) - 180) < 0.1
      ) {
        G.target = null;
      }
    } else if (Math.abs(G.vel[0]) + Math.abs(G.vel[1]) > 0.01) {
      G.rot[0] += G.vel[0];
      G.rot[1] = Math.max(-80, Math.min(80, G.rot[1] + G.vel[1]));
      G.vel = G.vel.map((value) => value * 0.94);
    } else if (!G.sel && !G.focus && (G.idle += step) > 2500) {
      G.rot[0] += step * 0.005;
    }
  }
  glDraw();
  G.raf = requestAnimationFrame(glTick);
}
/** Orthographic projection for a canvas of the given size. */
const glProj = (size) => {
  const scale = size / glCv.clientWidth;
  return d3
    .geoOrthographic()
    .scale(size / 2 - scale * 10)
    .translate([size / 2, size / 2])
    .rotate([G.rot[0], G.rot[1]])
    .clipAngle(90);
};
/** Draws a round portrait at x, y with the given radius. */
function glDisc(ctx, img, x, y, radius, dim, zoom) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 7);
  ctx.closePath();
  ctx.fillStyle = "#dfe8f5";
  ctx.fill();
  ctx.clip();
  if (img) {
    ctx.drawImage(img, x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.restore();
  ctx.lineWidth = dim * zoom;
  ctx.strokeStyle = "#fff";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 7);
  ctx.stroke();
}
/** Draws the globe: ocean, land, place markers and labels with stacked portraits. */
function glDraw() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = glCv.clientWidth;
  const pxW = Math.round(cssW * dpr);
  if (glCv.width !== pxW) {
    glCv.width = glCv.height = pxW;
  }
  const ctx = glCv.getContext("2d");
  const radius = pxW / 2 - dpr * 10;
  const proj = glProj(pxW);
  const path = d3.geoPath(proj, ctx);
  ctx.clearRect(0, 0, pxW, pxW);
  const shade = ctx.createRadialGradient(pxW / 2, pxW / 2, radius * 0.96, pxW / 2, pxW / 2, radius * 1.09);
  shade.addColorStop(0, "rgba(120,190,255,.55)");
  shade.addColorStop(1, "rgba(120,190,255,0)");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(pxW / 2, pxW / 2, radius * 1.09, 0, 7);
  ctx.fill();
  const rim = ctx.createRadialGradient(
    pxW / 2 - radius * 0.35,
    pxW / 2 - radius * 0.4,
    radius * 0.1,
    pxW / 2,
    pxW / 2,
    radius,
  );
  rim.addColorStop(0, "#4fb3f5");
  rim.addColorStop(0.7, "#1a6fc2");
  rim.addColorStop(1, "#0b3f7e");
  ctx.fillStyle = rim;
  ctx.beginPath();
  path({
    type: "Sphere",
  });
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.09)";
  ctx.lineWidth = dpr * 0.6;
  ctx.beginPath();
  path(d3.geoGraticule10());
  ctx.stroke();
  const counts = new Map(G.places.map((place) => [place.key, place.people.filter(glHas).length]));
  const maxCount = Math.max(1, ...counts.values());
  const color = G.mode === "traits" ? (G.trait ? FT_COND[G.trait].col : "#e0533d") : "#f4c044";
  for (const feature of glFeat) {
    const count = (feature.code && counts.get(feature.code)) || 0;
    const selected = G.sel && G.sel.key === feature.code;
    ctx.beginPath();
    path(feature);
    ctx.fillStyle = count
      ? d3.interpolateRgb("#9ccf7c", color)(0.45 + (count * 0.55) / maxCount)
      : feature.properties.name === "Antarctica"
        ? "#eef4f8"
        : "#8cc47a";
    ctx.fill();
    ctx.strokeStyle = selected ? "#ffffff" : "rgba(40,70,40,.55)";
    ctx.lineWidth = (selected ? 2.4 : 0.6) * dpr;
    ctx.stroke();
  }
  const shine = ctx.createRadialGradient(
    pxW / 2 - radius * 0.4,
    pxW / 2 - radius * 0.45,
    radius * 0.2,
    pxW / 2,
    pxW / 2,
    radius,
  );
  shine.addColorStop(0, "rgba(255,255,255,.12)");
  shine.addColorStop(1, "rgba(0,10,40,.35)");
  ctx.fillStyle = shine;
  ctx.beginPath();
  path({
    type: "Sphere",
  });
  ctx.fill();
  const center = [-G.rot[0], -G.rot[1]];
  const dot = dpr * 13;
  const unit = dpr * 11;
  const pad = dpr * 40;
  const labels = G.places
    .map((place) => {
      const people = place.people.filter(glHas).sort((first, second) => first.order - second.order);
      if (!people.length || d3.geoDistance(place.pt, center) > Math.PI / 2 - 0.05) {
        return null;
      }
      const [sx, sy] = proj(place.pt);
      const shown = Math.min(3, people.length);
      const boxW = dot * 2 + shown * unit * 1.45 + (people.length > 3 ? unit * 1.6 : 0) + dpr * 4;
      return {
        P: place,
        ppl: people,
        x0: sx,
        y0: sy,
        x: sx - dot,
        y: sy - dot,
        w: boxW,
        k: shown,
      };
    })
    .filter(Boolean)
    .sort((first, second) => first.y0 - second.y0);
  for (const label of labels) {
    label.x = Math.max(dpr * 4, Math.min(pxW - label.w - dpr * 6, label.x));
    label.y = Math.max(dpr * 4, Math.min(pxW - pad, label.y));
  }
  for (let pass = 0; pass < 6; pass++) {
    for (let k = 0; k < labels.length; k++) {
      for (let j = k + 1; j < labels.length; j++) {
        const first = labels[k];
        const second = labels[j];
        if (
          first.x < second.x + second.w &&
          second.x < first.x + first.w &&
          first.y < second.y + pad &&
          second.y < first.y + pad
        ) {
          second.y = first.y + pad;
        }
      }
    }
  }
  G.hits = [];
  for (const label of labels) {
    const { P: place, ppl: people, x0: px, y0: py, k: shown } = label;
    const lx = label.x + dot;
    const ly = label.y + dot;
    const active = G.sel === place;
    if (Math.hypot(lx - px, ly - py) > dpr * 4) {
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = dpr * 1.2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(px, py, dpr * 2.4, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = active ? "rgba(255,255,255,.95)" : "rgba(6,20,48,.72)";
    ctx.beginPath();
    ctx.roundRect(label.x - dpr * 2, label.y - dpr * 2, label.w + dpr * 2, dot * 2 + dpr * 4, dot + dpr * 2);
    ctx.fill();
    glDisc(ctx, place.cave ? glFace(place.people[0]) : glImg(glFlag(place.key)), lx, ly, dot, 2, dpr);
    if (place.cave) {
      ctx.strokeStyle = "#a1887f";
      ctx.lineWidth = dpr * 2.5;
      ctx.beginPath();
      ctx.arc(lx, ly, dot + dpr * 1.5, 0, 7);
      ctx.stroke();
    }
    const others = place.cave ? people.filter((who) => who !== place.people[0]) : people;
    others
      .slice(0, 3)
      .forEach((who, index) =>
        glDisc(ctx, glFace(who), lx + dot + unit * 0.9 + index * unit * 1.45, ly, unit, 1.5, dpr),
      );
    if (others.length > 3) {
      const labelX = lx + dot + unit * 0.9 + unit * 3 * 1.45 - unit * 0.2;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(labelX, ly, unit * 0.85, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#1b2430";
      ctx.font = `900 ${Math.round(unit * 0.9)}px Nunito, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+" + (others.length - 3), labelX, ly + dpr * 0.5);
    }
    ctx.font = `900 ${Math.round(dpr * 10)}px Nunito, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.lineWidth = dpr * 3;
    ctx.strokeStyle = "rgba(0,0,0,.75)";
    ctx.strokeText(place.short, label.x, label.y + dot * 2 + dpr * 3);
    ctx.fillStyle = "#fff";
    ctx.fillText(place.short, label.x, label.y + dot * 2 + dpr * 3);
    G.hits.push({
      P: place,
      x: label.x - dpr * 2,
      y: label.y - dpr * 2,
      w: label.w + dpr * 2,
      h: pad,
    });
  }
  const focusWho = G.focus;
  const focusPlace = focusWho && glPlaceOf(focusWho);
  if (focusPlace && d3.geoDistance(focusPlace.pt, center) < Math.PI / 2) {
    const [focusX, focusY] = proj(focusPlace.pt);
    const ring = dpr * 30;
    const labelY = focusY - ring - dpr * 26;
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.arc(focusX + dpr * 2, labelY + dpr * 3, ring, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = dpr * 2;
    ctx.beginPath();
    ctx.moveTo(focusX, focusY);
    ctx.lineTo(focusX, labelY + ring);
    ctx.stroke();
    glDisc(ctx, glFace(focusWho), focusX, labelY, ring, 3, dpr);
    ctx.font = `900 ${Math.round(dpr * 12)}px Nunito, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.lineWidth = dpr * 4;
    ctx.strokeStyle = "rgba(0,0,0,.8)";
    ctx.strokeText(focusWho.name, focusX, labelY - ring - dpr * 4);
    ctx.fillStyle = "#fff";
    ctx.fillText(focusWho.name, focusX, labelY - ring - dpr * 4);
  }
}
/** Globe input: drag to rotate, tap to select a place or country. */
glCv.addEventListener("pointerdown", (evt) => {
  glCv.setPointerCapture(evt.pointerId);
  glCv.classList.add("drag");
  G.drag = {
    x: evt.clientX,
    y: evt.clientY,
    x0: evt.clientX,
    y0: evt.clientY,
  };
  G.vel = [0, 0];
  G.target = null;
  G.idle = 0;
});
glCv.addEventListener("pointermove", (evt) => {
  if (!G.drag) {
    return;
  }
  const speed = 120 / glCv.clientWidth;
  const dx = (evt.clientX - G.drag.x) * speed;
  const dy = (evt.clientY - G.drag.y) * speed;
  G.rot[0] += dx;
  G.rot[1] = Math.max(-80, Math.min(80, G.rot[1] - dy));
  G.vel = [dx, -dy];
  G.drag.x = evt.clientX;
  G.drag.y = evt.clientY;
});
glCv.addEventListener("pointerup", (evt) => {
  const start = G.drag;
  G.drag = null;
  glCv.classList.remove("drag");
  if (!start) {
    return;
  }
  if (Math.hypot(evt.clientX - start.x0, evt.clientY - start.y0) > 6) {
    return;
  }
  G.vel = [0, 0];
  const rect = glCv.getBoundingClientRect();
  const ratio = glCv.width / rect.width;
  const point = [(evt.clientX - rect.left) * ratio, (evt.clientY - rect.top) * ratio];
  const hit = [...G.hits]
    .reverse()
    .find(
      (box) =>
        point[0] >= box.x && point[0] <= box.x + box.w && point[1] >= box.y && point[1] <= box.y + box.h,
    );
  const geo = glProj(glCv.width).invert(point);
  const feature = !hit && geo && glFeat.find((candidate) => d3.geoContains(candidate, geo));
  const code = feature && feature.code;
  play("choice");
  glSelect(
    hit
      ? hit.P
      : code
        ? G.places.find((place) => place.key === code) || {
            key: code,
            name: ftCountryName(code),
            short: ftCountryName(code),
            pt: glPointOf(code),
            people: [],
          }
        : null,
  );
});
/** Mode buttons on the globe. */
glEl.querySelectorAll("[data-gm]").forEach(
  (button) =>
    (button.onclick = () => {
      play("choice");
      glSetMode(button.dataset.gm);
    }),
);
/** Close the globe, or open it from the family tree button. */
document.getElementById("glX").onclick = () => {
  play("choice");
  glEl.classList.remove("open");
  cancelAnimationFrame(G.raf);
};
document.getElementById("ftGlobeBtn").onclick = () => {
  play("choice");
  openGlobe("anc");
};
blScroll(glInfo, "light");
// =================================================================================================
// 13. MIND AND BODY: SHARED HELPERS AND ACTIVITY LIST
// =================================================================================================
/** Sounds for the Mind & Body activities. */
SND.simon1 = new Audio("sounds/a16_sndSimonButton1.wav");
SND.simon2 = new Audio("sounds/a16_sndSimonButton2.wav");
SND.simon3 = new Audio("sounds/a16_sndSimonButton3.wav");
SND.simon4 = new Audio("sounds/a16_sndSimonButton4.wav");
SND.pageFlip = new Audio("sounds/a16_sndBookPageFlip.wav");
SND.footstep = new Audio("sounds/a16_sndFootstep1.wav");
SND.guitar = new Audio("sounds/a16_sndGuitarChorus.wav");
/** Adds the gym illnesses to the shared ILLS table. */
Object.assign(ILLS, {
  "Athlete's Foot": 80,
  Ringworm: 110,
  "Staph Infection": 420,
  "E. coli Infection": 380,
});
/** Mind & Body save data, created once: gym name, diet price cache, instruments, martial arts and per-year flags. */
const MB = () =>
  (state.mb ||= {
    gym: null,
    lib: {
      last: -9,
      streak: 0,
      year: -1,
    },
    did: {},
    instr: {},
    martial: {},
    model: 0,
  });
/** True the first time this activity is used in a year (it gives its bonus only then). */
const mbFirst = (key) => {
  const did = MB().did;
  return did[key] !== state.age && ((did[key] = state.age), true);
};
/** HTML for a labelled stat bar. */
const mbBar = (label, value, color) =>
  `<b>${label}</b><i><u style="width:${Math.max(value, 2)}%;background:${color || barCol(value)}"></u></i>`;
/** Result card for a Mind & Body activity: rows, bars and an optional log line. */
function mbRes(title, text, { rows = [], bars = [], log: said, after: after } = {}) {
  // [mod] come back to where you were: when an activity opened from Mind & Body ends (and has no follow-up of its
  // own), keep the Mind & Body list open and reopen the same activity card on OK (Activities > Mind & Body > Martial Arts).
  const mbKey = window.__mbKey;
  const stay =
    !after &&
    mbKey &&
    typeof MB_DO[mbKey] == "function" &&
    screen.classList.contains("open") &&
    sTitle.textContent === "MIND & BODY";
  if (!stay) {
    snapClose();
  }
  renderStats();
  if (said) {
    say(said);
  }
  notice(
    title,
    text,
    stay
      ? () => {
          if (!state.dead) {
            if (sTitle.textContent === "MIND & BODY" && screen.classList.contains("open")) {
              MB_DO[mbKey]();
            }
          }
        }
      : after,
    true,
    (rows.length
      ? `<table class="nt"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>`
      : "") +
      (bars.length ? `<div class="ev-bars nb">${bars.map((bar) => mbBar(...bar)).join("")}</div>` : ""),
  );
}
/** Activity card: icon, text, optional rows and dropdowns, and a button that calls onGo with the chosen values. */
function mbCard({ icon: icon, title: title, lead: lead, rows = [], sels = [], btn: btn, onGo: onGo }) {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Mind &amp; Body</div>\n      <h4><img src="${icon}" alt=""><span>${title}</span></h4><div class="lead">${lead}</div>\n      ${rows.length ? `<table><tbody>${rows.map(([label, value]) => `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${sels.map(([label, options, selected = 0], index) => `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="mbS${index}">${options.map((choice, idx) => `<option value="${idx}"${idx === selected ? " selected" : ""}>${choice}</option>`).join("")}</select></div>`).join("")}\n      <button class="jm-apply ev-btn" id="mbGo">${btn}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    cDropClose();
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("mbGo").onclick = () => {
    const values = sels.map((sel, idx) => +document.getElementById(`mbS${idx}`).value);
    close();
    onGo(values);
  };
  evWrap.classList.add("open");
}
/** Pays the cost and runs done(), or says you can't afford it. */
const mbPay = (cost, done) => {
  if (state.money < cost) {
    snapClose();
    return notice("Not enough", `You need ${usd(cost)} for that.`, null, true);
  }
  state.money -= cost;
  renderStats();
  done();
};
/** Mind & Body menu: [key, label, description, min age, max age]. Items outside the age range are greyed out. */
const MB_LIST = [
  ["book", "Book", "Find a good book", 6],
  ["diet", "Diet", "Go on a diet", 18],
  ["garden", "Garden", "Plant something", 12],
  ["gym", "Gym", "Go to the gym", 12],
  ["instrument", "Instruments", "Practice an instrument", 6],
  ["library", "Library", "Visit the public library", 12],
  ["martial", "Martial Arts", "Practice a martial art", 8],
  ["meditate", "Meditation", "Clear your mind", 12],
  ["memory", "Memory Test", "Test your memory", 6],
  ["model", "Modeling Lessons", "Take modeling lessons", 13],
  ["space", "Space Camp", "Go to space camp", 8, 17],
  ["walk", "Walk", "Go for a walk", 8],
];
/** Opens the Mind & Body list. */
function openMindBodyAct() {
  sTitle.textContent = "MIND & BODY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = MB_LIST.map(([id, label, desc, minAge, maxAge = 999]) => {
    const locked = state.age < minAge || state.age > maxAge;
    return `<div class="row${locked ? " dis" : ""}" data-mb="${id}"><img src="${((key) => (key === "gym" ? `mind/gym-${PG() === "f" ? "f" : "m"}.png` : key === "diet" ? "mind/salad.png" : `mind/${key}.png`))(id)}"><div class="t"><b>${label}</b><span>${desc}</span></div>${locked ? "" : DOTS}</div>`;
  }).join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-mb]").forEach(
    (row) =>
      (row.onclick = () => {
        if (!row.classList.contains("dis")) {
          window.__mbKey = row.dataset.mb;
          MB_DO[row.dataset.mb]();
        }
      }),
  );
}
/** Gym illnesses: [name, icon, phrase, heal years]. Heal years 0 means no fixed end. */
const GYM_ILLS = [
  ["Athlete's Foot", "mind/foot.png", "athlete's foot", 2],
  ["Ringworm", "mind/microbe.png", "ringworm", 2],
  ["Staph Infection", "mind/petri.png", "a staph infection", 0],
  ["Common Cold", "mind/mask.png", "the common cold", 1],
  ["E. coli Infection", "mind/vomit.png", "an E. coli infection", 1],
];
/** After a gym visit: 8% chance to catch an illness you don't have. Returns a card to show, or null. */
function gymGerms(gymName) {
  // 8% chance per visit.
  if (!chance(0.08)) {
    return null;
  }
  const options = GYM_ILLS.filter((ill) => !hasIll(ill[0]));
  if (!options.length) {
    return null;
  }
  const [illName, img, phrase, healAfter] = any(options);
  ills().push({
    name: illName,
    drain: illName === "Staph Infection" ? rint(2, 4) : rint(1, 2),
    known: true,
    heal: healAfter ? state.age + healAfter : null,
  });
  state.stats.Health = clamp(state.stats.Health - rint(1, 4));
  renderStats();
  say(`I caught ${phrase} at the gym.`);
  return () =>
    illnessCard(img, illName, `You are suffering from ${phrase}. You must have picked it up at ${gymName}.`);
}
// =================================================================================================
// 14. DIETS
// =================================================================================================
/** Diet effects per year. h = health, hap = happiness, lk = looks (each a [min, max] range). mal = chance of extra malnutrition, keep = health bonus under 60, y = year it appears (old era). */
const DIETS = {
  Mediterranean: {
    h: [2, 4],
    hap: [1, 2],
    long: 0.75,
  },
  "Weight Watchers": {
    h: [1, 3],
    hap: [1, 2],
  },
  "Jenny Craig": {
    h: [1, 3],
    hap: [1, 2],
  },
  Nutrisystem: {
    h: [1, 3],
    keep: 1,
  },
  "South Beach": {
    h: [1, 3],
    lk: [0, 1],
  },
  Keto: {
    h: [1, 3],
    hap: [-1, 0],
  },
  Paleo: {
    h: [1, 3],
    hap: [-2, -1],
    lk: [0, 1],
  },
  Vegetarian: {
    h: [1, 3],
    mal: 0.1,
  },
  Vegan: {
    h: [1, 3],
    hap: [-2, 0],
    mal: 0.12,
  },
  "Hot Cheetos": {
    h: [-12, -7],
    bad: "eating nothing but Hot Cheetos",
  },
  Tapeworm: {
    h: [-10, -6],
    lk: [-6, -3],
    bad: "the tapeworm diet",
  },
  Liquid: {
    h: [-5, -2],
    hap: [-2, -1],
    lk: [-2, -1],
    mal: 0.15,
    bad: "malnutrition from the liquid diet",
  },
  "High Calorie": {
    h: [-5, -2],
    hap: [1, 3],
    lk: [-2, -1],
    bad: "complications from obesity",
  },
  Atkins: {
    h: [-2, 0],
  },
  Whole30: {
    h: [1, 3],
    hap: [-1, 0],
  },
  "Graham Diet": {
    h: [1, 3],
    hap: [-2, -1],
    y: 1830,
  },
  "Water Cure": {
    h: [0, 2],
    hap: [-1, 1],
    y: 1843,
  },
  "Vinegar Diet": {
    h: [-4, -2],
    lk: [0, 2],
    mal: 0.15,
    bad: "starving on the vinegar diet",
    y: 1820,
  },
  "Banting Diet": {
    h: [1, 3],
    lk: [0, 1],
    y: 1863,
  },
  "Battle Creek Diet": {
    h: [1, 3],
    hap: [-1, 0],
    y: 1876,
  },
  "Salisbury Diet": {
    h: [0, 2],
    hap: [-2, -1],
    y: 1888,
  },
  Fletcherism: {
    h: [0, 2],
    hap: [-1, 0],
    y: 1895,
  },
  "Beef Tea Diet": {
    h: [0, 1],
    keep: 1,
    y: 1800,
  },
  "Arsenic Wafers": {
    h: [-7, -3],
    lk: [1, 3],
    bad: "arsenic poisoning from slimming wafers",
    y: 1850,
  },
  "Plain Living": {
    h: [1, 2],
    hap: [-1, 1],
    y: 1800,
  },
  "Sanitarium Rest Cure": {
    h: [2, 4],
    hap: [0, 2],
    long: 0.5,
    y: 1866,
  },
};
/** Diets from the old era. */
const OLD_DIETS = new Set([
  "Graham Diet",
  "Water Cure",
  "Vinegar Diet",
  "Banting Diet",
  "Battle Creek Diet",
  "Salisbury Diet",
  "Fletcherism",
  "Beef Tea Diet",
  "Arsenic Wafers",
  "Plain Living",
  "Sanitarium Rest Cure",
  "Vegetarian",
  "Tapeworm",
]);
/** Diets on offer now. Vegetarian and Tapeworm are offered in both eras. */
const dietNames = () =>
  Object.keys(DIETS).filter((dietName) =>
    isOldEra()
      ? OLD_DIETS.has(dietName) &&
        (dietName === "Tapeworm" ? 1895 : dietName === "Vegetarian" ? 1847 : DIETS[dietName].y) <= yearNow()
      : !OLD_DIETS.has(dietName) || dietName === "Vegetarian" || dietName === "Tapeworm",
  );
/** Monthly diet prices in dollars (converted to local currency when shown). */
const DIET_USD = {
  Mediterranean: 250,
  "Weight Watchers": 350,
  "Jenny Craig": 400,
  Nutrisystem: 500,
  "South Beach": 325,
  Keto: 320,
  Paleo: 350,
  Vegetarian: 225,
  Vegan: 275,
  Atkins: 275,
  Whole30: 330,
  "High Calorie": 400,
  "Hot Cheetos": 200,
  Liquid: 175,
  Tapeworm: 150,
  "Graham Diet": 180,
  "Water Cure": 300,
  "Vinegar Diet": 60,
  "Banting Diet": 260,
  "Battle Creek Diet": 340,
  "Salisbury Diet": 320,
  Fletcherism: 90,
  "Beef Tea Diet": 150,
  "Arsenic Wafers": 120,
  "Plain Living": 80,
  "Sanitarium Rest Cure": 900,
};
/** Monthly diet price in the local currency. */
const dietPrice = (dietName) => localPrice(DIET_USD[dietName]);
/** Each birthday on a diet: pay for the year (11 months in the first year, 12 after), then apply the effects. Quits if you can't pay. */
function dietYear() {
  if (typeof state.diet == "string") {
    state.diet = null;
  }
  const current = state.diet;
  if (!current || state.dead || state.age === current.since) {
    return;
  }
  const info = DIETS[current.name];
  if (!info) {
    state.diet = null;
    return;
  }
  if (state.prison) {
    return;
  }
  const cost = current.cost * (current.firstYear === false ? 12 : 11);
  if (state.money < cost) {
    state.diet = null;
    return say(`I couldn't afford the ${current.name} diet anymore and quit.`);
  }
  state.money -= cost;
  current.firstYear = false;
  const stats = state.stats;
  const roll = (range) => (range ? rint(range[0], range[1]) : 0);
  let healthChange = roll(info.h);
  if (info.mal && chance(info.mal)) {
    healthChange -= rint(2, 5);
  }
  if (info.keep && stats.Health < 60) {
    healthChange += 1;
  }
  stats.Health = clamp(stats.Health + healthChange);
  stats.Happiness = clamp(stats.Happiness + roll(info.hap));
  stats.Looks = clamp(stats.Looks + roll(info.lk));
  renderStats();
}
/** Apply the diet after the birthday screen has settled. */
ageBtnEl.addEventListener("click", () => setTimeout(dietYear, 0));
// =================================================================================================
// 15. MIND AND BODY ACTIVITIES
// =================================================================================================
/** True when distances are shown in kilometres (outside the US). */
const KM = () => state.country !== "us";
/** Mind & Body activities keyed by the MB_LIST key. Each opens its card and reports the result with mbRes. */
const MB_DO = {
  book: () => {
    const genres = [
      "Mystery",
      "Romance",
      "Science Fiction",
      "Fantasy",
      "Biography",
      "Self-Help",
      "History",
      "Horror",
      "Poetry",
      "Thriller",
    ];
    mbCard({
      icon: "mind/book.png",
      title: "Book",
      lead: "Find a good book to read today!",
      sels: [["Pick a genre:", genres]],
      btn: "Read a book",
      onGo: ([choice]) => {
        play("pageFlip");
        const firstTime = mbFirst("book");
        const bookTitle = ftBook ? ftBook() : "a good book";
        const enjoy = rint(10, 100);
        if (firstTime) {
          fx(
            {
              Smarts: +rint(1, 3),
              Happiness: +rint(1, 4),
            },
            "",
          );
        }
        mbRes(
          any(["Page turner", "Bookworm", "Couldn't put it down", "Story time"]),
          `You read a ${genres[choice].toLowerCase()} book called <i>${bookTitle}</i>.`,
          {
            bars: [["Enjoyment", enjoy]],
            log: `I read a ${genres[choice].toLowerCase()} book called ${bookTitle}.`,
          },
        );
      },
    });
  },
  diet: () => {
    if (state.diet && !state.diet.cost) {
      state.diet = null;
    }
    const save = MB();
    const prices = (
      save.dietPrices &&
      save.dietPrices.age === state.age &&
      save.dietPrices.country === state.country &&
      save.dietPrices.v === 3
        ? save.dietPrices
        : (save.dietPrices = {
            v: 3,
            age: state.age,
            country: state.country,
            list: dietNames()
              .sort(() => Math.random() - 0.5)
              .slice(0, rint(7, 9))
              .map((dietName) => [dietName, dietPrice(dietName)]),
          })
    ).list.filter(([dietName]) => !state.diet || dietName !== state.diet.name);
    const choices = prices
      .map(([dietName, price]) => `${dietName} (${usd(price)}/mo)`)
      .concat(state.diet ? ["Stop dieting"] : []);
    mbCard({
      icon: "mind/salad.png",
      title: "Diet",
      lead: "Start a diet today!",
      rows: state.diet ? [["Current Diet", `${state.diet.name} (${usd(state.diet.cost)}/mo)`]] : [],
      sels: [["Pick your diet:", choices]],
      btn: "Start this diet",
      onGo: ([choice]) => {
        if (choice >= prices.length) {
          const oldDiet = state.diet.name;
          state.diet = null;
          return mbRes("Back to normal", `You stopped the ${oldDiet} diet.`, {
            log: `I stopped the ${oldDiet} diet.`,
          });
        }
        const [dietName, cost] = prices[choice];
        mbPay(cost, () => {
          state.diet = {
            name: dietName,
            cost: cost,
            since: state.age,
          };
          mbRes(any(["New me", "Eating right", "Fresh start"]), `You started the ${dietName} diet.`, {
            log: `I started the ${dietName} diet.`,
          });
        });
      },
    });
  },
  garden: () => {
    const house = (state.props || [])[0];
    const plant = any([
      "kale",
      "tomatoes",
      "carrots",
      "tulips",
      "roses",
      "sunflowers",
      "potatoes",
      "strawberries",
      "basil",
      "lettuce",
      "peppers",
      "zucchini",
    ]);
    const place = house
      ? `the garden of your ${house.name.toLowerCase()} at ${house.addr}`
      : state.age < 18
        ? "your parents' garden"
        : "a community garden";
    if (mbFirst("garden")) {
      fx(
        {
          Happiness: +rint(2, 5),
          Health: +rint(0, 2),
        },
        "",
      );
    }
    mbRes(
      any(["Planting for tomorrow", "Green thumb", "Getting my hands dirty"]),
      `You planted some ${plant} in ${place}.`,
      {
        bars: [["Relaxation", rint(5, 100)]],
        log: `I planted some ${plant} in ${place}.`,
      },
    );
  },
  gym: () => {
    const save = MB();
    save.gym ||= `${any(["Silicon", "Iron", "Titan", "Summit", "Golden", "Pulse", "Apex", "Core", "Elite", "Liberty", "Anytime", "Peak"])} Fitness Center`;
    // Free for under 18s, $15 otherwise.
    const fee = state.age < 18 ? 0 : 15;
    mbCard({
      icon: `mind/gym-${PG() === "f" ? "f" : "m"}.png`,
      title: "Gym",
      lead: "Go to your local gym and workout today!",
      rows: [
        ["Gym", save.gym],
        ["Cost", fee ? usd(fee) : "Free"],
      ],
      btn: "Go to the gym",
      onGo: () =>
        (fee ? (next) => mbPay(fee, next) : (next) => next())(() => {
          const enjoy = rint(5, 100);
          if (mbFirst("gym")) {
            fx(
              {
                Health: +rint(2, 5),
                Looks: +rint(0, 2),
                Happiness: enjoy > 60 ? +rint(1, 3) : 0,
              },
              "",
            );
          }
          const germ = gymGerms(save.gym);
          mbRes(
            any(["Pure gains", "Feel the burn", "Beast mode", "No pain, no gain"]),
            `You worked out at ${save.gym}.`,
            {
              bars: [["Enjoyment", enjoy]],
              log: `I worked out at ${save.gym}.`,
              after: germ,
            },
          );
        }),
    });
  },
  instrument: () => {
    const instruments = [
      "Guitar",
      "Piano",
      "Violin",
      "Drums",
      "Bass",
      "Flute",
      "Saxophone",
      "Cello",
      "Trumpet",
      "Harp",
      "Clarinet",
      "Ukulele",
    ];
    const save = MB();
    mbCard({
      icon: "mind/instrument.png",
      title: "Instruments",
      lead: "Practice an instrument today!",
      sels: [["Pick your instrument:", instruments, save.lastInstr || 0]],
      btn: "Practice",
      onGo: ([index]) => {
        const instrName = instruments[index];
        save.lastInstr = index;
        if (/Guitar|Bass|Ukulele/.test(instrName)) {
          play("guitar");
        }
        const skill = (save.instr[instrName] = Math.min(
          100,
          (save.instr[instrName] || 0) +
            (mbFirst("instr" + instrName) ? rint(4, 9) : rint(0, 2)) * (state.talent === "music" ? 2 : 1),
        ));
        fx(
          {
            Happiness: +rint(0, 3),
            Smarts: chance(0.4) ? 1 : 0,
          },
          "",
        );
        mbRes(
          any(["Practice makes perfect", "Making music", "Hitting the right notes"]),
          `You practiced the ${instrName.toLowerCase()}.`,
          {
            bars: [["Skill", skill]],
            log: `I practiced the ${instrName.toLowerCase()}.`,
          },
        );
      },
    });
  },
  library: () => {
    const save = MB().lib;
    const libName = `${state.city || city} Public Library`;
    let bonus = 0;
    if (save.year !== state.age) {
      save.streak = save.last === state.age - 1 ? save.streak + 1 : 1;
      save.last = save.year = state.age;
      bonus = save.streak === 1 ? 1 : Math.min(7, rint(1, 2) + save.streak);
      fx(
        {
          Smarts: +bonus,
          Happiness: +rint(0, 2),
        },
        "",
      );
    }
    const activity = any([
      `enjoying the scent of old books at ${libName}`,
      `browsing the shelves at ${libName}`,
      `reading in a quiet corner of ${libName}`,
      `studying at ${libName}`,
    ]);
    let after = null;
    if (state.age >= 14 && chance(0.14)) {
      const lover = makeLover({
        g: crushGender() || (chance(0.5) ? "m" : "f"),
        ages: [Math.max(14, state.age - 5), state.age + 6],
      });
      const noun =
        loverAge(lover) < 18 ? (lover.g === "f" ? "girl" : "boy") : lover.g === "f" ? "woman" : "man";
      after = () =>
        loveInterest(
          lover,
          `A ${noun} you met while ${activity.replace(/^enjoying the scent of old books/, "looking for a book")} has asked you on a date.`,
        );
    }
    mbRes(
      any(["Walking encyclopedia", "Bookworm", "Knowledge is power", "Shhh!"]),
      `You spent some time ${activity}.`,
      {
        bars: [["Enjoyment", rint(5, 100)]],
        log: `I visited ${libName}.${save.streak > 1 && bonus ? ` That's ${save.streak} years in a row.` : ""}`,
        after: after,
      },
    );
  },
  martial: () => {
    const arts = [
      "Karate",
      "Judo",
      "Taekwondo",
      "Kung Fu",
      "Jiu-Jitsu",
      "Krav Maga",
      "Muay Thai",
      "Aikido",
      "Kickboxing",
    ];
    const save = MB();
    mbCard({
      icon: "mind/martial.png",
      title: "Martial Arts",
      lead: "Practice a martial art today!",
      sels: [["Pick a martial art:", arts, save.lastMartial || 0]],
      btn: "Practice",
      onGo: ([index]) => {
        const artName = arts[index];
        save.lastMartial = index;
        if (chance(0.05)) {
          fx(
            {
              Health: -rint(4, 10),
            },
            "",
          );
          return mbRes("Ouch!", `You got hurt practicing ${artName.toLowerCase()}.`, {
            bars: [["Damage", rint(20, 80), "#b3261e"]],
            log: `I got hurt practicing ${artName}.`,
          });
        }
        const skill = (save.martial[artName] = Math.min(
          100,
          (save.martial[artName] || 0) + (mbFirst("mart" + artName) ? rint(4, 9) : rint(0, 2)),
        ));
        fx(
          {
            Health: +rint(0, 3),
            Happiness: +rint(0, 2),
          },
          "",
        );
        mbRes(any(["Hi-yah!", "Discipline", "Wax on, wax off"]), `You practiced ${artName.toLowerCase()}.`, {
          bars: [["Skill", skill]],
          log: `I practiced ${artName}.`,
        });
      },
    });
  },
  meditate: () => {
    const minutes = any([5, 10, 15, 20, 30, 45, 60]);
    if (mbFirst("meditate")) {
      fx(
        {
          Happiness: +rint(2, 6),
          Health: +rint(0, 2),
        },
        "",
      );
    }
    mbRes(any(["Inner peace", "Zen", "Om"]), `You meditated for ${minutes} minutes.`, {
      bars: [["Relaxation", rint(10, 100)]],
      log: `I meditated for ${minutes} minutes.`,
    });
  },
  memory: () => memoryTest(),
  model: () => {
    mbCard({
      icon: "mind/model.png",
      title: "Modeling Lessons",
      lead: "Take modeling lessons today!",
      rows: [["Cost", usd(250)]],
      btn: "Take lessons",
      onGo: () =>
        mbPay(250, () => {
          const save = MB();
          save.model = Math.min(100, save.model + (mbFirst("model") ? rint(5, 10) : rint(0, 3)));
          fx(
            {
              Looks: +rint(0, 2),
              Happiness: +rint(0, 2),
            },
            "",
          );
          mbRes(any(["Strike a pose", "Work it", "Catwalk"]), "You took modeling lessons.", {
            bars: [["Skill", save.model]],
            log: "I took modeling lessons.",
          });
        }),
    });
  },
  space: () => {
    mbCard({
      icon: "mind/space.png",
      title: "Space Camp",
      lead: "Go to space camp today!",
      rows: [["Cost", usd(1500)]],
      btn: "Go to space camp",
      onGo: () =>
        mbPay(1500, () => {
          if (mbFirst("space")) {
            fx(
              {
                Smarts: +rint(2, 5),
                Happiness: +rint(3, 6),
              },
              "",
            );
          }
          mbRes(
            any(["To infinity", "Houston, we have a problem", "Ground control"]),
            `You spent a week at space camp and ${any(["rode the multi-axis trainer", "built a model rocket", "tried on a real space suit", "ate astronaut ice cream", "launched a rocket"])}.`,
            {
              bars: [["Enjoyment", rint(30, 100)]],
              log: "I went to space camp.",
            },
          );
        }),
    });
  },
  walk: () => {
    const styles = [
      ["Stroll", 3.2, "stroll"],
      ["Normal", 4.8, "walk"],
      ["Brisk", 6, "brisk walk"],
      ["Speed walk", 7.4, "speed walk"],
    ];
    const durations = [
      ["5 minutes", 5],
      ["15 minutes", 15],
      ["30 minutes", 30],
      ["45 minutes", 45],
      ["1 hour", 60],
      ["2 hours", 120],
    ];
    mbCard({
      icon: "mind/walk.png",
      title: "Walk",
      lead: "Go for a walk today!",
      sels: [
        ["Pick your pace:", styles.map((style) => style[0]), 1],
        ["Pick your time:", durations.map((duration) => duration[0]), 1],
      ],
      btn: "Do it",
      onGo: ([styleIndex, durIndex]) => {
        play("footstep");
        const [, speed, styleWord] = styles[styleIndex];
        const minutes = durations[durIndex][1];
        const miles = ((speed * minutes) / 60) * (0.85 + Math.random() * 0.3);
        const roll = rint(5, 100);
        if (mbFirst("walk")) {
          fx(
            {
              Health: +Math.max(1, Math.round(minutes / 30 + styleIndex)),
              Happiness: +rint(0, 3),
            },
            "",
          );
        }
        const distance = KM() ? `${miles.toFixed(2)} kilometers` : `${(miles / 1.609).toFixed(2)} miles`;
        const mood = roll > 80 ? "magnificent" : roll > 55 ? "lovely" : roll > 30 ? "pleasant" : "boring";
        mbRes(
          any(
            styleIndex >= 2
              ? ["Blood pumping", "Working up a sweat"]
              : ["Fresh air", "Stretching my legs", "Nice and easy"],
          ),
          `You went for ${mood === "boring" ? "a boring" : `a ${mood}`} ${styleWord} along ${any(["a scenic vista", "the river", "a quiet trail", "the beach", "the old town", "a park path", "the harbor"])}.`,
          {
            rows: [["Distance", distance]],
            bars: [["Enjoyment", roll]],
            log: `I went for a ${styleWord} (${distance}).`,
          },
        );
      },
    });
  },
};
// =================================================================================================
// 16. MEMORY TEST
// =================================================================================================
/** Simon-style memory test: watch the pads light up in order, then tap them back. */
function memoryTest() {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Mind &amp; Body</div>\n      <h4><img src="mind/memory.png" alt=""><span>Memory Test</span></h4><div class="lead">Start the test and then repeat back each sequence of lights and colors!</div>\n      <div class="simon" id="smB"><img src="mind/simonBoard.png" alt="">${[1, 2, 3, 4].map((pad) => `<img class="lit" data-q="${pad}" src="mind/simonLit${pad}.png" alt="">`).join("")}<img class="sc" id="smC" alt=""></div>\n      <div class="simon-msg" id="smM"></div><button class="jm-apply ev-btn hr-green" id="smGo">Start</button>\n      <div class="simon-n" id="smN">Sequences: 0</div><span class="simon-quit" id="smQ">Never mind</span></div>`;
  const board = document.getElementById("smB");
  const pic = document.getElementById("smC");
  const message = document.getElementById("smM");
  const goBtn = document.getElementById("smGo");
  const quitBtn = document.getElementById("smQ");
  const seq = [];
  let reward = 0;
  let pos = 0;
  let running = true;
  let accepting = false;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(() => running && fn(), ms));
  const showEye = (piece) => {
    pic.style.display = piece ? "" : "none";
    if (piece) {
      pic.src = `mind/simon${piece}.png`;
      pic.className = `sc ${piece.toLowerCase()}`;
    }
  };
  const flash = (pad, ms) => {
    const tile = board.querySelector(`[data-q="${pad}"]`);
    play("simon" + pad);
    tile.classList.add("on");
    later(() => tile.classList.remove("on"), ms);
  };
  showEye(null);
  const reset = () => {
    accepting = false;
    pos = 0;
    showEye("Eye");
    message.textContent = "Watch the pattern!";
    message.className = "simon-msg";
    seq.push(rint(1, 4));
    const onTime = Math.max(260, 520 - seq.length * 20);
    const offTime = Math.max(120, 220 - seq.length * 8);
    seq.forEach((pad, index) => later(() => flash(pad, onTime), 650 + index * (onTime + offTime)));
    later(
      () => {
        accepting = true;
        showEye("Hand");
        message.textContent = "Your turn!";
        message.className = "simon-msg go";
      },
      650 + seq.length * (onTime + offTime),
    );
  };
  const stopAll = () => {
    running = false;
    timers.forEach(clearTimeout);
    evWrap.classList.remove("open");
    if (mbFirst("memory") && reward) {
      fx(
        {
          Smarts: +Math.min(6, Math.ceil(reward / 2)),
        },
        "",
      );
    }
    mbRes(
      reward === 0
        ? "Maybe I should read a book..."
        : reward < 4
          ? "Not bad"
          : reward < 8
            ? "Sharp as a tack"
            : reward < 12
              ? "Impressive!"
              : "Photographic memory",
      `You scored ${reward} on your memory test.`,
      {
        log: `I scored ${reward} on a memory test.`,
      },
    );
  };
  board.addEventListener("pointerdown", (evt) => {
    if (!accepting || !running) {
      return;
    }
    const rect = board.getBoundingClientRect();
    const relX = (evt.clientX - rect.left) / rect.width;
    const relY = (evt.clientY - rect.top) / rect.height;
    if (
      Math.hypot(relX - 0.5, relY - 0.5) < 0.15 ||
      relX < 0.04 ||
      relX > 0.96 ||
      relY < 0.04 ||
      relY > 0.96
    ) {
      return;
    }
    const pad = relY < 0.5 ? (relX < 0.5 ? 1 : 2) : relX < 0.5 ? 4 : 3;
    flash(pad, 220);
    if (pad !== seq[pos]) {
      accepting = false;
      showEye("Face");
      message.textContent = "";
      play("buzzer");
      return later(stopAll, 1300);
    }
    if (++pos === seq.length) {
      accepting = false;
      reward++;
      document.getElementById("smN").textContent = `Sequences: ${reward}`;
      message.textContent = "";
      later(() => play("ding"), 260);
      later(reset, 900);
    }
  });
  goBtn.onclick = () => {
    goBtn.style.display = "none";
    quitBtn.textContent = "Give up";
    reset();
  };
  quitBtn.onclick = () => {
    if (!seq.length) {
      running = false;
      timers.forEach(clearTimeout);
      play("dismiss");
      return evWrap.classList.remove("open");
    }
    stopAll();
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 17. CUSTOM DROPDOWNS
// =================================================================================================
/** The open custom dropdown element, if any. */
let cDrop = null;
/** Closes the open custom dropdown. */
const cDropClose = () => {
  if (cDrop) {
    cDrop.remove();
    cDrop = null;
  }
};
/** Opens a custom dropdown for a select, above or below it, scrolled to the selected item. */
function cDropOpen(select) {
  cDropClose();
  const phone = document.querySelector(".phone");
  const phoneRect = phone.getBoundingClientRect();
  const selRect = select.getBoundingClientRect();
  const room = phoneRect.bottom - selRect.bottom - 12;
  const height = Math.max(87, Math.min(select.options.length * 29 + 2, 162.39999999999998, room));
  const drop = document.createElement("div");
  drop.className = "cdrop";
  Object.assign(drop.style, {
    left: selRect.left - phoneRect.left + "px",
    top: selRect.bottom - phoneRect.top + "px",
    width: `${selRect.width}px`,
    height: `${height}px`,
  });
  drop.innerHTML = `<div class="cdrop-list" style="height:${height}px">${[...select.options].map((opt, index) => `<div data-i="${index}" class="${index === select.selectedIndex ? "on" : ""}">${opt.textContent}</div>`).join("")}</div>`;
  phone.append(drop);
  cDrop = drop;
  const list = drop.firstElementChild;
  const selected = list.querySelector(".on");
  if (selected) {
    list.scrollTop = Math.max(0, selected.offsetTop - (height - selected.offsetHeight) / 2);
  }
  list.addEventListener("click", (evt) => {
    const item = evt.target.closest("[data-i]");
    if (item) {
      select.selectedIndex = +item.dataset.i;
      play("choice");
      select.dispatchEvent(
        new Event("input", {
          bubbles: true,
        }),
      );
      select.dispatchEvent(
        new Event("change", {
          bubbles: true,
        }),
      );
      cDropClose();
    }
  });
}
/** The select element under an event target, if any. */
const cDropSel = (evt) =>
  evt.target.closest && evt.target.closest(".phone .jm select, .phone .ev select, .phone .jcw select");
/** A press on a select opens or closes its list; a press elsewhere closes it. */
["pointerdown", "mousedown"].forEach((type) =>
  document.addEventListener(
    type,
    (evt) => {
      const hit = cDropSel(evt);
      if (hit) {
        evt.preventDefault();
        if (type === "pointerdown") {
          if (cDrop && cDrop._sel === hit) {
            return cDropClose();
          }
          cDropOpen(hit);
          cDrop._sel = hit;
        }
      } else if (cDrop && !evt.target.closest(".cdrop")) {
        cDropClose();
      }
    },
    true,
  ),
);
/** Keyboard: Escape closes; Space, Enter or Alt+Down on a select opens it. */
document.addEventListener(
  "keydown",
  (evt) => {
    const picked = cDropSel(evt);
    if (evt.key === "Escape") {
      cDropClose();
    } else if (
      picked &&
      (evt.key === " " || evt.key === "Enter" || (evt.key === "ArrowDown" && evt.altKey))
    ) {
      evt.preventDefault();
      cDropOpen(picked);
      cDrop._sel = picked;
    }
  },
  true,
);
/** Close the dropdown when the window is resized. */
window.addEventListener("resize", cDropClose);
/** Load-time calls left at the end of this file: draw the avatar and stats, scroll the log, update the dock tab, snap the life panel. */
renderAvatar();
renderStats();
log.scrollTop = log.scrollHeight;
updateDockTab();
snapLife();
