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
  sTitle.textContent = FL_I18N.L("SPIRITS_AND_SPIRITS");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openPropertyScreen(property);
  sList.innerHTML = ghosts
    .map(
      (ghost, index) =>
        `<div class="row sm" data-gh="${index}"><i class="ghf" data-gi="${index}"></i><div class="t"><b>${ghost.name} <em>${FL_I18N.L("SPIRITS_AND_GHOST")}</em></b><div class="rel">${FL_I18N.L("SPIRITS_AND_ACTIVENESS")} <i><u style="width:${Math.max(2, ghost.active)}%;background:#f5841f"></u></i></div></div>${DOTS}</div>`,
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
  ev.innerHTML = `<div data-ghost><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${ghost.name}</span><span class="kind">${FL_I18N.L("CARS_GHOST")}</span></div>
      <h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
      <table class="prof"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</b> ${ghost.name}</td></tr><tr><td><b>${FL_I18N.L("SPIRITS_AND_ENTITY")}</b> ${FL_I18N.L("CARS_GHOST")}</td></tr></tbody></table>
      <div class="ev-bars">${bar(FL_I18N.L("SPIRITS_AND_FRIENDLINESS"), ghost.friend, barCol(ghost.friend))}${bar(FL_I18N.L("SPIRITS_AND_ACTIVENESS"), ghost.active, "#f5841f")}</div>
      <button class="jm-apply ev-btn" data-gc="exorcise">${FL_I18N.L("SPIRITS_AND_EXORCISE_IT")}</button><button class="jm-apply ev-btn" data-gc="summon">${FL_I18N.L("SPIRITS_AND_TRY_TO_SUMMON_IT")}</button></div>`;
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
    iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("SPIRITS_AND_ARE_YOU_SURE_YOU_WANT", { NAME: ghost.name }), () => {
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
    tag: FL_I18N.L("CARS_GHOST"),
    person: {
      name: ghost.name,
      look: ghost.look,
      g: ghost.g,
      age: ghost.age,
    },
    iconSrc: "ghost/exorcism.png",
    title: FL_I18N.L("SPIRITS_AND_EXORCISM"),
    close: true,
    lead: L("SPIRITS_AND_HIRE_YOUR_LOCAL_EXORCIST_TO", { NAME: ghost.name }),
    rows: [[FL_I18N.L("JOBS_AND_COST"), usd(price)]],
    choices: [
      [
        L("SPIRITS_AND_HIRE_THE_EXORCIST"),
        () => {
          if (state.money < price) {
            return notice(L("HOUSING_CARS_FLAT_BROKE"), L("SPIRITS_AND_YOU_CAN_T_AFFORD_THE"), null, true, brokeRows(price));
          }
          state.money -= price;
          renderStats();
          snapClose();
          // Calmer ghosts (low activeness) are easier to banish.
          if (chance(0.25 + (100 - ghost.active) / 160)) {
            property.ghosts.splice(property.ghosts.indexOf(ghost), 1);
            say(L("SPIRITS_AND_I_HIRED_AN_EXORCIST_WHO", { NAME: ghost.name, PROP_LOWER: propLower }));
            if (property.ghosts.length) {
              return notice(
                L("SPIRITS_AND_THE_POWER_COMPELS_YOU"),
                L("SPIRITS_AND_THE_EXORCIST_BANISHED_FROM_YOUR", { NAME: ghost.name, PROP_LOWER: propLower }),
              );
            }
            property.sprite = property.sprite.replace(/-haunted$/, "");
            property.name = property.name.replace(/^Haunted /, "");
            property.price = Math.round(property.price / 0.7);
            return notice(
              L("SPIRITS_AND_THE_POWER_COMPELS_YOU"),
              L("SPIRITS_AND_THE_EXORCIST_BANISHED_YOUR_IS", { NAME: ghost.name, TO_LOWER_CASE: property.name.toLowerCase() }),
            );
          }
          ghost.active = clamp(ghost.active + rint(3, 10));
          say(L("SPIRITS_AND_I_TRIED_TO_HAVE_EXORCISED", { NAME: ghost.name, PROP_LOWER: propLower }));
          notice(L("SPIRITS_AND_THE_POWER_IS_UNCOMPELLING"), L("SPIRITS_AND_YOUR_ATTEMPT_TO_EXORCISE_FAILED", { NAME: ghost.name }));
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
      say(L("SPIRITS_AND_I_SUMMONED_WE_HAD_A", { NAME: ghost.name }));
      return notice(
        L("SPIRITS_AND_SPOOKY_ENCOUNTER"),
        L("SPIRITS_AND_APPEARED_BEFORE_YOU_SMILED_AND", { NAME: ghost.name }),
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
      say(L("SPIRITS_AND_I_SUMMONED_WHO_TRASHED_MY", { NAME: ghost.name, TO_LOWER_CASE: property.name.toLowerCase() }));
      notice(
        FL_I18N.L("SPIRITS_AND_POLTERGEIST"),
        L("SPIRITS_AND_APPEARED_IN_A_RAGE_AND", { NAME: ghost.name }),
        after,
        true,
      );
      return;
    }
  } else {
    say(L("SPIRITS_AND_I_TRIED_TO_SUMMON_BUT", { NAME: ghost.name }));
    return notice(L("RELATIONSHIPS_AND_NO_LUCK"), L("SPIRITS_AND_YOU_WERE_UNABLE_TO_SUMMON", { NAME: ghost.name }), after, true);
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
    tag: FL_I18N.L("MONEY_AND_SOCIAL"),
    iconSrc: `social/${siteKey}.png`,
    title: siteName,
    surprise: true,
    lead: `${FL_I18N.L("SPIRITS_AND_YOUR_FANS_ARE_DEMANDING_THAT", { SITE_NAME: siteName })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("SPIRITS_AND_SIGN_UP_FOR", { SITE_NAME: siteName }),
        () =>
          pickEmail(siteName, (email) =>
            signUpWithPw(siteKey, siteName, email, () =>
              notice(
                pickR(["Need...followers...", L("MONEY_AND_BUILDING_A_COMMUNITY"), L("SPIRITS_AND_HELLO_WORLD")]),
                L("SPIRITS_AND_YOU_SIGNED_UP_FOR_ACCOUNT", { ARTICLE: article, SITE_NAME: siteName, EMAIL: email }),
              ),
            ),
          ),
      ],
      [
        L("SPIRITS_AND_STAY_AWAY_FROM_IT"),
        () => {
          say(L("SPIRITS_AND_I_IGNORED_MY_FANS_DEMANDS", { SITE_NAME: siteName }));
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
          say(L("SPIRITS_AND_KEPT_ME_UP_ALL_NIGHT", { NAME: ghost.name, TO_LOWER_CASE: prop.name.toLowerCase() }));
          fx(
            {
              Happiness: -rint(1, 4),
            },
            "",
          );
          queuePopup(() => {
            play("ghost");
            notice(
              L("SPIRITS_AND_THINGS_THAT_GO_BUMP"),
              L("SPIRITS_AND_RATTLED_CHAINS_AND_MOANED_ALL", { NAME: ghost.name, TO_LOWER_CASE: prop.name.toLowerCase() }),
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
    say(L("SPIRITS_AND_MY_FAME_EARNED_ME_NEW", { FMT_N: fmtN(total) }));
  }
  socialStarCheck();
});
// =================================================================================================
// 3. FOUND ITEMS
// =================================================================================================
/** Found items (modern era): [name, phrase, image]. Drugs are in FOUND_DRUGS. */
const FOUND_ITEMS = [
  [L("SPIRITS_AND_MAN_PURSE"), L("SPIRITS_AND_MAN_PURSE_2"), "emoji/1f45c.png"],
  [FL_I18N.L("ACCOUNT_MARKET_WALLET"), "wallet", "emoji/1f45b.png"],
  [FL_I18N.L("SPIRITS_AND_PURSE"), "purse", "emoji/1f45c.png"],
  [FL_I18N.L("SPIRITS_AND_BRIEFCASE"), "briefcase", "emoji/1f4bc.png"],
  [FL_I18N.L("SPIRITS_AND_BACKPACK"), "backpack", "found/backpack.png"],
  [L("SPIRITS_AND_GOLD_WATCH"), L("SPIRITS_AND_GOLD_WATCH_2"), "found/watch-gold.png"],
  [L("SPIRITS_AND_CELL_PHONE"), L("HEALTH_AND_CELL_PHONE"), "emoji/1f4f1.png"],
];
/** Found drugs: [name, phrase, image, kind]. Kind decides what happens if you use it. */
const FOUND_DRUGS = [
  [FL_I18N.L("22B_NIGHTLIFE_PILLS"), L("SPIRITS_AND_BAG_OF_PILLS"), "found/pill.png", "pills"],
  [FL_I18N.L("22B_NIGHTLIFE_WEED"), L("SPIRITS_AND_BAG_OF_WEED"), "found/weed.png", "weed"],
  [FL_I18N.L("SPIRITS_AND_SYRINGE"), L("SPIRITS_AND_USED_SYRINGE"), "found/syringe.png", "heroin"],
  [FL_I18N.L("ACCOUNT_MARKET_MUSHROOMS"), L("SPIRITS_AND_BAG_OF_MUSHROOMS"), "found/mushroom.png", "shrooms"],
  [L("SPIRITS_AND_WHITE_POWDER"), L("SPIRITS_AND_BAG_OF_WHITE_POWDER"), "found/pill.png", "cocaine"],
];
/** Found items (old-west era): [name, phrase, image, kind, gun key, value]. Value 0 is worthless. */
const FOUND_OLD = [
  [FL_I18N.L("SPIRITS_AND_RIFLE"), "lever-action rifle", "hunt/lever.png", "gun", "lever", 250],
  [FL_I18N.L("SPIRITS_AND_SHOTGUN"), "double-barrel shotgun", "hunt/shotgun.png", "gun", "shotgun", 200],
  [FL_I18N.L("SPIRITS_AND_REVOLVER"), L("SPIRITS_AND_LOADED_REVOLVER"), "freelife/apple/1f52b.png", "cash", null, 300],
  [L("SPIRITS_AND_BOWIE_KNIFE"), L("SPIRITS_AND_BOWIE_KNIFE_2"), "freelife/apple/1f52a.png", "cash", null, 60],
  [L("SPIRITS_AND_POCKET_WATCH"), L("SPIRITS_AND_GOLD_POCKET_WATCH"), "found/watch-gold.png", "cash", null, 900],
  [L("SPIRITS_AND_COIN_PURSE"), L("SPIRITS_AND_LEATHER_COIN_PURSE"), "freelife/apple/1f45b.png", "cash", null, 400],
  [FL_I18N.L("SPIRITS_AND_CARPETBAG"), "carpetbag", "freelife/apple/1f45c.png", "cash", null, 300],
  [L("SPIRITS_AND_GOLD_NUGGET"), L("SPIRITS_AND_GOLD_NUGGET_2"), "freelife/apple/1faa8.png", "cash", null, 1500],
  [FL_I18N.L("SPIRITS_AND_GREENBACKS"), L("SPIRITS_AND_ROLL_OF_GREENBACKS"), "freelife/apple/1f4b5.png", "cash", null, 700],
  [L("SPIRITS_AND_MONEY_SACK"), L("SPIRITS_AND_SACK_OF_SILVER_DOLLARS"), "freelife/apple/1f4b0.png", "cash", null, 2000],
  [FL_I18N.L("SPIRITS_AND_BROOCH"), L("SPIRITS_AND_JEWELED_BROOCH"), "freelife/apple/1f48e.png", "cash", null, 1200],
  [L("SPIRITS_AND_TOP_HAT"), L("SPIRITS_AND_SILK_TOP_HAT"), "freelife/apple/1f3a9.png", "cash", null, 80],
  [FL_I18N.L("SPIRITS_AND_SPECTACLES"), L("SPIRITS_AND_PAIR_OF_GOLD_SPECTACLES"), "freelife/apple/1f453.png", "cash", null, 150],
  [FL_I18N.L("SPIRITS_AND_FIDDLE"), L("SPIRITS_AND_FIDDLE_IN_A_CASE"), "freelife/apple/1f3bb.png", "cash", null, 250],
  [L("LIFE_AND_FAMILY_BIBLE"), L("SPIRITS_AND_FAMILY_BIBLE"), "freelife/apple/1f4d6.png", "cash", null, 40],
  [L("LIFE_AND_LAND_DEED"), L("SPIRITS_AND_LAND_DEED"), "freelife/apple/1f4dc.png", "cash", null, 0],
  [L("LIFE_AND_LOVE_LETTER"), L("SPIRITS_AND_SEALED_LOVE_LETTER"), "freelife/apple/1f48c.png", "letter", null, 0],
  [L("LIFE_AND_RAG_DOLL"), L("SPIRITS_AND_LOST_RAG_DOLL"), "freelife/apple/1f9f8.png", "cash", null, 0],
  [L("SPIRITS_AND_LOADED_DICE"), L("SPIRITS_AND_PAIR_OF_LOADED_DICE"), "freelife/apple/1f3b2.png", "cash", null, 20],
  [L("SPIRITS_AND_CRYSTAL_BALL"), L("SPIRITS_AND_FORTUNE_TELLER_S_CRYSTAL_BALL"), "freelife/apple/1f52e.png", "cash", null, 350],
];
/** Found vices (old-west era): [name, phrase, image, kind]. */
const FOUND_OLD_VICE = [
  [L("SPIRITS_AND_WHISKEY_JUG"), L("SPIRITS_AND_JUG_OF_WHISKEY"), "freelife/apple/1f943.png", "whiskey"],
  [FL_I18N.L("22B_NIGHTLIFE_LAUDANUM"), L("SPIRITS_AND_BOTTLE_OF_LAUDANUM"), "freelife/apple/1f9ea.png", "laudanum"],
  [L("SPIRITS_AND_OPIUM_TIN"), L("SPIRITS_AND_TIN_OF_OPIUM"), "freelife/apple/1fa94.png", "opium"],
  [L("SPIRITS_AND_TOBACCO_PLUG"), L("SPIRITS_AND_PLUG_OF_CHEWING_TOBACCO"), "freelife/apple/1f6ac.png", "tobacco"],
];
/** Old-west find: a vice to drink, smoke or pour out, or a valuable item to turn in, keep or sell. */
function foundItemOld() {
  // About 30% of old-era finds are vices, from age 13.
  const isVice = state.age >= 13 && chance(0.3);
  const lawman = chance(0.5) ? "sheriff" : "constable";
  const place = any([
    L("SPIRITS_AND_ON_THE_WAY_HOME_FROM"),
    L("SPIRITS_AND_WALKING_ALONG_THE_WAGON_ROAD"),
    L("SPIRITS_AND_DOWN_BY_THE_CREEK"),
    L("SPIRITS_AND_BEHIND_THE_LIVERY_STABLE"),
    L("SPIRITS_AND_ALONG_THE_RAILROAD_TRACKS"),
    L("SPIRITS_AND_IN_THE_TALL_GRASS_BY"),
    L("SPIRITS_AND_UNDER_THE_BOARDWALK_ON_MAIN"),
    L("SPIRITS_AND_NEAR_THE_OLD_MILL"),
  ]);
  if (isVice) {
    const [viceName, viceDesc, viceImg, viceKind] = any(FOUND_OLD_VICE);
    const det = /^[aeiou]/.test(viceDesc) ? "an" : "a";
    return jCard({
      tag: FL_I18N.L("SPIRITS_AND_CITIZEN"),
      iconSrc: viceImg,
      title: viceName,
      surprise: true,
      lead: `${FL_I18N.L("SPIRITS_AND_YOU_FIND", { PLACE: place, DET: det, VICE_DESC: viceDesc })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("SPIRITS_AND_TAKE_IT_TO_THE", { LAWMAN: lawman }),
          () => {
            fx(
              {
                Happiness: +rint(1, 3),
              },
              "",
            );
            state.respect = clamp((state.respect ?? 40) + 2);
            say(L("SPIRITS_AND_I_TOOK_I_FOUND_TO", { DET: det, VICE_DESC: viceDesc, LAWMAN: lawman }));
            notice(
              L("SPIRITS_AND_UPSTANDING_CITIZEN"),
              L("SPIRITS_AND_YOU_HANDED_THE_OVER_TO", { VICE_DESC: viceDesc, LAWMAN: lawman }),
            );
          },
        ],
        [
          viceKind === "tobacco" ? L("LIFE_AND_TAKE_A_CHAW") : L("SPIRITS_AND_TAKE_A_SWIG"),
          () => {
            if ((viceKind === "laudanum" || viceKind === "opium") && chance(0.08)) {
              say(L("SPIRITS_AND_I_TOOK_I_FOUND", { DET: det, VICE_DESC: viceDesc }));
              return setTimeout(
                () => die(viceKind === "opium" ? L("SPIRITS_AND_AN_OPIUM_OVERDOSE") : L("SPIRITS_AND_AN_OVERDOSE_OF_LAUDANUM")),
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
              say(L("SPIRITS_AND_I_GOT_CAUGHT_WITH_I", { DET: det, VICE_DESC: viceDesc }));
              return notice(
                L("SPIRITS_AND_CAUGHT_RED_HANDED"),
                L("SPIRITS_AND_YOUR_CAUGHT_YOU_WITH_THE", { VALUE: chance(0.5) ? "father" : "mother", VICE_DESC: viceDesc }),
              );
            }
            const lines = {
              whiskey: [L("SPIRITS_AND_YOU_DRANK_UNTIL_THE_STARS"), L("SPIRITS_AND_YOU_SANG_LOUD_ENOUGH_TO")],
              laudanum: [
                L("SPIRITS_AND_A_WARM_HEAVY_DREAM_SETTLED"),
                L("SPIRITS_AND_YOU_FLOATED_THROUGH_THE_AFTERNOON"),
              ],
              opium: [
                L("SPIRITS_AND_STRANGE_SLOW_DREAMS_CARRIED_YOU"),
                L("SPIRITS_AND_YOU_LOST_A_WHOLE_DAY"),
              ],
              tobacco: [
                L("SPIRITS_AND_YOU_TURNED_GREEN_AS_A"),
                L("SPIRITS_AND_YOUR_HEAD_SPUN_BUT_YOU"),
              ],
            }[viceKind];
            fx(
              {
                Happiness: +rint(2, 8),
                Health: -rint(2, viceKind === "tobacco" ? 4 : 8),
              },
              "",
            );
            say(FL_I18N.L("SPIRITS_AND_I_I_FOUND", { VALUE: viceKind === "tobacco" ? "chewed" : "drank", DET: det, VICE_DESC: viceDesc }));
            notice(any([L("SPIRITS_AND_FEELING_QUEER"), FL_I18N.L("SPIRITS_AND_WOOZY"), L("SPIRITS_AND_HEAD_SPINNING")]), any(lines));
          },
        ],
        [
          viceKind === "tobacco" ? L("SPIRITS_AND_TOSS_IT_IN_THE_CREEK") : L("SPIRITS_AND_POUR_IT_OUT"),
          () => say(L("SPIRITS_AND_I_FOUND_AND_GOT_RID", { DET: det, VICE_DESC: viceDesc })),
        ],
      ],
    });
  }
  const [itemName, desc, img, kind, gunKey, value] = any(FOUND_OLD);
  const article = /^[aeiou]/.test(desc) ? "an" : "a";
  jCard({
    tag: FL_I18N.L("SPIRITS_AND_CITIZEN"),
    iconSrc: img,
    title: itemName,
    surprise: true,
    lead: `${FL_I18N.L("SPIRITS_AND_YOU_FIND_2", { PLACE: place, ARTICLE: article, DESC: desc })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("SPIRITS_AND_TAKE_IT_TO_THE", { LAWMAN: lawman }),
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
            L("SPIRITS_AND_I_TURNED_IN_I_FOUND", { ARTICLE: article, DESC: desc, LAWMAN: lawman, VALUE: reward ? FL_I18N.L("SPIRITS_AND_THE_OWNER_GAVE_ME_A", { USD: usd(reward) }) : "" }),
          );
          notice(
            L("SPIRITS_AND_HONEST_AS_THE_DAY_IS"),
            L("SPIRITS_AND_YOU_TURNED_THE_IN_TO", { DESC: desc, LAWMAN: lawman, VALUE: reward ? `<br><br>${FL_I18N.L("SPIRITS_AND_THE_OWNER_CAME_BY_AND", { USD: usd(reward) })}` : FL_I18N.L("SPIRITS_AND_HE_THANKED_YOU_KINDLY") }),
          );
        },
      ],
      [
        {
          gun: L("FAMILY_EVENTS_KEEP_IT"),
          letter: L("SPIRITS_AND_READ_IT"),
          cash: L("FAMILY_EVENTS_KEEP_IT"),
        }[kind],
        () => {
          if (kind === "letter") {
            fx(
              {
                Happiness: +rint(2, 5),
              },
              "",
            );
            say(L("SPIRITS_AND_I_FOUND_A_SEALED_LOVE"));
            return notice(
              FL_I18N.L("SPIRITS_AND_SCANDALOUS"),
              any([
                L("SPIRITS_AND_IT_WAS_FROM_THE_PARSON"),
                L("SPIRITS_AND_IT_WAS_A_HEARTFELT_PROPOSAL"),
                L("SPIRITS_AND_IT_WAS_FULL_OF_POETRY"),
              ]),
            );
          }
          if (kind === "gun") {
            if (state.age < 12) {
              say(L("SPIRITS_AND_I_FOUND_BUT_FATHER_TOOK", { ARTICLE: article, DESC: desc }));
              return notice(
                L("SPIRITS_AND_NOT_FOR_CHILDREN"),
                L("SPIRITS_AND_FATHER_TOOK_THE_AWAY_AND", { DESC: desc }),
              );
            }
            if (!hasGun(gunKey)) {
              (state.guns ||= []).push(gunKey);
              const ammoType = gunOf(gunKey).cls;
              (state.ammo ||= {})[ammoType] = ammoOf(ammoType) + rint(3, 10);
              play("gunCock");
              say(L("SPIRITS_AND_I_FOUND_AND_KEPT_IT", { ARTICLE: article, DESC: desc }));
              return notice(
                L("SPIRITS_AND_FINDERS_KEEPERS"),
                L("SPIRITS_AND_THE_IS_YOURS_NOW_ALONG", { DESC: desc }),
              );
            }
            const price = ep(value);
            state.money += price;
            renderStats();
            say(L("SPIRITS_AND_I_FOUND_AND_SOLD_IT", { ARTICLE: article, DESC: desc, USD: usd(price) }));
            return notice(
              L("SPIRITS_AND_SOLD_TO_THE_GUNSMITH"),
              L("SPIRITS_AND_YOU_ALREADY_HAVE_ONE_SO", { DESC: desc, USD: usd(price) }),
            );
          }
          const reward = value ? ep(rint(Math.round(value * 0.4), value)) : 0;
          if (reward) {
            state.money += reward;
            renderStats();
          }
          say(L("SPIRITS_AND_I_KEPT_I_FOUND", { ARTICLE: article, DESC: desc, VALUE: reward ? FL_I18N.L("SPIRITS_AND_IT_FETCHED", { USD: usd(reward) }) : "" }));
          notice(
            L("SPIRITS_AND_FINDERS_KEEPERS"),
            reward
              ? L("SPIRITS_AND_YOU_SOLD_THE_FOR", { DESC: desc, USD: usd(reward) })
              : itemName === "Land Deed"
                ? L("SPIRITS_AND_THE_DEED_WAS_FOR_A")
                : L("SPIRITS_AND_THE_WASN_T_WORTH_A", { DESC: desc }),
          );
        },
      ],
      [L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => say(L("SPIRITS_AND_I_FOUND_AND_LEFT_IT", { ARTICLE: article, DESC: desc }))],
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
  const spot = any([L("SPIRITS_AND_ON_YOUR_WALK"), L("SPIRITS_AND_WHILE_ON_YOUR_WALK"), L("SPIRITS_AND_WALKING_THROUGH_THE_PARK"), L("SPIRITS_AND_ON_YOUR_WAY_HOME")]);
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
      L("SPIRITS_AND_I_TURNED_IN_I_FOUND_2", { ARTICLE: article, DESC: desc, VALUE: reward ? FL_I18N.L("SPIRITS_AND_THEY_GAVE_ME_A_REWARD", { USD: usd(reward) }) : "" }),
    );
    notice(
      isDrug ? L("SPIRITS_AND_MODEL_CITIZEN") : L("SPIRITS_AND_GOOD_SAMARITAN"),
      L("SPIRITS_AND_YOU_TURNED_THE_IN_TO_2", { DESC: desc, VALUE: reward ? `<br><br>${FL_I18N.L("SPIRITS_AND_THEY_THANKED_YOU_WITH_A", { USD: usd(reward) })}` : FL_I18N.L("SPIRITS_AND_THEY_THANKED_YOU_FOR_YOUR") }),
    );
  };
  jCard({
    tag: FL_I18N.L("SPIRITS_AND_CITIZEN"),
    iconSrc: "found/eyes.png",
    title: itemName,
    surprise: true,
    lead: `${FL_I18N.L("SPIRITS_AND_YOU_FIND_3", { SPOT: spot, ARTICLE: article, DESC: desc })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: isDrug
      ? [
          [L("MILEV_GREENBERETS_TURN_IT_IN"), turnIn],
          [
            L("SPIRITS_AND_CONSUME_IT"),
            () => {
              const roll = Math.random();
              // 12% overdose, then 20% caught by the police, otherwise a high.
              if (roll < 0.12) {
                say(L("SPIRITS_AND_I_CONSUMED_I_FOUND_ON", { ARTICLE: article, DESC: desc }));
                return setTimeout(
                  () =>
                    die(
                      {
                        pills: L("SPIRITS_AND_A_PILL_OVERDOSE"),
                        weed: L("LIFE_AND_A_DRUG_OVERDOSE"),
                        heroin: L("SPIRITS_AND_A_HEROIN_OVERDOSE"),
                        shrooms: L("SPIRITS_AND_A_BAD_MUSHROOM_TRIP"),
                        cocaine: L("SPIRITS_AND_A_COCAINE_OVERDOSE"),
                      }[kind],
                    ),
                  300,
                );
              } else if (roll < 0.32 && state.age >= 13) {
                say(L("SPIRITS_AND_I_WAS_CAUGHT_CONSUMING_I", { ARTICLE: article, DESC: desc }));
                return setTimeout(() => arrest(L("SPIRITS_AND_DRUG_POSSESSION")), 300);
              } else {
                fx(
                  {
                    Happiness: +rint(3, 10),
                    Health: -rint(2, 8),
                  },
                  "",
                );
                say(L("SPIRITS_AND_I_CONSUMED_I_FOUND_ON", { ARTICLE: article, DESC: desc }));
                notice(
                  any([FL_I18N.L("SPIRITS_AND_TRIPPY"), L("LIFE_AND_WHAT_A_RUSH"), L("SPIRITS_AND_SEEING_COLORS")]),
                  L("SPIRITS_AND_YOU_CONSUMED_THE", { DESC: desc, ANY: any([L("SPIRITS_AND_THE_WALLS_STARTED_BREATHING"), L("SPIRITS_AND_YOU_FELT_AMAZING_FOR_A"), L("SPIRITS_AND_EVERYTHING_WAS_HILARIOUS_FOR_A")]) }),
                );
                return;
              }
            },
          ],
          [L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => say(L("SPIRITS_AND_I_FOUND_AND_LEFT_IT", { ARTICLE: article, DESC: desc }))],
        ]
      : [
          [L("MILEV_GREENBERETS_TURN_IT_IN"), turnIn],
          [
            L("SPIRITS_AND_KEEP_IT_IT_S_MINE"),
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
                L("SPIRITS_AND_I_KEPT_I_FOUND", { ARTICLE: article, DESC: desc, VALUE: reward ? ` It ${/Watch|Phone/.test(itemName) ? L("SPIRITS_AND_WAS_WORTH") : "contained"} ${usd(reward)}.` : "" }),
              );
              notice(
                L("SPIRITS_AND_I_SAW_IT_I_WANTED"),
                reward
                  ? FL_I18N.L("SPIRITS_AND_THE", { DESC: desc, L: /Watch|Phone/.test(itemName) ? L("SPIRITS_AND_WAS_WORTH") : "contained", USD: usd(reward) })
                  : L("SPIRITS_AND_THE_WAS_EMPTY", { DESC: desc }),
              );
            },
          ],
          [L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => say(L("SPIRITS_AND_I_FOUND_AND_LEFT_IT", { ARTICLE: article, DESC: desc }))],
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
  L("ROYALTY_AND_POP_STAR"),
  "supermodel",
  L("ROYALTY_AND_REALITY_STAR"),
  "comedian",
  L("SPIRITS_AND_TALK_SHOW_HOST"),
  L("ROYALTY_AND_ROCK_STAR"),
  "YouTuber",
];
const FEUD_INSULTS = [
  L("SPIRITS_AND_AN_UNTALENTED_PUMPKINHEAD"),
  L("SPIRITS_AND_A_WASHED_UP_NOBODY"),
  L("SPIRITS_AND_A_WALKING_PARTICIPATION_TROPHY"),
  L("SPIRITS_AND_A_HUMAN_SLEEPING_PILL"),
  L("SPIRITS_AND_A_GLORIFIED_POTATO"),
  L("SPIRITS_AND_THE_HUMAN_VERSION_OF_A"),
  L("SPIRITS_AND_A_TOTAL_CLOWN"),
  L("SPIRITS_AND_A_ONE_HIT_WONDER"),
];
const FEUD_PLACES = [
  L("SPIRITS_AND_IN_A_RADIO_INTERVIEW"),
  L("SPIRITS_AND_ON_A_LATE_NIGHT_TALK"),
  L("SPIRITS_AND_IN_A_VIRAL_TWEET"),
  L("SPIRITS_AND_DURING_A_RED_CARPET_INTERVIEW"),
  L("SPIRITS_AND_ON_A_PODCAST"),
];
const FEUD_BACK = [
  L("SPIRITS_AND_AN_OVERPAID_COCKALORUM"),
  L("ROYALTY_AND_A_TALENTLESS_HACK"),
  L("SPIRITS_AND_A_THIRSTY_CLOUT_CHASER"),
  L("SPIRITS_AND_A_HAS_BEEN"),
  L("SPIRITS_AND_A_WALKING_AIRHORN"),
  L("SPIRITS_AND_A_BARGAIN_BIN_CELEBRITY"),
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
    tag: FL_I18N.L("SETUP_AND_FAME"),
    iconSrc: "emoji/1f92c.png",
    title: L("SPIRITS_AND_CELEBRITY_FEUD"),
    surprise: true,
    lead: `${FL_I18N.L("SPIRITS_AND_THE_FAMOUS_MENTIONED_YOU_WERE", { JOB: job, FULL: celeb.full, ANY: any(FEUD_INSULTS), ANY_2: any(FEUD_PLACES) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("SPIRITS_AND_RETURN_THE_INSULT"),
        () => {
          const insult = any(FEUD_BACK);
          const venue = any([
            L("SPIRITS_AND_IN_AN_AWARD_ACCEPTANCE_SPEECH"),
            L("SPIRITS_AND_ON_LIVE_TV"),
            L("SPIRITS_AND_IN_A_DISS_TRACK"),
            L("SPIRITS_AND_ON_SOCIAL_MEDIA"),
          ]);
          if (chance(0.5)) {
            shiftFame(-rint(6, 15));
          } else {
            shiftFame(+rint(4, 10));
          }
          say(
            L("SPIRITS_AND_THE_FAMOUS_CALLED_ME_NAMES", { JOB: job, FULL: celeb.full, PRONOUN: pronoun, INSULT: insult, VENUE: venue }),
          );
          notice(L("SPIRITS_AND_OH_YEAH"), L("SPIRITS_AND_YOU_CALLED", { PRONOUN: pronoun, INSULT: insult, VENUE: venue }));
        },
      ],
      [
        FL_I18N.L("ROYALTY_AND_IGNORE_2", { PRONOUN: pronoun }),
        () => {
          const roll = Math.random();
          if (roll < 0.15) {
            shiftFame(-rint(1, 4));
          } else if (roll < 0.3) {
            shiftFame(+rint(1, 4));
          }
          say(L("SPIRITS_AND_I_IGNORED_THE_FAMOUS_WHO", { JOB: job, FULL: celeb.full }));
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
    if (hasIll(FL_I18N.L("HEALTH_AND_ANXIETY"))) {
      if (happiness < 60 || ills().find((ill) => ill.name === "Anxiety").inherited) {
        return;
      }
      state.ills = ills().filter((ill) => ill.name !== "Anxiety");
      say(L("SPIRITS_AND_I_GOT_MY_HAPPINESS_BACK"));
      return queuePopup(() => curedCard(L("SPIRITS_AND_YOU_ARE_NO_LONGER_SUFFERING")));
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
const PRAY_WISHES = [FL_I18N.L("HOUSING_CARS_WEALTH"), FL_I18N.L("JOBS_GENERAL"), FL_I18N.L("LIFE_EVENTS_HAPPINESS"), FL_I18N.L("KID_EVENTS_HEALTH"), FL_I18N.L("RELATIONSHIPS_AND_LOVE"), FL_I18N.L("RELATIONSHIPS_AND_FERTILITY")];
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
    heirTxt.textContent = FL_I18N.L("GAME_HTML_PRAY");
  } else {
    state.prayOffer;
    state.prayOffer = null;
    heirBtn.classList.remove("praying");
    heirIco.src = "heirloom/ui-multiPurposeHeirloomIcon.png";
    heirTxt.textContent = L("SPIRITS_AND_NEW_HEIRLOOM");
    heirBtn.classList.toggle("hide", !heirReady());
  }
}
/** Prayer card: pick a wish and pray, or curse the devs instead. */
function prayCard() {
  if (state.dead || overlayOpen()) {
    return;
  }
  jCard({
    tag: FL_I18N.L("JOBS_AND_YOU"),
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
    title: FL_I18N.L("GAME_HTML_PRAY"),
    close: true,
    lead: `${FL_I18N.L("SPIRITS_AND_PRAY_TO_THE_NABLOOLIFE_DEVS")}<label class="hr-lab" style="text-align:left;margin-top:16px">${FL_I18N.L("SPIRITS_AND_PICK_YOUR_WISH")}</label><div class="hr-sel"><select id="praySel">${PRAY_WISHES.map((wish) => `<option>${wish}</option>`).join("")}</select></div>`,
    choices: [
      [
        `<img src="heirloom/ui-video.png" alt="" style="height:20px;vertical-align:-4px;margin-right:8px">${FL_I18N.L("SPIRITS_AND_PRAY_TO_THE_BITLIFE_DEVS")}`,
        () => answerPrayer(document.getElementById("praySel")?.value || FL_I18N.L("JOBS_GENERAL")),
        "dark",
      ],
      [
        L("SPIRITS_AND_CURSE_THEM_INSTEAD"),
        () => iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("SPIRITS_AND_ARE_YOU_SURE_YOU_WANT_2"), curseDevs),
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
    say(L("SPIRITS_AND_I_PRAYED_TO_THE_NABLOOLIFE"));
    return notice(L("SPIRITS_AND_UNANSWERED_PRAYERS"), L("SPIRITS_AND_THE_NABLOOLIFE_DEVS_ALREADY_ANSWERED"));
  }
  state.prayedAt = state.age;
  say(L("SPIRITS_AND_I_PRAYED_TO_THE_NABLOOLIFE_2", { VALUE: wish === "General" ? L("SPIRITS_AND_A_BETTER_LIFE") : wish.toLowerCase() }));
  // 30% of prayers go unanswered.
  if (!chance(0.7)) {
    return notice(L("SPIRITS_AND_UNANSWERED_PRAYERS"), L("SPIRITS_AND_THE_NABLOOLIFE_DEVS_DIDN_T"));
  }
  const stats = state.stats;
  const boost = () => rint(10, 25);
  const effects = {
    Wealth: () => {
      const money = rint(5, 50) * (state.age >= 18 ? 1000 : 100);
      state.money += money;
      return L("SPIRITS_AND_THE_NABLOOLIFE_DEVS_BLESSED_YOU", { USD: usd(money) });
    },
    General: () => {
      for (const stat in stats) {
        stats[stat] = clamp(stats[stat] + rint(3, 8));
      }
      return L("SPIRITS_AND_YOU_FEEL_BETTER_ABOUT_EVERYTHING");
    },
    Happiness: () => {
      stats.Happiness = clamp(stats.Happiness + boost());
      return L("SPIRITS_AND_YOU_FEEL_A_WAVE_OF");
    },
    Health: () => {
      stats.Health = clamp(stats.Health + boost());
      return L("SPIRITS_AND_YOU_FEEL_HEALTHIER_THAN_YOU");
    },
    Love: () => {
      const lover = state.lovers.find((candidate) => candidate.main) || state.lovers[0];
      if (lover) {
        lover.rel = clamp(lover.rel + boost());
        return L("SPIRITS_AND_YOU_AND_FEEL_CLOSER_THAN", { FIRST: lover.first });
      } else {
        stats.Happiness = clamp(stats.Happiness + rint(3, 8));
        return L("SPIRITS_AND_YOU_FEEL_LIKE_LOVE_IS");
      }
    },
    Fertility: () => {
      state.attrs = state.attrs || {};
      state.attrs.Fertility = clamp((state.attrs.Fertility ?? 50) + boost());
      return L("SPIRITS_AND_YOU_FEEL_MORE_FERTILE_THAN");
    },
  }[wish]();
  renderStats();
  notice(L("SPIRITS_AND_ANSWERED_PRAYERS"), effects);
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
      L("SPIRITS_AND_I_CURSED_THE_NABLOOLIFE_DEVS"),
      L("SPIRITS_AND_I_CURSED_THE_NABLOOLIFE_DEVS_2"),
      L("SPIRITS_AND_WHILE_AT_A_HOCKEY_GAME"),
    ]),
  );
  devStrike();
  const roll = Math.random();
  let note = "";
  // 35% chance they take cash; otherwise 25% chance they wreck your stats.
  if (roll < 0.35 && state.money > 0) {
    const taken = Math.round(state.money * (0.3 + Math.random() * 0.7));
    state.money -= taken;
    say(L("SPIRITS_AND_THE_NABLOOLIFE_DEVS_TOOK_FROM", { USD: usd(taken) }));
    note = `<br><br>${FL_I18N.L("SPIRITS_AND_THE_DEVS_TOOK_FROM_YOUR", { USD: usd(taken) })}`;
  } else if (roll < 0.6) {
    for (const stat in state.stats) {
      state.stats[stat] = rint(0, 12);
    }
    say(L("SPIRITS_AND_THE_NABLOOLIFE_DEVS_WRECKED_MY"));
    note = `<br><br>${FL_I18N.L("SPIRITS_AND_THE_DEVS_STRUCK_BACK_AND")}`;
  }
  renderStats();
  setTimeout(() => notice(L("SPIRITS_AND_HOW_THE_TURNS_HAVE_TABLED"), L("SPIRITS_AND_YOU_CURSED_THE_NABLOOLIFE_DEVS", { NOTE: note })), 1900);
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
  L("SPIRITS_AND_WHILE_HEADING_TO_BED_AFTER"),
  L("SPIRITS_AND_YOU_HEAR_SLOW_FOOTSTEPS_PACING"),
  L("SPIRITS_AND_EVERY_DOOR_IN_THE_HOUSE"),
  L("SPIRITS_AND_THE_ROCKING_CHAIR_IN_THE"),
  L("SPIRITS_AND_YOU_WAKE_UP_AT_3"),
  L("SPIRITS_AND_YOUR_BATHROOM_MIRROR_FOGS_UP"),
];
/** Random apparitions (texts) for a ghost encounter. */
const APPARITIONS = [
  L("SPIRITS_AND_A_RAVEN_HAIRED_FEMALE_SPECTER"),
  L("SPIRITS_AND_A_HEADLESS_FIGURE_IN_A"),
  L("SPIRITS_AND_A_PALE_LITTLE_GIRL_CLUTCHING"),
  L("SPIRITS_AND_A_TRANSLUCENT_OLD_MAN_IN"),
  L("SPIRITS_AND_A_SHADOWY_MONK_WITH_GLOWING"),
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
      tag: FL_I18N.L("SPIRITS_AND_PARANORMAL"),
      iconSrc: "found/cold-face.png",
      title: FL_I18N.L("SPIRITS_AND_PHENOMENA"),
      surprise: true,
      lead: `${any(PHENOMENA)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("SPIRITS_AND_HIDE"),
          () => {
            fx(
              {
                Happiness: -rint(1, 3),
              },
              "",
            );
            say(L("SPIRITS_AND_I_HID_UNDER_THE_COVERS"));
          },
        ],
        [FL_I18N.L("MILEV_GENERAL_INVESTIGATE"), () => setTimeout(() => encounter(house), 120)],
        [
          L("LIFE_AND_THINK_NOTHING_OF_IT"),
          () => {
            if (chance(0.4)) {
              return setTimeout(() => encounter(house), 120);
            }
            say(L("SPIRITS_AND_SOMETHING_CREEPY_HAPPENED_IN_MY"));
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
    tag: FL_I18N.L("SPIRITS_AND_PARANORMAL"),
    iconSrc: "ghost/ghost.png",
    title: FL_I18N.L("SPIRITS_AND_ENCOUNTER"),
    surprise: true,
    lead: `${any(APPARITIONS)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    bars: [[L("SPIRITS_AND_YOUR_TERROR"), terror, "#b3261e"]],
    choices: [
      [
        L("SPIRITS_AND_ASK_IT_TO_LEAVE_ME"),
        () =>
          outcome(
            L("SPIRITS_AND_TO_THE_BOOHAMAS_WITH_YOU"),
            `${FL_I18N.L("SPIRITS_AND_YOU_BEGGED_IT_TO_LEAVE")}<br><br>${FL_I18N.L("SPIRITS_AND_IT_VANISHED_AS_QUICKLY_AS")}`,
            L("SPIRITS_AND_I_ENCOUNTERED_A_GHOST_AND"),
            {
              Happiness: -rint(1, 4),
            },
          ),
      ],
      [
        L("SPIRITS_AND_INSULT_IT"),
        () =>
          chance(0.5)
            ? outcome(
                FL_I18N.L("SPIRITS_AND_POLTERGEIST"),
                L("SPIRITS_AND_YOU_INSULTED_THE_GHOST_IT"),
                L("SPIRITS_AND_I_INSULTED_A_GHOST_AND"),
                {
                  Health: -rint(3, 10),
                  Happiness: -rint(2, 5),
                },
              )
            : outcome(
                FL_I18N.L("RELATIONSHIPS_AND_GHOSTED"),
                L("SPIRITS_AND_YOU_INSULTED_THE_GHOST_IT_2"),
                L("SPIRITS_AND_I_INSULTED_A_GHOST_UNTIL"),
                {
                  Happiness: +rint(1, 3),
                },
              ),
      ],
      [
        L("CRIME_AND_RUN_FOR_MY_LIFE"),
        () =>
          outcome(
            L("SPIRITS_AND_RUN_FORREST_RUN"),
            L("SPIRITS_AND_YOU_RAN_SCREAMING_OUT_OF"),
            L("SPIRITS_AND_I_RAN_FOR_MY_LIFE"),
            {
              Health: -rint(0, 3),
              Happiness: -rint(2, 6),
            },
          ),
      ],
      [
        L("LIFE_AND_TRY_TO_STAY_CALM"),
        () =>
          chance(0.55)
            ? outcome(
                L("SPIRITS_AND_NERVES_OF_STEEL"),
                L("SPIRITS_AND_YOU_STAYED_PERFECTLY_CALM_THE"),
                L("SPIRITS_AND_I_STAYED_CALM_DURING_A"),
                {
                  Happiness: +rint(0, 2),
                },
              )
            : outcome(
                L("SPIRITS_AND_LOST_IT"),
                L("SPIRITS_AND_YOU_TRIED_TO_STAY_CALM"),
                L("SPIRITS_AND_I_FAINTED_DURING_A_GHOST"),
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
    !hasIll(FL_I18N.L("FAMILY_TREE_SCHIZOPHRENIA")) &&
    !((state.paraCount || 0) < 3) &&
    !(state.stats.Health >= 50) &&
    !!chance(0.35)
  ) {
    ills().push({
      name: FL_I18N.L("FAMILY_TREE_SCHIZOPHRENIA"),
      drain: rint(2, 4),
      known: true,
      cureLeft: rint(20, 40),
    });
    state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 12));
    renderStats();
    say(L("SPIRITS_AND_I_WAS_DIAGNOSED_WITH_SCHIZOPHRENIA"));
    queuePopup(() =>
      illnessCard("found/brain.png", FL_I18N.L("FAMILY_TREE_SCHIZOPHRENIA"), L("SPIRITS_AND_YOU_ARE_SUFFERING_FROM_SCHIZOPHRENIA")),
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
  SND[sound] = new Audio(`sounds/a16_snd${/^Casino/.test(sound) ? sound : FL_I18N.L("JOBS_CASINO") + sound}.wav`);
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
  L("SPIRITS_AND_SECRET_HOTEL_CASINO"),
  L("SPIRITS_AND_AURORA_RESORT_GAMING"),
  L("SPIRITS_AND_GOLDEN_HORSESHOE_CASINO"),
  L("SPIRITS_AND_LUCKY_SEVEN_LOUNGE"),
  L("SPIRITS_AND_THE_GRAND_ROYALE"),
  L("SPIRITS_AND_SILVER_SPUR_CASINO"),
  L("SPIRITS_AND_NEON_PALMS_RESORT"),
  L("SPIRITS_AND_DIAMOND_DUNES_CASINO"),
  L("SPIRITS_AND_THE_VELVET_ROOM"),
  L("SPIRITS_AND_HIGH_ROLLER_HOTEL_CASINO"),
];
/** Dealers as [name, gender]. */
const DEALERS = [
  [FL_I18N.L("SPIRITS_AND_FELICITY"), "f"],
  [FL_I18N.L("SPIRITS_AND_MARCO"), "m"],
  [FL_I18N.L("SPIRITS_AND_DESTINY"), "f"],
  [FL_I18N.L("HOUSING_CARS_VINCE"), "m"],
  [FL_I18N.L("SPIRITS_AND_GLORIA"), "f"],
  [FL_I18N.L("SPIRITS_AND_TONY"), "m"],
  [FL_I18N.L("SPIRITS_AND_CANDICE"), "f"],
  [FL_I18N.L("HOUSING_CARS_ROCCO"), "m"],
  [FL_I18N.L("SPIRITS_AND_BIANCA"), "f"],
  [FL_I18N.L("SPIRITS_AND_SAL"), "m"],
];
/** Casino games list. Only blackjack works; the others say Coming soon. Under 18s are turned away. */
function openCasinoGames() {
  syncProfile();
  sTitle.textContent = L("SPIRITS_AND_CASINO_GAMES");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const row = (key, title, sub) =>
    `<div class="row" data-cg="${key}"><img src="casino/casino-${key}.png"><div class="t"><b>${title}</b><span>${sub}</span></div><img class="seal" src="casino/seal.png" alt=""></div>`;
  const phone = document.querySelector(".phone");
  const premium = phone.classList.contains("flui");
  sList.innerHTML = `<div class="row" data-cg="blackjack"><img src="casino/casino-blackjack.png"><div class="t"><b>${FL_I18N.L("SPIRITS_AND_BLACKJACK")}</b><span>${FL_I18N.L("SPIRITS_AND_PLAY_BLACKJACK")}</span></div>${DOTS}</div>${premium ? "" : `<div class="sec">${FL_I18N.L("SPIRITS_AND_PREMIUM_CASINO_GAMES")}</div>` + row("craps", FL_I18N.L("SPIRITS_AND_CRAPS"), L("SPIRITS_AND_PLAY_AT_A_CRAPS_TABLE")) + row("high-low", "High-Low", L("SPIRITS_AND_PLAY_AT_A_HIGH_LOW")) + row("keno", FL_I18N.L("SPIRITS_AND_KENO"), L("SPIRITS_AND_PLAY_AT_A_KENO_TABLE")) + row("roulette", FL_I18N.L("SPIRITS_AND_ROULETTE"), L("SPIRITS_AND_PLAY_AT_A_ROULETTE_TABLE")) + row("slots", FL_I18N.L("SPIRITS_AND_SLOTS"), L("SPIRITS_AND_PLAY_AT_A_SLOT_MACHINE")) + row("sports-betting", L("SPIRITS_AND_SPORTS_BETTING"), L("SPIRITS_AND_PARTICIPATE_IN_SPORTS_BETTING")) + `<div class="row" data-cg="texas"><img src="casino/casino-texas.png"><div class="t"><b>${FL_I18N.L("CASINO_GAMES_TEXAS_HOLD_EM")}</b><span>${FL_I18N.L("SPIRITS_AND_PLAY_TEXAS_HOLD_EM")}</span></div><img class="free-badge" src="casino/free.png" alt="FREE!"></div>`}`;
  sList.querySelectorAll("[data-cg]").forEach(
    (item) =>
      (item.onclick = () => {
        if (item.dataset.cg !== "blackjack") {
          return comingSoon();
        }
        if (state.age < 18) {
          return notice(L("JOBS_AND_TOO_YOUNG"), L("SPIRITS_AND_YOU_MUST_BE_AT_LEAST"), null, true);
        }
        jCard({
          tag: FL_I18N.L("TIMBER_METALS_LEISURE"),
          iconSrc: "casino/spade-suit.png",
          title: FL_I18N.L("SPIRITS_AND_BLACKJACK"),
          close: true,
          lead: L("SPIRITS_AND_WHICH_LOCAL_CASINO_WILL_YOU"),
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="bjX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("JOBS_CASINO")}</div>
      <h4><img src="casino/spade-suit.png" alt=""><span>${session.casino}</span></h4>
      <div class="lead">${FL_I18N.L("SPIRITS_AND_PLACE_YOUR_BLACKJACK_BETS", { VALUE: state.casinoLife ? `${FL_I18N.L("SPIRITS_AND_YOU_HAVE_LIFETIME_CASINO_OF", { VALUE: state.casinoLife > 0 ? "earnings" : "losses", USD: usd(Math.abs(state.casinoLife)) })}<br><br>` : "" })}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</td></tr><tr><td><b>${FL_I18N.L("SPIRITS_AND_SESSION_EARNINGS")}</b> ${session.earned < 0 ? `-${usd(-session.earned)}` : usd(session.earned)}</td></tr></tbody></table>
      <div class="gm-row" style="margin-top:18px"><span class="hr-lab" style="margin:0">${FL_I18N.L("SCHOOL_EVENTS_BET")}</span><b id="bjAmt">${usd(bet)}</b></div>
      <input type="range" class="gm-range" id="bjRange" min="${step}" max="${Math.floor(cap / step) * step || step}" step="${step}" value="${bet}">
      <button class="jm-apply ev-btn" id="bjDeal">${FL_I18N.L("SPIRITS_AND_DEAL_THEM")}</button><button class="jm-apply ev-btn" id="bjLeave">${FL_I18N.L("SPIRITS_AND_LEAVE_THE_CASINO")}</button></div>`;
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
    return notice(L("HOUSING_CARS_FLAT_BROKE"), L("SPIRITS_AND_YOU_RAN_OUT_OF_MONEY", { CASINO: session.casino }), null, true);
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
    tag: FL_I18N.L("JOBS_CASINO"),
    iconSrc: "casino/neko.png",
    title: L("PERK_NEKO"),
    surprise: true,
    lead: `${FL_I18N.L("SPIRITS_AND_JUST_AS_YOU_RE_LEAVING")}<br><br>${FL_I18N.L("SPIRITS_AND_SHE_TELLS_YOU_THAT_EVER")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("SPIRITS_AND_GET_ONE_OF_MY_OWN"),
        () => {
          state.neko = true;
          say(L("SPIRITS_AND_I_GOT_MY_OWN_GOLDEN"));
          notice(
            L("SPIRITS_AND_LUCKY_CAT"),
            `${FL_I18N.L("SPIRITS_AND_YOU_GOT_YOUR_VERY_OWN")}<br><br>${FL_I18N.L("SPIRITS_AND_YOU_NOW_HAVE_LUCK_AT")}`,
            null,
            true,
          );
        },
      ],
      [L("SPIRITS_AND_LEAVE_THE_CASINO"), () => {}],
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
    ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SPIRITS_AND_BLACKJACK")}</div>
      <h4><i class="bj-face"></i><span>${FL_I18N.L("SPIRITS_AND_DEALER", { DEALER_NAME: dealerName })}</span></h4>
      <div class="lead">${FL_I18N.L("SPIRITS_AND_GET_AS_CLOSE_AS_POSSIBLE")}<br><br>${FL_I18N.L("SPIRITS_AND_YOU_HAVE_RIDING_ON_THIS", { USD: usd(bet) })}</div>
      <div class="bj-table"><div class="bj-hand" id="bjD"></div>
        <div class="bj-score"><span class="dl" id="bjDl">${dealerName}: <b id="bjDs">0</b></span><br><span id="bjPl">${FL_I18N.L("SPIRITS_AND_YOU")} <b id="bjPs">0</b></span></div>
        <div class="bj-hand" id="bjP"></div></div>
      <div id="bjEnd"><button class="jm-apply ev-btn" id="bjHit">${FL_I18N.L("SPIRITS_AND_HIT_ME")}</button><button class="jm-apply ev-btn" id="bjStand">${FL_I18N.L("SPIRITS_AND_I_LL_STAND")}</button></div></div>`;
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
          label.textContent = FL_I18N.L("SPIRITS_AND_BUST");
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
          ? L("SPIRITS_AND_I_WON_ON_A_HAND", { USD: usd(net), CASINO: session.casino })
          : net < 0
            ? L("SPIRITS_AND_I_LOST_ON_A_HAND", { USD: usd(-net), CASINO: session.casino })
            : L("SPIRITS_AND_I_BROKE_EVEN_ON_A", { CASINO: session.casino }),
      );
      endEl.innerHTML = `<div class="bj-result">${outcome === "blackjack" ? FL_I18N.L("SPIRITS_AND_BLACKJACK_2") : outcome === "win" ? L("SPIRITS_AND_YOU_WON") : outcome === "push" ? L("SPIRITS_AND_PUSH") : L("SPIRITS_AND_YOU_LOST")}</div>
        <button class="jm-apply ev-btn bj-pop" id="bjCont">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button>`;
      document.getElementById("bjCont").onclick = () => {
        evWrap.classList.remove("open");
        ev.style.overflow = "";
        const [title, message] =
          net > 0
            ? [
                outcome === "blackjack" ? FL_I18N.L("SPIRITS_AND_BLACKJACK_2") : any([L("SPIRITS_AND_HIGH_ROLLER"), L("SPIRITS_AND_WINNER_WINNER"), L("SPIRITS_AND_LADY_LUCK")]),
                L("SPIRITS_AND_YOU_WON_ON_THE_HAND", { USD: usd(net) }),
              ]
            : net < 0
              ? [
                  any([L("SPIRITS_AND_WHAT_WAS_I_THINKING"), L("SPIRITS_AND_HOUSE_ALWAYS_WINS"), L("SPIRITS_AND_EASY_COME_EASY_GO")]),
                  L("SPIRITS_AND_YOU_LOST_ON_THE_HAND", { USD: usd(-net) }),
                ]
              : [FL_I18N.L("SPIRITS_AND_PUSH_2"), L("SPIRITS_AND_YOU_BROKE_EVEN_ON_THE")];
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
  cd: L("SPIRITS_AND_DEM_REP_CONGO"),
  cz: FL_I18N.L("SPIRITS_AND_CZECHIA"),
  do: L("SPIRITS_AND_DOMINICAN_REP"),
  us: L("SPIRITS_AND_UNITED_STATES_OF_AMERICA"),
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
    gen === 0 ? "Great-grandparent" : gen === 1 ? "Great-great-grandparent" : L("SPIRITS_AND_GREAT_GRANDPARENT", { VALUE: gen + 1 });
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
  add(state, FL_I18N.L("JOBS_AND_YOU"), "Y", 0);
  add(ctx.dad, FL_I18N.L("KID_SOCIAL_FATHER"), "P", 1);
  add(ctx.mom, FL_I18N.L("KID_SOCIAL_MOTHER"), "M", 1);
  setup.gp.forEach((gp, index) =>
    add(
      gp,
      FL_I18N.L("SPIRITS_AND_SIDE", { VALUE: index % 2 ? FL_I18N.L("FAMILY_TREE_GRANDMOTHER") : FL_I18N.L("FAMILY_TREE_GRANDFATHER"), VALUE_2: index < 2 ? "dad's" : "mom's" }),
      index < 2 ? "P" : "M",
      2,
    ),
  );
  setup.p.forEach((group, gen) =>
    group.forEach((who) => add(who, FL_I18N.L("SPIRITS_AND_DAD_S_SIDE_2", { GREAT_NAME: greatName(gen) }), "P", 3 + gen)),
  );
  setup.m.forEach((group, gen) =>
    group.forEach((who) => add(who, FL_I18N.L("SPIRITS_AND_MOM_S_SIDE_2", { GREAT_NAME: greatName(gen) }), "M", 3 + gen)),
  );
  const cave = setup.cave;
  if (cave) {
    [cave.elder, cave.dad, cave.mom, ...cave.kids].forEach((who) =>
      add(who, FL_I18N.L("SPIRITS_AND_ICE_AGE_2", { CLAN: cave.clan }), "C", 99),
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
          short: who.where ? L("SPIRITS_AND_ICE_AGE_CLAN") : ftCountryName(key),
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
  glInfo.innerHTML = `<div class="gl-empty">${FL_I18N.L("SPIRITS_AND_LOADING_THE_WORLD_MAP")}</div>`;
  try {
    await glLoad();
  } catch (err) {
    glInfo.innerHTML = `<div class="gl-empty">${FL_I18N.L("SPIRITS_AND_THE_WORLD_MAP_FILES_GLOBE")}</div>`;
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
    glChipsEl.innerHTML = `<button data-gt="" class="${G.trait ? "" : "on"}">${FL_I18N.L("SPIRITS_AND_ALL_TRAITS")}</button>${traits.map(([cond, count]) => `<button data-gt="${cond.id}" style="--cc:${cond.col}" class="${G.trait === cond.id ? "on" : ""}">${ftIco(cond.id)}${cond.name} <b>${count}</b></button>`).join("")}`;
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
      ["all", FL_I18N.L("SPIRITS_AND_EVERYONE"), "#3e8ee8"],
      ["P", L("SPIRITS_AND_DAD_S_SIDE"), "#2f7fd8"],
      ["M", L("SPIRITS_AND_MOM_S_SIDE"), "#e05a9c"],
      ["C", L("SPIRITS_AND_ICE_AGE"), "#8d6e63"],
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
      ? L("SPIRITS_AND_WHERE_CAME_FROM", { NAME: G.trait ? FT_COND[G.trait].name : L("SPIRITS_AND_THE_FAMILY_S_TRAITS") })
      : G.sel
        ? G.sel.name
        : L("SPIRITS_AND_THE_FAMILY_AROUND_THE_WORLD", { SURNAME: SURNAME });
  glInfo.innerHTML = `<h4>${G.sel ? glPlacePic(G.sel, "gl-hpic") : '<img class="gl-hpic" src="emoji/1f30e.png" alt="">'}${heading}<small class="gl-cnt">${total} ${total === 1 ? "person" : "people"}</small></h4>${G.sel ? `<button class="gl-all" id="glAll">${FL_I18N.L("SPIRITS_AND_WHOLE_FAMILY")}</button>` : ""}${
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
                  : `<div class="gl-empty">${FL_I18N.L("SPIRITS_AND_NOBODY_FROM_HERE")}</div>`
              }</div>`,
          )
          .join("")
      : `<div class="gl-empty">${G.mode === "traits" ? L("SPIRITS_AND_NOBODY_IN_THE_BLOODLINE_HAS", { NAME: G.trait ? FT_COND[G.trait].name : L("SPIRITS_AND_A_HEREDITARY_TRAIT") }) : L("SPIRITS_AND_NOBODY_HERE")}</div>`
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
    type: FL_I18N.L("SPIRITS_AND_SPHERE"),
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
    type: FL_I18N.L("SPIRITS_AND_SPHERE"),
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
      ctx.font = L("SPIRITS_AND_900_PX_NUNITO_SANS_SERIF", { ROUND: Math.round(unit * 0.9) });
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+" + (others.length - 3), labelX, ly + dpr * 0.5);
    }
    ctx.font = L("SPIRITS_AND_900_PX_NUNITO_SANS_SERIF", { ROUND: Math.round(dpr * 10) });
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
    ctx.font = L("SPIRITS_AND_900_PX_NUNITO_SANS_SERIF", { ROUND: Math.round(dpr * 12) });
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SPIRITS_AND_MIND")} &amp; ${FL_I18N.L("SPIRITS_AND_BODY")}</div>
      <h4><img src="${icon}" alt=""><span>${title}</span></h4><div class="lead">${lead}</div>
      ${rows.length ? `<table><tbody>${rows.map(([label, value]) => `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>` : ""}
      ${sels.map(([label, options, selected = 0], index) => `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="mbS${index}">${options.map((choice, idx) => `<option value="${idx}"${idx === selected ? " selected" : ""}>${choice}</option>`).join("")}</select></div>`).join("")}
      <button class="jm-apply ev-btn" id="mbGo">${btn}</button>`;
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
    return notice(L("JOBS_AND_NOT_ENOUGH"), L("SALON_SURGERY_YOU_NEED_FOR_THAT", { USD: usd(cost) }), null, true);
  }
  state.money -= cost;
  renderStats();
  done();
};
/** Mind & Body menu: [key, label, description, min age, max age]. Items outside the age range are greyed out. */
const MB_LIST = [
  ["book", FL_I18N.L("SPIRITS_AND_BOOK"), L("SPIRITS_AND_FIND_A_GOOD_BOOK"), 6],
  ["diet", FL_I18N.L("SPIRITS_AND_DIET"), L("SPIRITS_AND_GO_ON_A_DIET"), 18],
  ["garden", FL_I18N.L("KID_EVENTS_GARDEN"), L("SPIRITS_AND_PLANT_SOMETHING"), 12],
  ["gym", FL_I18N.L("JOBS_GYM"), L("SPIRITS_AND_GO_TO_THE_GYM"), 12],
  ["instrument", FL_I18N.L("SPIRITS_AND_INSTRUMENTS"), L("SPIRITS_AND_PRACTICE_AN_INSTRUMENT"), 6],
  ["library", FL_I18N.L("JOBS_LIBRARY"), L("SPIRITS_AND_VISIT_THE_PUBLIC_LIBRARY"), 12],
  ["martial", L("KID_EVENTS_MARTIAL_ARTS"), L("SPIRITS_AND_PRACTICE_A_MARTIAL_ART"), 8],
  ["meditate", FL_I18N.L("FAMILY_TREE_MEDITATION"), L("SPIRITS_AND_CLEAR_YOUR_MIND"), 12],
  ["memory", L("SPIRITS_AND_MEMORY_TEST"), L("SPIRITS_AND_TEST_YOUR_MEMORY"), 6],
  ["model", L("SPIRITS_AND_MODELING_LESSONS"), L("SPIRITS_AND_TAKE_MODELING_LESSONS"), 13],
  ["space", L("SPIRITS_AND_SPACE_CAMP"), L("SPIRITS_AND_GO_TO_SPACE_CAMP"), 8, 17],
  ["walk", FL_I18N.L("22B_NIGHTLIFE_WALK"), L("SPIRITS_AND_GO_FOR_A_WALK"), 8],
];
/** Opens the Mind & Body list. */
function openMindBodyAct() {
  sTitle.textContent = L("CRIME_AND_MIND_BODY");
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
  [L("HEALTH_AND_ATHLETE_S_FOOT"), "mind/foot.png", L("SPIRITS_AND_ATHLETE_S_FOOT"), 2],
  [FL_I18N.L("HEALTH_AND_RINGWORM"), "mind/microbe.png", "ringworm", 2],
  [L("SPIRITS_AND_STAPH_INFECTION"), "mind/petri.png", L("SPIRITS_AND_A_STAPH_INFECTION"), 0],
  [L("HEALTH_AND_COMMON_COLD"), "mind/mask.png", L("SPIRITS_AND_THE_COMMON_COLD"), 1],
  [L("SPIRITS_AND_E_COLI_INFECTION"), "mind/vomit.png", L("SPIRITS_AND_AN_E_COLI_INFECTION"), 1],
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
  say(L("SPIRITS_AND_I_CAUGHT_AT_THE_GYM", { PHRASE: phrase }));
  return () =>
    illnessCard(img, illName, L("SPIRITS_AND_YOU_ARE_SUFFERING_FROM_YOU", { PHRASE: phrase, GYM_NAME: gymName }));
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
    bad: L("SPIRITS_AND_EATING_NOTHING_BUT_HOT_CHEETOS"),
  },
  Tapeworm: {
    h: [-10, -6],
    lk: [-6, -3],
    bad: L("SPIRITS_AND_THE_TAPEWORM_DIET"),
  },
  Liquid: {
    h: [-5, -2],
    hap: [-2, -1],
    lk: [-2, -1],
    mal: 0.15,
    bad: L("SPIRITS_AND_MALNUTRITION_FROM_THE_LIQUID_DIET"),
  },
  "High Calorie": {
    h: [-5, -2],
    hap: [1, 3],
    lk: [-2, -1],
    bad: L("SPIRITS_AND_COMPLICATIONS_FROM_OBESITY"),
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
    bad: L("SPIRITS_AND_STARVING_ON_THE_VINEGAR_DIET"),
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
    bad: L("SPIRITS_AND_ARSENIC_POISONING_FROM_SLIMMING_WAFERS"),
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
  L("SPIRITS_AND_GRAHAM_DIET"),
  L("SPIRITS_AND_WATER_CURE"),
  L("SPIRITS_AND_VINEGAR_DIET"),
  L("SPIRITS_AND_BANTING_DIET"),
  L("SPIRITS_AND_BATTLE_CREEK_DIET"),
  L("SPIRITS_AND_SALISBURY_DIET"),
  FL_I18N.L("SPIRITS_AND_FLETCHERISM"),
  L("SPIRITS_AND_BEEF_TEA_DIET"),
  L("SPIRITS_AND_ARSENIC_WAFERS"),
  L("SPIRITS_AND_PLAIN_LIVING"),
  L("SPIRITS_AND_SANITARIUM_REST_CURE"),
  FL_I18N.L("SPIRITS_AND_VEGETARIAN"),
  FL_I18N.L("SPIRITS_AND_TAPEWORM"),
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
    return say(L("SPIRITS_AND_I_COULDN_T_AFFORD_THE", { NAME: current.name }));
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
      FL_I18N.L("SPIRITS_AND_MYSTERY"),
      FL_I18N.L("RELATIONSHIPS_AND_ROMANCE"),
      L("SPIRITS_AND_SCIENCE_FICTION"),
      FL_I18N.L("RELATIONSHIPS_AND_FANTASY"),
      FL_I18N.L("SPIRITS_AND_BIOGRAPHY"),
      "Self-Help",
      FL_I18N.L("AVATAR_AND_HISTORY"),
      FL_I18N.L("RELATIONSHIPS_AND_HORROR"),
      FL_I18N.L("MONEY_AND_POETRY"),
      FL_I18N.L("RELATIONSHIPS_AND_THRILLER"),
    ];
    mbCard({
      icon: "mind/book.png",
      title: FL_I18N.L("SPIRITS_AND_BOOK"),
      lead: L("SPIRITS_AND_FIND_A_GOOD_BOOK_TO"),
      sels: [[L("SPIRITS_AND_PICK_A_GENRE"), genres]],
      btn: L("CRIME_AND_READ_A_BOOK"),
      onGo: ([choice]) => {
        play("pageFlip");
        const firstTime = mbFirst("book");
        const bookTitle = ftBook ? ftBook() : L("SPIRITS_AND_A_GOOD_BOOK");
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
          any([L("SPIRITS_AND_PAGE_TURNER"), FL_I18N.L("LIFE_AND_BOOKWORM"), L("SPIRITS_AND_COULDN_T_PUT_IT_DOWN"), L("SPIRITS_AND_STORY_TIME")]),
          `${FL_I18N.L("SPIRITS_AND_YOU_READ_A_BOOK_CALLED", { TO_LOWER_CASE: genres[choice].toLowerCase() })} <i>${bookTitle}</i>.`,
          {
            bars: [[FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT"), enjoy]],
            log: L("SPIRITS_AND_I_READ_A_BOOK_CALLED", { TO_LOWER_CASE: genres[choice].toLowerCase(), BOOK_TITLE: bookTitle }),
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
      .concat(state.diet ? [L("SPIRITS_AND_STOP_DIETING")] : []);
    mbCard({
      icon: "mind/salad.png",
      title: FL_I18N.L("SPIRITS_AND_DIET"),
      lead: L("SPIRITS_AND_START_A_DIET_TODAY"),
      rows: state.diet ? [[L("SPIRITS_AND_CURRENT_DIET"), `${state.diet.name} (${usd(state.diet.cost)}/mo)`]] : [],
      sels: [[L("SPIRITS_AND_PICK_YOUR_DIET"), choices]],
      btn: L("SPIRITS_AND_START_THIS_DIET"),
      onGo: ([choice]) => {
        if (choice >= prices.length) {
          const oldDiet = state.diet.name;
          state.diet = null;
          return mbRes(L("SPIRITS_AND_BACK_TO_NORMAL"), L("SPIRITS_AND_YOU_STOPPED_THE_DIET", { OLD_DIET: oldDiet }), {
            log: L("SPIRITS_AND_I_STOPPED_THE_DIET", { OLD_DIET: oldDiet }),
          });
        }
        const [dietName, cost] = prices[choice];
        mbPay(cost, () => {
          state.diet = {
            name: dietName,
            cost: cost,
            since: state.age,
          };
          mbRes(any([L("TIMBER_METALS_NEW_ME"), L("SPIRITS_AND_EATING_RIGHT"), L("SPIRITS_AND_FRESH_START")]), L("SPIRITS_AND_YOU_STARTED_THE_DIET", { DIET_NAME: dietName }), {
            log: L("SPIRITS_AND_I_STARTED_THE_DIET", { DIET_NAME: dietName }),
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
      ? L("SPIRITS_AND_THE_GARDEN_OF_YOUR_AT", { TO_LOWER_CASE: house.name.toLowerCase(), ADDR: house.addr })
      : state.age < 18
        ? L("SPIRITS_AND_YOUR_PARENTS_GARDEN")
        : L("SPIRITS_AND_A_COMMUNITY_GARDEN");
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
      any([L("SPIRITS_AND_PLANTING_FOR_TOMORROW"), L("ROYALTY_AND_GREEN_THUMB"), L("SPIRITS_AND_GETTING_MY_HANDS_DIRTY")]),
      L("SPIRITS_AND_YOU_PLANTED_SOME_IN", { PLANT: plant, PLACE: place }),
      {
        bars: [[FL_I18N.L("SPIRITS_AND_RELAXATION"), rint(5, 100)]],
        log: L("SPIRITS_AND_I_PLANTED_SOME_IN", { PLANT: plant, PLACE: place }),
      },
    );
  },
  gym: () => {
    const save = MB();
    save.gym ||= L("SPIRITS_AND_FITNESS_CENTER", { ANY: any([FL_I18N.L("SPIRITS_AND_SILICON"), FL_I18N.L("MARKET_HORSES_IRON"), FL_I18N.L("CARS_TITAN"), FL_I18N.L("AVATAR_AND_SUMMIT"), FL_I18N.L("JOBS_AND_GOLDEN"), FL_I18N.L("AVATAR_AND_PULSE"), FL_I18N.L("SPIRITS_AND_APEX"), FL_I18N.L("SPIRITS_AND_CORE"), FL_I18N.L("SPIRITS_AND_ELITE"), FL_I18N.L("AVATAR_AND_LIBERTY"), FL_I18N.L("SPIRITS_AND_ANYTIME"), FL_I18N.L("SPIRITS_AND_PEAK")]) });
    // Free for under 18s, $15 otherwise.
    const fee = state.age < 18 ? 0 : 15;
    mbCard({
      icon: `mind/gym-${PG() === "f" ? "f" : "m"}.png`,
      title: FL_I18N.L("JOBS_GYM"),
      lead: L("SPIRITS_AND_GO_TO_YOUR_LOCAL_GYM"),
      rows: [
        [FL_I18N.L("JOBS_GYM"), save.gym],
        [FL_I18N.L("JOBS_AND_COST"), fee ? usd(fee) : FL_I18N.L("ACCOUNT_MARKET_FREE")],
      ],
      btn: L("SPIRITS_AND_GO_TO_THE_GYM"),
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
            any([L("SPIRITS_AND_PURE_GAINS"), L("SPIRITS_AND_FEEL_THE_BURN"), L("SPIRITS_AND_BEAST_MODE"), L("SPIRITS_AND_NO_PAIN_NO_GAIN")]),
            L("SPIRITS_AND_YOU_WORKED_OUT_AT", { GYM: save.gym }),
            {
              bars: [[FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT"), enjoy]],
              log: L("SPIRITS_AND_I_WORKED_OUT_AT", { GYM: save.gym }),
              after: germ,
            },
          );
        }),
    });
  },
  instrument: () => {
    const instruments = [
      FL_I18N.L("SPIRITS_AND_GUITAR"),
      FL_I18N.L("SPIRITS_AND_PIANO"),
      FL_I18N.L("SPIRITS_AND_VIOLIN"),
      FL_I18N.L("SPIRITS_AND_DRUMS"),
      FL_I18N.L("SPIRITS_AND_BASS"),
      FL_I18N.L("SPIRITS_AND_FLUTE"),
      FL_I18N.L("SPIRITS_AND_SAXOPHONE"),
      FL_I18N.L("SPIRITS_AND_CELLO"),
      FL_I18N.L("SPIRITS_AND_TRUMPET"),
      FL_I18N.L("SPIRITS_AND_HARP"),
      FL_I18N.L("SPIRITS_AND_CLARINET"),
      FL_I18N.L("SPIRITS_AND_UKULELE"),
    ];
    const save = MB();
    mbCard({
      icon: "mind/instrument.png",
      title: FL_I18N.L("SPIRITS_AND_INSTRUMENTS"),
      lead: L("SPIRITS_AND_PRACTICE_AN_INSTRUMENT_TODAY"),
      sels: [[L("SPIRITS_AND_PICK_YOUR_INSTRUMENT"), instruments, save.lastInstr || 0]],
      btn: FL_I18N.L("PARENT_EVENTS_PRACTICE"),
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
          any([L("SPIRITS_AND_PRACTICE_MAKES_PERFECT"), L("SPIRITS_AND_MAKING_MUSIC"), L("SPIRITS_AND_HITTING_THE_RIGHT_NOTES")]),
          L("SPIRITS_AND_YOU_PRACTICED_THE", { TO_LOWER_CASE: instrName.toLowerCase() }),
          {
            bars: [[FL_I18N.L("SPIRITS_AND_SKILL"), skill]],
            log: L("SPIRITS_AND_I_PRACTICED_THE", { TO_LOWER_CASE: instrName.toLowerCase() }),
          },
        );
      },
    });
  },
  library: () => {
    const save = MB().lib;
    const libName = L("SPIRITS_AND_PUBLIC_LIBRARY", { CITY: state.city || city });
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
      L("SPIRITS_AND_ENJOYING_THE_SCENT_OF_OLD", { LIB_NAME: libName }),
      L("SPIRITS_AND_BROWSING_THE_SHELVES_AT", { LIB_NAME: libName }),
      L("SPIRITS_AND_READING_IN_A_QUIET_CORNER", { LIB_NAME: libName }),
      L("SPIRITS_AND_STUDYING_AT", { LIB_NAME: libName }),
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
          L("SPIRITS_AND_A_YOU_MET_WHILE_HAS", { NOUN: noun, REPLACE: activity.replace(/^enjoying the scent of old books/, "looking for a book") }),
        );
    }
    mbRes(
      any([L("SPIRITS_AND_WALKING_ENCYCLOPEDIA"), FL_I18N.L("LIFE_AND_BOOKWORM"), L("MENUS_AND_KNOWLEDGE_IS_POWER"), FL_I18N.L("SPIRITS_AND_SHHH")]),
      L("SPIRITS_AND_YOU_SPENT_SOME_TIME", { ACTIVITY: activity }),
      {
        bars: [[FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT"), rint(5, 100)]],
        log: FL_I18N.L("SPIRITS_AND_I_VISITED", { LIB_NAME: libName, L: save.streak > 1 && bonus ? FL_I18N.L("SPIRITS_AND_THAT_S_YEARS_IN_A", { STREAK: save.streak }) : "" }),
        after: after,
      },
    );
  },
  martial: () => {
    const arts = [
      FL_I18N.L("SPIRITS_AND_KARATE"),
      FL_I18N.L("SPIRITS_AND_JUDO"),
      FL_I18N.L("SPIRITS_AND_TAEKWONDO"),
      L("SPIRITS_AND_KUNG_FU"),
      "Jiu-Jitsu",
      L("SPIRITS_AND_KRAV_MAGA"),
      L("SPIRITS_AND_MUAY_THAI"),
      FL_I18N.L("SPIRITS_AND_AIKIDO"),
      FL_I18N.L("SPIRITS_AND_KICKBOXING"),
    ];
    const save = MB();
    mbCard({
      icon: "mind/martial.png",
      title: L("KID_EVENTS_MARTIAL_ARTS"),
      lead: L("SPIRITS_AND_PRACTICE_A_MARTIAL_ART_TODAY"),
      sels: [[L("SPIRITS_AND_PICK_A_MARTIAL_ART"), arts, save.lastMartial || 0]],
      btn: FL_I18N.L("PARENT_EVENTS_PRACTICE"),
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
          return mbRes(L("22B_NIGHTLIFE_OUCH"), L("SPIRITS_AND_YOU_GOT_HURT_PRACTICING", { TO_LOWER_CASE: artName.toLowerCase() }), {
            bars: [[FL_I18N.L("ERA_ACTIVITIES_DAMAGE"), rint(20, 80), "#b3261e"]],
            log: L("SPIRITS_AND_I_GOT_HURT_PRACTICING", { ART_NAME: artName }),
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
        mbRes(any(["Hi-yah!", FL_I18N.L("MENUS_AND_DISCIPLINE"), L("SPIRITS_AND_WAX_ON_WAX_OFF")]), L("SPIRITS_AND_YOU_PRACTICED", { TO_LOWER_CASE: artName.toLowerCase() }), {
          bars: [[FL_I18N.L("SPIRITS_AND_SKILL"), skill]],
          log: FL_I18N.L("SPIRITS_AND_I_PRACTICED", { ART_NAME: artName }),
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
    mbRes(any([L("SPIRITS_AND_INNER_PEACE"), FL_I18N.L("SPIRITS_AND_ZEN"), "Om"]), L("SPIRITS_AND_YOU_MEDITATED_FOR_MINUTES", { MINUTES: minutes }), {
      bars: [[FL_I18N.L("SPIRITS_AND_RELAXATION"), rint(10, 100)]],
      log: L("SPIRITS_AND_I_MEDITATED_FOR_MINUTES", { MINUTES: minutes }),
    });
  },
  memory: () => memoryTest(),
  model: () => {
    mbCard({
      icon: "mind/model.png",
      title: L("SPIRITS_AND_MODELING_LESSONS"),
      lead: L("SPIRITS_AND_TAKE_MODELING_LESSONS_TODAY"),
      rows: [[FL_I18N.L("JOBS_AND_COST"), usd(250)]],
      btn: L("LIFE_AND_TAKE_LESSONS"),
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
          mbRes(any([L("SPIRITS_AND_STRIKE_A_POSE"), L("SPIRITS_AND_WORK_IT"), FL_I18N.L("SPIRITS_AND_CATWALK")]), L("SPIRITS_AND_YOU_TOOK_MODELING_LESSONS"), {
            bars: [[FL_I18N.L("SPIRITS_AND_SKILL"), save.model]],
            log: L("SPIRITS_AND_I_TOOK_MODELING_LESSONS"),
          });
        }),
    });
  },
  space: () => {
    mbCard({
      icon: "mind/space.png",
      title: L("SPIRITS_AND_SPACE_CAMP"),
      lead: L("SPIRITS_AND_GO_TO_SPACE_CAMP_TODAY"),
      rows: [[FL_I18N.L("JOBS_AND_COST"), usd(1500)]],
      btn: L("SPIRITS_AND_GO_TO_SPACE_CAMP"),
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
            any([L("SPIRITS_AND_TO_INFINITY"), L("SPIRITS_AND_HOUSTON_WE_HAVE_A_PROBLEM"), L("SPIRITS_AND_GROUND_CONTROL")]),
            L("SPIRITS_AND_YOU_SPENT_A_WEEK_AT", { ANY: any([L("SPIRITS_AND_RODE_THE_MULTI_AXIS_TRAINER"), L("SPIRITS_AND_BUILT_A_MODEL_ROCKET"), L("SPIRITS_AND_TRIED_ON_A_REAL_SPACE"), L("SPIRITS_AND_ATE_ASTRONAUT_ICE_CREAM"), L("SPIRITS_AND_LAUNCHED_A_ROCKET")]) }),
            {
              bars: [[FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT"), rint(30, 100)]],
              log: L("SPIRITS_AND_I_WENT_TO_SPACE_CAMP"),
            },
          );
        }),
    });
  },
  walk: () => {
    const styles = [
      [FL_I18N.L("SPIRITS_AND_STROLL"), 3.2, "stroll"],
      [FL_I18N.L("AVATAR_AND_NORMAL"), 4.8, "walk"],
      [FL_I18N.L("SPIRITS_AND_BRISK"), 6, L("SPIRITS_AND_BRISK_WALK")],
      [L("WALMART_ROLE_SPEED_WALK"), 7.4, L("SPIRITS_AND_SPEED_WALK")],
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
      title: FL_I18N.L("22B_NIGHTLIFE_WALK"),
      lead: L("SPIRITS_AND_GO_FOR_A_WALK_TODAY"),
      sels: [
        [L("SPIRITS_AND_PICK_YOUR_PACE"), styles.map((style) => style[0]), 1],
        [L("SPIRITS_AND_PICK_YOUR_TIME"), durations.map((duration) => duration[0]), 1],
      ],
      btn: L("MILEV_RANGERS_DO_IT"),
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
        const distance = KM() ? FL_I18N.L("SPIRITS_AND_KILOMETERS", { TO_FIXED: miles.toFixed(2) }) : FL_I18N.L("SPIRITS_AND_MILES", { TO_FIXED: (miles / 1.609).toFixed(2) });
        const mood = roll > 80 ? "magnificent" : roll > 55 ? "lovely" : roll > 30 ? "pleasant" : "boring";
        mbRes(
          any(
            styleIndex >= 2
              ? [L("SPIRITS_AND_BLOOD_PUMPING"), L("SPIRITS_AND_WORKING_UP_A_SWEAT")]
              : [L("SPIRITS_AND_FRESH_AIR"), L("SPIRITS_AND_STRETCHING_MY_LEGS"), L("SPIRITS_AND_NICE_AND_EASY")],
          ),
          L("SPIRITS_AND_YOU_WENT_FOR_ALONG", { VALUE: mood === "boring" ? "a boring" : `a ${mood}`, STYLE_WORD: styleWord, ANY: any([L("SPIRITS_AND_A_SCENIC_VISTA"), L("SPIRITS_AND_THE_RIVER"), L("SPIRITS_AND_A_QUIET_TRAIL"), L("RELATIONSHIPS_AND_THE_BEACH"), L("SPIRITS_AND_THE_OLD_TOWN"), L("SPIRITS_AND_A_PARK_PATH"), L("SPIRITS_AND_THE_HARBOR")]) }),
          {
            rows: [[FL_I18N.L("SPIRITS_AND_DISTANCE"), distance]],
            bars: [[FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT"), roll]],
            log: L("SPIRITS_AND_I_WENT_FOR_A", { STYLE_WORD: styleWord, DISTANCE: distance }),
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
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SPIRITS_AND_MIND")} &amp; ${FL_I18N.L("SPIRITS_AND_BODY")}</div>
      <h4><img src="mind/memory.png" alt=""><span>${FL_I18N.L("SPIRITS_AND_MEMORY_TEST")}</span></h4><div class="lead">${FL_I18N.L("SPIRITS_AND_START_THE_TEST_AND_THEN")}</div>
      <div class="simon" id="smB"><img src="mind/simonBoard.png" alt="">${[1, 2, 3, 4].map((pad) => `<img class="lit" data-q="${pad}" src="mind/simonLit${pad}.png" alt="">`).join("")}<img class="sc" id="smC" alt=""></div>
      <div class="simon-msg" id="smM"></div><button class="jm-apply ev-btn hr-green" id="smGo">${FL_I18N.L("HEALTH_AND_START")}</button>
      <div class="simon-n" id="smN">${FL_I18N.L("SPIRITS_AND_SEQUENCES_0")}</div><span class="simon-quit" id="smQ">${FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND")}</span></div>`;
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
    showEye(FL_I18N.L("SPIRITS_AND_EYE"));
    message.textContent = L("SPIRITS_AND_WATCH_THE_PATTERN");
    message.className = "simon-msg";
    seq.push(rint(1, 4));
    const onTime = Math.max(260, 520 - seq.length * 20);
    const offTime = Math.max(120, 220 - seq.length * 8);
    seq.forEach((pad, index) => later(() => flash(pad, onTime), 650 + index * (onTime + offTime)));
    later(
      () => {
        accepting = true;
        showEye(FL_I18N.L("SPIRITS_AND_HAND"));
        message.textContent = L("SPIRITS_AND_YOUR_TURN");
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
        ? L("SPIRITS_AND_MAYBE_I_SHOULD_READ_A")
        : reward < 4
          ? L("ACCOUNT_MARKET_NOT_BAD")
          : reward < 8
            ? L("SPIRITS_AND_SHARP_AS_A_TACK")
            : reward < 12
              ? FL_I18N.L("SPIRITS_AND_IMPRESSIVE")
              : L("SPIRITS_AND_PHOTOGRAPHIC_MEMORY"),
      L("SPIRITS_AND_YOU_SCORED_ON_YOUR_MEMORY", { REWARD: reward }),
      {
        log: L("SPIRITS_AND_I_SCORED_ON_A_MEMORY", { REWARD: reward }),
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
      showEye(FL_I18N.L("SPIRITS_AND_FACE"));
      message.textContent = "";
      play("buzzer");
      return later(stopAll, 1300);
    }
    if (++pos === seq.length) {
      accepting = false;
      reward++;
      document.getElementById("smN").textContent = FL_I18N.L("SPIRITS_AND_SEQUENCES", { REWARD: reward });
      message.textContent = "";
      later(() => play("ding"), 260);
      later(reset, 900);
    }
  });
  goBtn.onclick = () => {
    goBtn.style.display = "none";
    quitBtn.textContent = L("KID_EVENTS_GIVE_UP");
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
