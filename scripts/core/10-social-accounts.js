// Social media accounts: signing up, the account screen, posting, games, stolen accounts, buying followers,
// account names and their value, handles, passwords, and the old Xbox Live, Discord and YouTube page styles.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. ACCOUNT SIGN-UP AND ACCOUNT SCREEN (line 28)
//  2. GAMES (line 492)
//  3. STOLEN ACCOUNTS (line 712)
//  4. POSTING (line 775)
//  5. BUYING FOLLOWERS AND GETTING BANNED (line 846)
//  6. LAUNCH YEARS AND ACCOUNT ENDINGS (line 883)
//  7. ACCOUNT NAMES AND THEIR VALUE (line 1050)
//  8. HANDLES (line 1272)
//  9. PASSWORDS (line 1347)
//  10. SIGNING UP WITH A PASSWORD (line 1446)
//  11. SAVED PASSWORDS AND AUTOFILL (line 1491)
//  12. OLD XBOX LIVE PAGES (line 1577)
//  13. OLD DISCORD PAGES (line 1603)
//  14. DISCORD 2015 PAGES (line 1631)
//  15. DISCORD 2016 PAGES (line 1764)
//  16. DISCORD 2019 PAGES (line 1957)
//  17. DISCORD 2021 PAGES (line 2072)
//  18. OLD YOUTUBE PAGES (line 2312)

// =================================================================================================
// 1. ACCOUNT SIGN-UP AND ACCOUNT SCREEN
// =================================================================================================

function socialSignup(key, email, handle) {
  const [, label, short] = socOf(key);
  state.social[key] = {
    subs: 0,
    fake: 0,
    posts: 0,
    views: 0,
    years: 0,
    momentum: 0,
    postsYear: 0,
    viewsYear: 0,
    monet: false,
    verified: false,
    banned: false,
    appealAt: 0,
    buysYear: 0,
    botYears: [],
  };
  if (handle) {
    state.social[key].handle = handle;
  }
  linkEmail(key, email || (state.emails || [])[0]?.addr);
  state.socialInactive = (state.socialInactive || []).filter((other) => other !== key);
  if (notSocial(key)) {
    return subSignup(key);
  }
  say(`I signed up for ${/^[AEIOU]/.test(label) ? "an" : "a"} ${label} account as @${showHandle(key)}.`);
  if (key === "roblox") {
    rbxBcMail(key);
  }
  ftNepoSignup(key);
  const art = state.art;
  if (art && art.fameOn && art.fame > 0) {
    const gain = socReach(key, art.fame ** 2 * rint(20, 120));
    if (gain > 0) {
      state.social[key].subs += gain;
      say(
        `${fmtN(gain)} of my fans followed my new ${label} account right away${socAge(key) < 2 ? `, even though ${label} just launched` : ""}.`,
      );
    }
  }
  socialStarCheck();
}
function socialStarCheck() {
  if (!achSeen.has("Social Media Star")) {
    if (Object.values(state.social).some((acct) => !acct.banned && acct.subs >= 1000000)) {
      setTimeout(() => {
        if (!achSeen.has("Social Media Star")) {
          showAchievement("Social Media Star", "Get a million followers on social media");
        }
      }, 600);
    }
  }
}
function openSocialAccount(key) {
  if (emailLockedFor(key)) {
    return notice(
      "Locked out",
      `You lost access to ${state.social[key].email}, the email on @${showHandle(key)}. Recover the email first (Assets → Email).`,
      null,
      true,
    );
  }
  if (notSocial(key)) {
    return openSub(key);
  }
  if (socEnded(key)) {
    return notice(
      "Shut down",
      `${socOf(key)[1]} shut down in ${SOC_END[socBase(key)]}. Your account @${showHandle(key)} is gone with it.`,
      null,
      true,
    );
  }
  const [, name, plural, word, info] = socOf(key);
  const acct = state.social[key];
  const buyLabel = plural[0].toUpperCase() + plural.slice(1);
  sTitle.textContent = name.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const actionRow = (id, icon, title, desc) =>
    `<div class="row sm" data-sa="${id}"><img src="${icon.includes("/") ? icon : socIcon(icon)}"><div class="t"><b>${title}</b><span>${desc}</span></div>${DOTS}</div>`;
  var count;
  sList.innerHTML = `<div class="row" data-sa="info"><img src="${socIcon(socBase(key))}"><div class="t"><b>@${showHandle(key)}</b><span>${acct.banned ? disabledTxt(key) : socBase(key) === "discord" ? "" : `${fmtN(acct.subs)} ${plural}`}</span></div>${DOTS}</div>${socBase(key) !== "roblox" || acct.banned || (!rbxUI() && rbxOf(key).club == null && rbxOf(key).prem == null) ? "" : robloxRows(key)}<div class="sec">Activities</div>${acct.banned ? actionRow("appeal", "post", "Appeal", "Appeal your ban") + actionRow("newacct", "post", "New Account", `Start over with another ${name} account`) + actionRow("delete", "delete", "Delete", "Delete your account") : (socBase(key) === "discord" ? "" : actionRow("buy", "buy", `Buy ${buyLabel}`, `Buy some ${plural}`)) + actionRow("delete", "delete", "Delete", "Delete your account") + actionRow("monetize", "monetize", "Monetize", "Monetize your account") + (GAMING.has(socBase(key)) ? actionRow("play", "emoji/1f3ae.png", "Play", `Play ${name} and have some fun`) : actionRow("post", "post", "Post", `Post ${/^[aeiou]/.test(word) ? "an" : "a"} ${word}`)) + actionRow("promote", "promote", "Promote", "Promote a product") + actionRow("rename", "emoji/270f-fe0f.png", "Username", `Change your username (@${showHandle(key)})${socBase(key) === "roblox" && rbxUI() ? ` · R$ ${fmtN(RBX_RENAME)}` : ""}`) + actionRow("verify", socBase(key) === "discord" ? verifyIcon(key) : "verify", "Verify", "Request verification") + actionRow("about", "emoji/1f4dd.png", "About Me", acct.about ? `"${escAttr(acct.about.length > 40 ? acct.about.slice(0, 40) + "…" : acct.about)}"` : "Write your status or about me") + actionRow("password", "emoji/1f512.png", "Password", (count = pwUses(pwOf(key)).length) > 1 ? `Used on ${count - 1} other account${count > 2 ? "s" : ""}` : "Change your password") + actionRow("email", "emoji/1f4e7.png", "Email", acct.email ? `Move to another email (${escAttr(acct.email)})` : "Connect an email")}<div class="sec">Your ${name} Accounts</div>${Object.keys(
    state.social,
  )
    .filter((base) => socBase(base) === socBase(key))
    .sort()
    .map((other) => {
      const rec = state.social[other];
      if (other !== key && emailLockedFor(other)) {
        return `<div class="row sm dis"><img src="${socIcon(socBase(key))}"><div class="t"><b>@${showHandle(other)}</b><span><img src="emoji/1f512.png" alt="" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px">Locked: you lost access to its email</span></div></div>`;
      } else {
        return `<div class="row sm${other === key ? " dis" : ""}" data-acct="${other}"><img src="${socIcon(socBase(key))}"><div class="t"><b>@${showHandle(other)}${other === key ? " <em>(Viewing)</em>" : ""}</b><span>${rec.banned ? disabledTxt(other) : socBase(key) === "discord" ? "" : `${fmtN(rec.subs)} ${plural}`}</span></div>${other === key ? "" : CHEV}</div>`;
      }
    })
    .join(
      "",
    )}${actionRow("newacct", "post", "New Account", `Make another ${name} account`)}${actionRow("search", "promote", "Search", `Look up a ${name} username`)}${socBase(key) !== "discord" || acct.banned ? "" : discordRows(key)}`;
  sList.scrollTop = 0;
  const again = () => openSocialAccount(key);
  sList.querySelectorAll("[data-acct]").forEach(
    (el) =>
      (el.onclick = () => {
        if (el.dataset.acct !== key) {
          play("choice");
          openSocialAccount(el.dataset.acct);
        }
      }),
  );
  sList.querySelectorAll("[data-dc]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        discordAction(key, el.dataset.dc, again);
      }),
  );
  sList.querySelectorAll("[data-rb]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        robloxAction(key, el.dataset.rb, again);
      }),
  );
  sList.querySelectorAll("[data-sa]").forEach(
    (el) =>
      (el.onclick = () => {
        const act = el.dataset.sa;
        if (act === "info") {
          if (socBase(key) === "discord") {
            return discordProfile(key);
          } else {
            return socialProfile(key);
          }
        }
        if (act === "rename") {
          return renameCard(key, again);
        }
        if (act === "about") {
          return aboutCard(key, again);
        }
        if (act === "password") {
          return pwCard(
            name,
            (pw) => {
              setPw(key, pw);
              say(`I changed my ${name} password.`);
              notice("Password changed", `Your ${name} password is updated.`, again, true);
            },
            pwOf(key),
            key,
          );
        }
        if (act === "email") {
          const mail = acct.email;
          const choices = (state.emails || []).filter((box) => !box.hacked && box.addr !== mail);
          if (!choices.length) {
            return notice(
              "No other email",
              `You don't have another email to move @${showHandle(key)} to. Make a new address in the Email section of Assets.`,
              null,
              true,
            );
          }
          const bought = window.SIMSWAP && SIMSWAP.hotAcct(key) && SIMSWAP.mainEmail(mail);
          return socSelCard({
            icon: socIcon(choices[0].prov),
            title: "Change Email",
            lead: `Move your ${name} account @${showHandle(key)} to a different email.${mail ? `<br><br>Current email: ${escAttr(mail)}` : ""}${bought ? "<br><br>This account was bought with stolen crypto, and it sits on the same email as your personal accounts. Moving it to a separate email makes it much harder to trace back to you." : ""}`,
            label: "New email:",
            opts: choices.map((item) => escAttr(item.addr)),
            btn: "Move my account",
            onGo: (pick) => {
              const newMail = choices[pick].addr;
              if (mail) {
                mailTo(
                  mail,
                  name,
                  `Your ${name} email was changed`,
                  `The email on your ${name} account @${showHandle(key)} was changed to ${newMail}. If this wasn't you, secure your account right away.`,
                );
              }
              linkEmail(key, newMail);
              say(
                `I moved my ${name} account @${showHandle(key)} ${mail ? `from ${mail} ` : ""}to ${newMail}.`,
              );
              notice(
                "Email changed",
                `Your ${name} account @${showHandle(key)} is now on ${escAttr(newMail)}.`,
                again,
                true,
              );
            },
          });
        }
        if (act === "newacct") {
          return socialExtraAccount(key);
        }
        if (act === "search") {
          return searchCard(key);
        }
        if (act === "play") {
          const acts = gameActs(key);
          return socSelCard({
            icon: `${socIcon(socBase(key))}`,
            title: "Play",
            lead: `Hop on ${name} and have some fun!`,
            label: "What will you do?",
            opts: acts.map((pair) => pair[0]),
            btn: "Let's play",
            onGo: (index) => {
              gamePlay(key, acts[index]);
              again();
            },
          });
        }
        if (act === "post") {
          return socSelCard({
            icon: `${socIcon(socBase(key))}`,
            title: word[0].toUpperCase() + word.slice(1),
            lead: `Post ${/^[aeiou]/.test(word) ? "an" : "a"} ${word} on ${name} today!`,
            label: `Pick your ${word}:`,
            opts: info,
            btn: `Post ${/^[aeiou]/.test(word) ? "an" : "a"} ${word}`,
            onGo: (index2) => {
              socialPost(key, info[index2]);
              again();
            },
          });
        }
        if (act === "buy") {
          const tiers = [
            [100, 12],
            [250, 25],
            [500, 38],
            [1000, 63],
            [2500, 127],
            [5000, 191],
          ];
          return socSelCard({
            icon: "social/buy.png",
            title: `Buy ${buyLabel}`,
            lead: `Buy some ${plural} on ${name} today!`,
            label: "Pick your followers:",
            opts: tiers.map(([amt, cost]) => `${fmtN(amt)} ${buyLabel} (${usd(cost)})`),
            btn: "Buy them",
            onGo: (index3) => {
              socialBuy(key, ...tiers[index3]);
              again();
            },
          });
        }
        if (act === "verify") {
          return socSelCard({
            icon: socBase(key) === "discord" ? verifyIcon(key) : "social/verify.png",
            title: "Verification",
            lead: `Request verification on your ${name} account today!`,
            btn: "Verify me",
            onGo: () => {
              if (acct.verifyAge === state.age) {
                return notice("Um, no", `You already asked ${name} to verify you this year.`, null, true);
              }
              acct.verifyAge = state.age;
              const fame = state.art && state.art.fameOn ? state.art.fame : 0;
              const royal = !!state.royal && !state.royal.abdicated;
              const odds =
                acct.subs >= 1000000 ? 0.8 : acct.subs >= 100000 ? 0.4 : acct.subs >= 10000 ? 0.1 : 0.01;
              const prob = royal || fame >= 40 ? 1 : fame >= 30 ? Math.max(odds, 0.6) : odds;
              if (!chance(prob)) {
                say(`I asked ${name} to verify my account, but they said no.`);
                return notice(
                  "Um, no",
                  `Your attempt to verify your ${name} account has been rejected.`,
                  null,
                  true,
                );
              }
              acct.verified = true;
              acct.momentum = Math.min(10, acct.momentum + 1);
              say(`My ${name} account got verified!`);
              notice("Blue check", `Your ${name} account is now verified!`, null, true);
              again();
            },
          });
        }
        if (act === "monetize") {
          return socSelCard({
            icon: "social/monetize.png",
            title: "Monetize",
            lead: `Monetize your ${name} account today!`,
            btn: "Monetize it",
            onGo: () => {
              if (acct.monet) {
                return notice("Already done", `Your ${name} account is already monetized.`, null, true);
              }
              if (acct.subs < 1000) {
                say(`I tried to monetize my ${name} account, but I didn't have enough ${plural}.`);
                return notice(
                  "Um, no",
                  `Your request to monetize your ${name} account was rejected. You need at least 1,000 ${plural}.`,
                  null,
                  true,
                );
              }
              acct.monet = true;
              say(`I monetized my ${name} account.`);
              notice(
                "Show me the money",
                `You monetized your ${name} account. You'll earn money from it every year.`,
                null,
                true,
              );
              return;
            },
          });
        }
        if (act === "promote") {
          if (acct.promoteAge === state.age) {
            return notice("Um, no", "You already promoted a product on this account this year.", null, true);
          }
          const real = Math.max(0, acct.subs - acct.fake);
          if (real < 1000) {
            return notice(
              "Um, no",
              `No company wants to sponsor an account with so few ${plural}.`,
              null,
              true,
            );
          }
          const [product, rand] = any(PROMO_PRODUCTS);
          const earned =
            Math.round(((real / 1000) * rint(10, 22) * (PROMO_RATE[socBase(key)] || 0.5)) / 100) * 100 || 100;
          return socSelCard({
            icon: `${socIcon(socBase(key))}`,
            title: "Promote",
            lead: `You've received an offer to promote something on your ${name} account.<br><br>What will you do?`,
            rows: [
              ["Product", product],
              ["Compensation", usd(earned)],
              [buyLabel, fmtN(acct.subs)],
            ],
            btn: "Accept the offer",
            onGo: () => {
              acct.promoteAge = state.age;
              state.money += earned;
              const what = product.toLowerCase();
              const art2 = state.art;
              const fameOn = art2 && art2.fameOn;
              let sayText;
              let noticeTitle;
              let noticeBody;
              if (chance(rand)) {
                const subsLost = Math.round(real * (0.03 + rand * 0.12) * (0.6 + Math.random() * 0.8));
                const fameLost = fameOn ? rint(2, 4 + Math.round(rand * 6)) : 0;
                acct.subs = Math.max(0, acct.subs - subsLost);
                if (fameLost) {
                  art2.fame = clamp(art2.fame - fameLost);
                }
                noticeBody = any(["Sellout", "Cancelled", "Unsubscribed"]);
                noticeTitle = `You promoted ${what} on your ${name} account and earned ${usd(earned)}.<br><br>Your fans hated it. You lost ${fmtN(subsLost)} ${plural}${fameLost ? " and some of your fame" : ""}.`;
                sayText = `I promoted ${what} on my ${name} account for ${usd(earned)}, and my fans hated it. I lost ${fmtN(subsLost)} ${plural}.`;
              } else if (chance(0.5)) {
                const gained = Math.round(real * (0.005 + Math.random() * 0.03));
                const fameGained = fameOn && chance(0.4) ? rint(1, 2) : 0;
                acct.subs += gained;
                if (fameGained) {
                  art2.fame = clamp(art2.fame + fameGained);
                }
                noticeBody = any(["Brand deal", "Cha-ching", "Influencer"]);
                noticeTitle = `You promoted ${what} on your ${name} account and earned ${usd(earned)}.<br><br>Your fans loved it! You gained ${fmtN(gained)} ${plural}.`;
                sayText = `I promoted ${what} on my ${name} account for ${usd(earned)}. My fans loved it, and I gained ${fmtN(gained)} ${plural}.`;
              } else {
                noticeBody = "Sponsored";
                noticeTitle = `You promoted ${what} on your ${name} account and earned ${usd(earned)}.`;
                sayText = `I promoted ${what} on my ${name} account and got paid ${usd(earned)}.`;
              }
              renderStats();
              say(sayText);
              notice(noticeBody, noticeTitle, null, true);
            },
          });
        }
        if (act === "delete") {
          return tagCard({
            tag: "Social",
            iconSrc: "social/delete.png",
            title: "Delete",
            lead: `Are you sure you want to delete your ${name} account?`,
            surprise: false,
            choices: [
              [
                "Delete it",
                () => {
                  noteBans();
                  delete state.social[key];
                  state.socialInactive = [...new Set([...(state.socialInactive || []), key])];
                  screen.classList.remove("open");
                  say(`I deleted my ${name} account.`);
                  notice("Gone", `You deleted your ${name} account.`, null, true);
                },
              ],
              ["Never mind", () => {}],
            ],
          });
        } else if (act === "appeal" && acct.hackWhy) {
          return hackAppealCard(key, again);
        } else if (act === "appeal" && acct.banWhy) {
          return policyAppealCard(key, again);
        } else if (act === "appeal") {
          return socSelCard({
            icon: `${socIcon(socBase(key))}`,
            title: "Appeal",
            lead: `Your ${name} account was disabled for buying ${plural}. How will you appeal?`,
            label: "Pick your appeal:",
            opts: ["Say I'm sorry", "Insult them", "Claim a misunderstanding"],
            btn: "Submit appeal",
            onGo: (level) => {
              if (state.age < acct.appealAt) {
                return notice(
                  "Too soon",
                  `${name} won't look at another appeal yet. You can try again at age ${acct.appealAt}.`,
                  null,
                  true,
                );
              }
              const chanceOut = Math.min(0.95, [0.15, 0.02, 0.1][level] + waitBoost(acct, level === 1));
              const note = waitNote(acct);
              if (chance(chanceOut)) {
                restoreAcct(key);
                acct.subs = Math.max(0, acct.subs - acct.fake);
                acct.fake = 0;
                acct.botYears = [];
                acct.buysYear = 0;
                say(`${name} reinstated my account after I appealed${note}.`);
                notice(
                  "Welcome back",
                  `${name} accepted your appeal and reinstated your account. All your bought ${plural} were removed.`,
                  () => showAcct(key),
                  true,
                );
                return;
              }
              const days = rint(1, 3);
              acct.appealAt = state.age + days;
              say(`${name} denied my appeal.`);
              notice(
                "Appeal denied",
                `${name} denied your appeal${level === 1 ? " after you insulted them" : ""}. You'll have to wait ${days} year${days > 1 ? "s" : ""} before you can appeal again.`,
                null,
                true,
              );
            },
          });
        } else {
          return undefined;
        }
      }),
  );
}
// =================================================================================================
// 2. GAMES
// =================================================================================================

const GAME_ACTS = {
  roblox: [
    ["Play an obby", "beat an obby", "compete"],
    ["Play Work at a Pizza Place", "worked a shift at Work at a Pizza Place", "social", 2008],
    ["Play Natural Disaster Survival", "survived a tsunami in Natural Disaster Survival", "compete", 2011],
    ["Play Jailbreak", "robbed the bank in Jailbreak", "compete", 2017],
    ["Play Adopt Me!", "raised pets in Adopt Me!", "social", 2017],
    ["Play Brookhaven", "roleplayed in Brookhaven", "social", 2020],
    ["Build a place in Studio", "built a place in Roblox Studio", "build"],
    ["Trade limiteds", "traded limiteds", "trade", 2007],
    ["Hang out in a hangout game", "hung out with strangers", "social"],
  ],
  minecraft: [
    ["Build a house", "built a house", "build"],
    ["Go mining", "went mining for diamonds", "fun"],
    ["Survive the first night", "survived the first night", "compete"],
    ["Fight the Ender Dragon", "fought the Ender Dragon", "compete", 2011],
    ["Play on a server", "played on a multiplayer server", "social"],
    ["Build a redstone machine", "built a redstone machine", "build"],
  ],
  runescape: [
    ["Train a skill", "trained Woodcutting for hours", "fun"],
    ["Do a quest", "finished a quest", "build"],
    ["Fight in the Wilderness", "fought in the Wilderness", "compete"],
    ["Trade at the Grand Exchange", "traded at the Grand Exchange", "trade", 2007],
    ["Trade in Varrock", "traded in Varrock square", "trade"],
    ["Hang out at the bank", "hung out at the Varrock bank", "social"],
  ],
  clubpenguin: [
    ["Go sledding", "went sledding", "fun"],
    ["Play Card-Jitsu", "played Card-Jitsu", "compete", 2008],
    ["Decorate your igloo", "decorated your igloo", "build"],
    ["Go to a party", "went to a party at the Night Club", "social"],
    ["Feed your puffle", "played with your puffle", "fun"],
    ["Look for Rockhopper", "searched for Rockhopper", "fun"],
  ],
  habbo: [
    ["Hang out in the lobby", "hung out in the hotel lobby", "social"],
    ["Decorate your room", "decorated your room", "build"],
    ["Trade furni", "traded furni", "trade"],
    ["Play Falling Furni", "played Falling Furni", "compete"],
  ],
  neopets: [
    ["Feed your Neopet", "fed your Neopet", "fun"],
    ["Play Meerca Chase", "played Meerca Chase", "compete"],
    ["Spin the Wheel of Excitement", "spun the Wheel of Excitement", "fun"],
    ["Use the Trading Post", "traded at the Trading Post", "trade"],
  ],
  webkinz: [
    ["Play Cash Cow", "played Cash Cow", "compete"],
    ["Decorate your pet's room", "decorated your pet's room", "build"],
    ["Work at the Employment Office", "worked at the Employment Office", "fun"],
    ["Visit the Clubhouse", "chatted in the Clubhouse", "social"],
  ],
  steam: [
    ["Play a new game", "played a new game", "fun"],
    ["Grind achievements", "grinded achievements", "compete"],
    ["Trade items", "traded items", "trade", 2011],
    ["Play with friends", "played with friends", "social"],
  ],
  xboxlive: [
    ["Play an online match", "played online matches", "compete"],
    ["Join a party chat", "chatted in a party", "social"],
    ["Grind achievements", "grinded achievements", "fun"],
  ],
  psn: [
    ["Play an online match", "played online matches", "compete"],
    ["Join a party chat", "chatted in a party", "social"],
    ["Hunt trophies", "hunted trophies", "fun"],
  ],
  miniclip: [
    ["Play 8 Ball Pool", "played 8 Ball Pool", "compete"],
    ["Play a flash game", "played flash games", "fun"],
    ["Beat your high score", "tried to beat your high score", "compete"],
  ],
  poptropica: [
    ["Explore an island", "explored an island", "fun"],
    ["Finish an island", "finished an island", "build"],
    ["Customize your avatar", "customized your avatar", "fun"],
  ],
  moshimonsters: [
    ["Feed your monster", "fed your monster", "fun"],
    ["Do a daily puzzle", "did the daily puzzle", "build"],
    ["Visit friends' rooms", "visited friends' rooms", "social"],
  ],
  toontown: [
    ["Fight Cogs", "fought Cogs", "compete"],
    ["Go fishing", "went fishing", "fun"],
    ["Play trolley games", "played trolley games", "social"],
    ["Do a ToonTask", "did a ToonTask", "build"],
  ],
  maplestory: [
    ["Grind levels", "grinded levels", "fun"],
    ["Do a party quest", "did a party quest", "social"],
    ["Sell in the Free Market", "traded in the Free Market", "trade"],
  ],
  wow: [
    ["Run a dungeon", "ran a dungeon", "social"],
    ["Go on a raid", "went on a raid", "compete"],
    ["Play battlegrounds", "played battlegrounds", "compete"],
    ["Farm gold", "farmed gold", "fun"],
  ],
  battlenet: [
    ["Play StarCraft", "played StarCraft", "compete"],
    ["Play Diablo", "played Diablo", "fun"],
    ["Play a ranked match", "played ranked", "compete"],
  ],
  wizard101: [
    ["Duel in the arena", "dueled in the arena", "compete"],
    ["Do a quest", "did a quest", "build"],
    ["Tend your garden", "tended your garden", "fun"],
  ],
  animaljam: [
    ["Trade items", "traded items", "trade"],
    ["Play mini games", "played mini games", "fun"],
    ["Go on an adventure", "went on an adventure", "social"],
  ],
  leagueoflegends: [
    ["Play ranked", "played ranked", "compete"],
    ["Play normals", "played normal games", "fun"],
    ["Play ARAM", "played ARAM", "social"],
  ],
  xfire: [
    ["Chat while gaming", "chatted while gaming", "social"],
    ["Record a clip", "recorded a clip", "fun"],
    ["Join a clan", "joined a clan", "social"],
  ],
  gaiaonline: [
    ["Post in the forums", "posted in the forums", "social"],
    ["Shop for avatar items", "shopped for avatar items", "fun"],
    ["Trade items", "traded items", "trade"],
  ],
  secondlife: [
    ["Build something", "built something", "build"],
    ["Go to a club", "went to a virtual club", "social"],
    ["Shop for your avatar", "shopped for your avatar", "fun"],
  ],
  stardoll: [
    ["Dress up dolls", "dressed up dolls", "fun"],
    ["Decorate your suite", "decorated your suite", "build"],
    ["Shop for clothes", "shopped for clothes", "fun"],
  ],
};
const gameActs = (key) => {
  const year = socYear();
  const acts2 = (
    GAME_ACTS[socBase(key)] || [
      ["Play a game", "played a game", "fun"],
      ["Play with friends", "played with friends", "social"],
    ]
  ).filter((row) => !row[3] || year >= row[3]);
  if (acts2.length) {
    return acts2;
  } else {
    return [["Play a game", "played a game", "fun"]];
  }
};
function gamePlay(key2, [, verb, kind]) {
  const [, name2, label2] = socOf(key2);
  const acct2 = state.social[key2];
  acct2.postsYear++;
  acct2.momentum = Math.min(10, acct2.momentum + 0.3);
  const pace = Math.max(0.25, 1 - Math.max(0, acct2.postsYear - 3) * 0.2);
  let happy = Math.round(rint(3, 7) * pace);
  let newSubs = rint(0, 2);
  let extra = "";
  let result = "Game on";
  const roll = Math.random();
  if (kind === "social" && roll < 0.35) {
    newSubs += rint(1, 6);
    happy += 2;
    result = "New friends";
    extra = " You met some cool people and they added you.";
  } else if (kind === "trade" && roll < 0.2) {
    happy = -rint(4, 8);
    result = "Scammed";
    extra = " Someone scammed you in a trade and logged off. You lost your best item.";
  } else if (kind === "trade" && roll < 0.4) {
    happy += 4;
    result = "Huge trade";
    extra = " You pulled off an amazing trade!";
  } else if (kind === "compete" && roll < 0.3) {
    happy += 3;
    result = "Victory";
    extra = " You won!";
  } else if (kind === "compete" && roll < 0.5) {
    happy = Math.min(happy, rint(-3, 1));
    result = "Rage quit";
    extra = " You lost badly and rage quit.";
  } else if (kind === "build") {
    state.stats.Smarts = clamp(state.stats.Smarts + rint(0, 1));
    if (roll < 0.25) {
      happy += 2;
      result = "Masterpiece";
      extra = " You're really proud of how it turned out.";
    }
  } else if (roll < 0.08) {
    result = "Toxic lobby";
    happy = -rint(1, 4);
    extra = " Some kid screamed at you the whole time.";
  }
  acct2.subs += newSubs;
  state.stats.Happiness = clamp(state.stats.Happiness + happy);
  renderStats();
  const verbText = verb.replace(/\byour\b/g, "my");
  say(
    `I ${verbText} on ${name2}.${result === "Scammed" ? " I got scammed in a trade." : result === "Victory" ? " I won!" : ""}`,
  );
  notice(
    result,
    `You ${verb} on ${name2}.${extra}${newSubs ? `<br><br>You got ${fmtN(newSubs)} new ${label2}.` : ""}`,
    null,
    true,
    `<div class="ev-bars nb"><b>Happiness</b><i><u style="width:${Math.max(1, state.stats.Happiness)}%;background:${barCol(state.stats.Happiness)}"></u></i></div>`,
  );
}
// =================================================================================================
// 3. STOLEN ACCOUNTS
// =================================================================================================

function stolenPost(key3, kind2) {
  const [, label3, brand, noun] = socOf(key3);
  const acct3 = state.social[key3];
  const thief = acct3.stolen;
  acct3.posts++;
  acct3.postsYear++;
  const taken = Math.round(acct3.subs * (0.2 + Math.random() * 0.6));
  const shared = Math.round(taken * (0.08 + Math.random() * 0.12));
  const lostSubs = Math.min(acct3.subs, Math.round(acct3.subs * (0.03 + Math.random() * 0.07)));
  acct3.subs -= lostSubs;
  acct3.views += taken;
  acct3.viewsYear += taken;
  let cash = 0;
  if (acct3.monet) {
    const [rpmLow, rpmHigh] = SOC_RPM[socBase(key3)] || [0.5, 2];
    cash = Math.round((taken / 1000) * (rpmLow + Math.random() * (rpmHigh - rpmLow)));
    state.money += cash;
    acct3.earned = (acct3.earned || 0) + cash;
  }
  state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6));
  renderStats();
  const kindText = `${/^[AEIOU]/.test(kind2) ? "an" : "a"} ${kind2.toLowerCase()} ${noun}`;
  say(
    `I posted ${kindText} on ${thief.name}'s ${label3} account. It got ${fmtN(shared)} likes, but ${fmtN(lostSubs)} ${brand} unfollowed.`,
  );
  notice(
    pickR(["Going viral", "Blowing up", "Huge reach"]),
    `You posted ${kindText} on @${showHandle(key3)}.<br><br>It got ${fmtN(taken)} views and ${fmtN(shared)} likes${cash ? ` and made you ${usd(cash)}` : ""}.<br><br>But ${pickR([`fans can tell it isn't really ${thief.name}`, `people are asking if ${thief.name} got hacked`, `the comments are full of "this isn't ${thief.name}"`])}. You lost ${fmtN(lostSubs)} ${brand}.`,
    null,
    true,
  );
}
function stolenYear() {
  for (const key4 of Object.keys(state.social)) {
    const rec2 = state.social[key4];
    const stolen = rec2 && rec2.stolen;
    if (!stolen || state.dead || state.prison || state.age - stolen.age < 1) {
      continue;
    }
    if (!chance(stolen.big ? 0.7 : 0.45)) {
      continue;
    }
    const [, label4] = socOf(key4);
    const handle2 = showHandle(key4);
    noteBans();
    delete state.social[key4];
    state.myListings = (state.myListings || []).filter((row2) => row2.k !== key4);
    say(`${stolen.name}'s team got their ${label4} account @${handle2} back and reported me to the police.`);
    queueRoll(() =>
      notice(
        "Account recovered",
        `${stolen.name}'s team got @${handle2} back from ${label4}. They traced the sale to you and went to the police.`,
        () => arrest("account theft"),
        true,
      ),
    );
    break;
  }
}
// =================================================================================================
// 4. POSTING
// =================================================================================================

function socialPost(key5, kind3) {
  const [, label5, unit, noun2] = socOf(key5);
  const acct4 = state.social[key5];
  if (acct4.stolen) {
    return stolenPost(key5, kind3);
  }
  acct4.posts++;
  acct4.postsYear++;
  acct4.momentum = Math.min(10, acct4.momentum + 0.6);
  const realSubs = Math.max(0, acct4.subs - acct4.fake);
  const hit = chance(Math.min(0.5, 0.01 + acct4.momentum * 0.035 + (acct4.verified ? 0.05 : 0)));
  let views = hit
    ? rint(20000, 400000) * (1 + acct4.momentum) * (chance(0.2) ? rint(3, 15) : 1)
    : rint(0, 8) + realSubs * (0.05 + Math.random() * 0.55) * (1 + acct4.momentum * 0.15);
  views = Math.round(views);
  const bonus = Math.round(views * (0.02 + Math.random() * 0.06) * (1 + acct4.momentum * 0.1));
  let gainedSubs = Math.round(views * (views < 50 ? 0.3 + Math.random() * 0.7 : 0.01 + Math.random() * 0.03));
  let lostSubs2 = 0;
  if (state.washedUp) {
    gainedSubs = 0;
    lostSubs2 = Math.min(acct4.subs, rint(1000, 9000));
    acct4.subs -= lostSubs2;
    acct4.fake = Math.min(acct4.fake, acct4.subs);
  }
  acct4.subs += gainedSubs;
  acct4.views += views;
  acct4.viewsYear += views;
  socialStarCheck();
  state.stats.Happiness = clamp(state.stats.Happiness + (lostSubs2 ? -rint(2, 5) : hit ? 8 : 2));
  renderStats();
  const special = key5 === "youtube" || key5 === "tiktok";
  const phrase = special
    ? kind3 === "NaBlooLife" || kind3 === "Vlog"
      ? kind3 === "Vlog"
        ? "a vlog"
        : "a video"
      : `${/^[AEIOU]/.test(kind3) ? "an" : "a"} ${kind3.toLowerCase()} video`
    : `${/^[AEIOU]/.test(kind3) ? "an" : "a"} ${kind3.toLowerCase()} ${noun2}`;
  const tail = special && SOC_TAIL[kind3] ? SOC_TAIL[kind3]() : "";
  let moneyMade = 0;
  if (acct4.monet && views) {
    const [rpmLow2, rpmHigh2] = SOC_RPM[socBase(key5)] || [0.5, 2];
    moneyMade = Math.round((views / 1000) * (rpmLow2 + Math.random() * (rpmHigh2 - rpmLow2)));
    if (moneyMade > 0) {
      state.money += moneyMade;
      acct4.earned = (acct4.earned || 0) + moneyMade;
      renderStats();
    }
  }
  say(
    `I posted ${phrase} on ${label5}${tail.replace(/\byou\b/g, "me")}. It got ${fmtN(views)} views${moneyMade > 0 ? ` and made me ${usd(moneyMade)}` : ""}.${lostSubs2 ? ` I lost ${fmtN(lostSubs2)} ${unit}.` : ""}`,
  );
  if (lostSubs2) {
    return notice(
      "Unfollowed",
      `You posted ${phrase} on ${label5}${tail}.<br><br>Your ${noun2} got ${fmtN(views)} views, but you lost ${fmtN(lostSubs2)} ${unit}. People only followed you for basketball.`,
      null,
      true,
    );
  }
  notice(
    hit ? "Hit like & subscribe!" : "Let's go viral",
    `You posted ${phrase} on ${label5}${tail}.<br><br>Your ${noun2} got ${fmtN(views)} views and ${fmtN(bonus)} likes${gainedSubs ? `, and you earned ${fmtN(gainedSubs)} new ${unit}` : ""}.`,
    null,
    true,
  );
}
// =================================================================================================
// 5. BUYING FOLLOWERS AND GETTING BANNED
// =================================================================================================

function socialBuy(key6, count2, cost2) {
  const [, brand2, noun3] = socOf(key6);
  const acct5 = state.social[key6];
  if (state.money < cost2) {
    return notice("Not enough", `You need ${usd(cost2)} to buy ${fmtN(count2)} ${noun3}.`, null, true);
  }
  state.money -= cost2;
  renderStats();
  if (acct5.buyAge !== state.age) {
    acct5.buyAge = state.age;
    acct5.buysYear = 0;
  }
  acct5.buysYear++;
  if (!acct5.botYears.includes(state.age)) {
    acct5.botYears.push(state.age);
  }
  acct5.subs += count2;
  acct5.fake += count2;
  const risk = Math.min(0.95, 0.04 + (acct5.buysYear - 1) * 0.06 + (acct5.botYears.length - 1) * 0.12);
  if (chance(risk)) {
    acct5.banned = true;
    acct5.banAge = state.age;
    say(`${brand2} disabled my account for buying ${noun3}.`);
    return notice(
      "Account disabled",
      `${brand2} caught you using bots and disabled your account for buying ${noun3}. You'll have to appeal to get it back.`,
      null,
      true,
    );
  }
  say(`I bought ${fmtN(count2)} ${noun3} on ${brand2}.`);
  notice("Paid pals", `You bought ${fmtN(count2)} ${noun3} on ${brand2}.`, null, true);
}
// =================================================================================================
// 6. LAUNCH YEARS AND ACCOUNT ENDINGS
// =================================================================================================

const SOC_LAUNCH = {
  battlenet: 1996,
  neopets: 1999,
  xanga: 1999,
  habbo: 2000,
  runescape: 2001,
  miniclip: 2001,
  xboxlive: 2002,
  friendster: 2002,
  steam: 2003,
  toontown: 2003,
  gaiaonline: 2003,
  secondlife: 2003,
  myspace: 2003,
  wow: 2004,
  xfire: 2004,
  stardoll: 2004,
  orkut: 2004,
  flickr: 2004,
  clubpenguin: 2005,
  webkinz: 2005,
  maplestory: 2005,
  bebo: 2005,
  roblox: 2006,
  psn: 2006,
  poptropica: 2007,
  moshimonsters: 2008,
  wizard101: 2008,
  minecraft: 2009,
  leagueoflegends: 2009,
  animaljam: 2010,
  path: 2010,
  googleplus: 2011,
  vine: 2013,
  yikyak: 2013,
  musically: 2014,
  periscope: 2015,
  hotmail: 1996,
  yahoo: 1997,
  gmail: 2004,
  linkedin: 2003,
  facebook: 2004,
  youtube: 2005,
  reddit: 2005,
  twitter: 2006,
  tumblr: 2007,
  soundcloud: 2008,
  instagram: 2010,
  pinterest: 2010,
  snapchat: 2011,
  twitch: 2011,
  telegram: 2013,
  patreon: 2013,
  discord: 2015,
  onlyfans: 2016,
  tiktok: 2016,
  bereal: 2020,
  kick: 2022,
  threads: 2023,
  bluesky: 2023,
  netflix: 1997,
  hulu: 2007,
  disneyplus: 2019,
};
const socYear = () => state.birthYear + state.age;
const SOC_END = {
  bebo: 2013,
  xanga: 2013,
  toontown: 2013,
  orkut: 2014,
  friendster: 2015,
  xfire: 2015,
  vine: 2017,
  clubpenguin: 2017,
  yikyak: 2017,
  musically: 2018,
  path: 2018,
  googleplus: 2019,
  moshimonsters: 2019,
  periscope: 2021,
};
const socEnded = (key7) => !!SOC_END[socBase(key7)] && socYear() >= SOC_END[socBase(key7)];
const socLive = (key8) => socYear() >= (SOC_LAUNCH[socBase(key8)] || 0) && !socEnded(key8);
const SOC_MINLEN = {
  gmail: 6,
  yahoo: 4,
  facebook: 5,
  youtube: 3,
  reddit: 3,
  snapchat: 3,
  linkedin: 3,
  pinterest: 3,
  tumblr: 3,
  soundcloud: 3,
  patreon: 3,
  kick: 3,
  tiktok: 2,
  discord: 2,
};
const SOC_NAME_MULT = {
  roblox: 0.7,
  xboxlive: 0.6,
  minecraft: 0.5,
  steam: 0.5,
  runescape: 0.3,
  psn: 0.4,
  leagueoflegends: 0.3,
  myspace: 0.15,
  vine: 0.15,
  musically: 0.1,
  battlenet: 0.1,
  wow: 0.1,
  clubpenguin: 0.05,
  maplestory: 0.04,
  habbo: 0.03,
  neopets: 0.04,
  webkinz: 0.01,
  miniclip: 0.01,
  poptropica: 0.01,
  moshimonsters: 0.01,
  toontown: 0.02,
  wizard101: 0.02,
  animaljam: 0.02,
  xfire: 0.01,
  gaiaonline: 0.02,
  secondlife: 0.03,
  stardoll: 0.01,
  bebo: 0.02,
  friendster: 0.01,
  xanga: 0.01,
  googleplus: 0.01,
  orkut: 0.01,
  periscope: 0.03,
  path: 0.01,
  yikyak: 0.02,
  flickr: 0.03,
  gmail: 0.5,
  yahoo: 0.35,
  hotmail: 0.3,
  instagram: 1.3,
  twitter: 1.2,
  tiktok: 1.2,
  snapchat: 1,
  telegram: 0.9,
  twitch: 0.8,
  threads: 0.7,
  youtube: 0.6,
  discord: 0.6,
  kick: 0.6,
  onlyfans: 0.5,
  pinterest: 0.5,
  linkedin: 0.5,
  bluesky: 0.5,
  facebook: 0.4,
  reddit: 0.4,
  tumblr: 0.4,
  soundcloud: 0.4,
  patreon: 0.4,
  bereal: 0.3,
  netflix: 0.01,
  hulu: 0.01,
  disneyplus: 0.01,
};
// =================================================================================================
// 7. ACCOUNT NAMES AND THEIR VALUE
// =================================================================================================

const SWAT_PLAT = new Set(["instagram", "twitter", "tiktok", "snapchat", "telegram", "threads", "discord"]);
const SN = window.SOCIAL_NAMES || {
  words: "",
  bigBrands: "",
  brands: "",
};
const WORD_RANK = new Map(
  SN.words
    .split(" ")
    .filter(Boolean)
    .map((word2, rank) => [word2, rank]),
);
const WIKI_RANK = new Map(
  String(window.WIKI_WORDS || "")
    .split(" ")
    .filter(Boolean)
    .map((name3, rank2) => [name3, rank2]),
);
const wordRank = (word3) =>
  WORD_RANK.has(word3) ? WORD_RANK.get(word3) : WIKI_RANK.has(word3) ? 1500 + WIKI_RANK.get(word3) : null;
const RANK_MAX = Math.max(WORD_RANK.size, 1500 + WIKI_RANK.size);
const nameCommon = (name4) =>
  Math.max(0, Math.min(1, (8 - pwStrength(String(name4).replace(/[._ ]/g, ""))) / 7));
const nameSpammy = (name5) => pwStrength(String(name5).replace(/[._ ]/g, "")) >= 9;
const BIG_BRANDS = new Set(SN.bigBrands.split(" "));
const BRANDS = new Set(SN.brands.split(" "));
const CELEBS = new Map(
  "drake:2009:Drake:1|eminem:1999:Eminem:1|kanyewest:2004:Kanye West:1|jayz:1996:Jay-Z:1|lilwayne:2004:Lil Wayne|50cent:2003:50 Cent\n    |snoopdogg:1993:Snoop Dogg:1|kendricklamar:2011:Kendrick Lamar:1|jcole:2011:J. Cole|travisscott:2015:Travis Scott:1|postmalone:2015:Post Malone:1\n    |nickiminaj:2010:Nicki Minaj:1|cardib:2017:Cardi B|megantheestallion:2019:Megan Thee Stallion|dojacat:2019:Doja Cat|lilnasx:2019:Lil Nas X\n    |badbunny:2017:Bad Bunny:1|theweeknd:2011:The Weeknd:1|rihanna:2005:Rihanna:1|beyonce:2003:Beyonce:1|taylorswift:2006:Taylor Swift:1\n    |justinbieber:2009:Justin Bieber:1|arianagrande:2013:Ariana Grande:1|billieeilish:2017:Billie Eilish:1|selenagomez:2008:Selena Gomez:1\n    |ladygaga:2008:Lady Gaga:1|katyperry:2008:Katy Perry|brunomars:2010:Bruno Mars|edsheeran:2011:Ed Sheeran:1|harrystyles:2012:Harry Styles:1\n    |dualipa:2017:Dua Lipa|oliviarodrigo:2021:Olivia Rodrigo|sza:2017:SZA|mileycyrus:2006:Miley Cyrus|shakira:2001:Shakira|adele:2008:Adele:1\n    |bts:2017:BTS:1|blackpink:2016:BLACKPINK:1|sabrinacarpenter:2024:Sabrina Carpenter|iceSpice:2023:Ice Spice|21savage:2016:21 Savage\n    |zendaya:2010:Zendaya:1|tomholland:2016:Tom Holland|timotheechalamet:2017:Timothee Chalamet|margotrobbie:2013:Margot Robbie\n    |therock:2001:The Rock:1|kevinhart:2010:Kevin Hart|leonardodicaprio:1997:Leonardo DiCaprio:1|bradpitt:1995:Brad Pitt|tomcruise:1986:Tom Cruise\n    |willsmith:1996:Will Smith:1|keanureeves:1999:Keanu Reeves|ryanreynolds:2016:Ryan Reynolds|jenniferlawrence:2012:Jennifer Lawrence\n    |scarlettjohansson:2004:Scarlett Johansson|chrishemsworth:2011:Chris Hemsworth|sydneysweeney:2022:Sydney Sweeney|mrbeast:2018:MrBeast:1\n    |pewdiepie:2012:PewDiePie:1|kimkardashian:2007:Kim Kardashian:1|kyliejenner:2014:Kylie Jenner:1|khaby:2020:Khaby Lame|ishowspeed:2022:IShowSpeed\n    |kaicenat:2023:Kai Cenat|tomhanks:1995:Tom Hanks:1|denzelwashington:1995:Denzel Washington|morganfreeman:1995:Morgan Freeman\n    |samuelljackson:1997:Samuel L. Jackson|robertdowneyjr:2008:Robert Downey Jr.:1|chrisevans:2011:Chris Evans|vindiesel:2001:Vin Diesel:1\n    |jasonmomoa:2018:Jason Momoa|gal_gadot:2017:Gal Gadot|emmawatson:2001:Emma Watson:1|angelinajolie:1999:Angelina Jolie:1|jackiechan:1998:Jackie Chan:1\n    |jennifer_aniston:1995:Jennifer Aniston|sandrabullock:1995:Sandra Bullock|johnnydepp:2003:Johnny Depp:1|pedropascal:2023:Pedro Pascal\n    |jennaortega:2022:Jenna Ortega|florencepugh:2022:Florence Pugh|austinbutler:2022:Austin Butler|ryangosling:2011:Ryan Gosling"
    .split("|")
    .map((line) => {
      const [word4, rank3, name6, extra2] = line.trim().split(":");
      return [
        word4.toLowerCase(),
        {
          year: +rank3,
          name: name6,
          big: !!extra2,
        },
      ];
    }),
);
const celebOf = (name7) => {
  const celeb = CELEBS.get(String(name7 || "").toLowerCase());
  if (celeb && socYear() >= celeb.year) {
    return celeb;
  } else {
    return null;
  }
};
function nameValue(handle3, key9) {
  key9 = socBase(key9);
  const len = (handle3 = String(handle3 || "").toLowerCase()).length;
  const letters = /^[a-z]+$/.test(handle3);
  const alnum = /^[a-z0-9]+$/.test(handle3);
  const digits = /^[0-9]+$/.test(handle3);
  if (SOC_END[key9] && socYear() >= SOC_END[key9]) {
    return 0;
  }
  if (key9 === "roblox" && /[ .]/.test(handle3)) {
    const year2 = socYear();
    if (year2 < 2007) {
      return 40;
    }
    const spaced = handle3.includes(" ");
    const base2 = spaced ? 4000 : 2500;
    const ageFactor = Math.min(1, (year2 - 2007) / 19);
    return Math.round(
      (spaced ? 300 : 200) +
        (base2 - (spaced ? 300 : 200)) *
          ageFactor *
          (year2 > 2026 ? 1 + (year2 - 2026) * 0.06 : 1) *
          (len <= 6 ? 1.4 : 1),
    );
  }
  if (!len || !alnum) {
    if (/^[a-z]{2,8}[._][a-z]{2,8}$/.test(handle3) && wordRank(handle3.replace(/[._]/, "")) != null) {
      return 150;
    } else {
      return 0;
    }
  }
  let value = 0;
  const celebHit = celebOf(handle3);
  if (celebHit) {
    value = celebHit.big ? 400000 : 150000;
  }
  if (BIG_BRANDS.has(handle3)) {
    value = 400000 + (handle3.length <= 5 ? 200000 : 0);
  } else if (BRANDS.has(handle3)) {
    value = 100000 + Math.max(0, 8 - len) * 25000;
  }
  if (len === 1) {
    value = Math.max(value, letters ? 400000 : 150000);
  } else if (len === 2) {
    value = Math.max(value, letters ? 80000 : 25000);
  } else if (len === 3) {
    value = Math.max(value, letters ? 15000 : digits ? 5000 : 3000);
  } else if (len === 4) {
    value = Math.max(value, letters ? 1500 : digits ? 800 : 0);
  }
  const ranked = letters
    ? (wordRank(handle3) ?? (len >= 4 && len <= 9 && nameCommon(handle3) > 0.55 ? 2500 : null))
    : null;
  if (ranked != null) {
    value = Math.max(value, (25000 / Math.pow(1 + ranked / 400, 0.95)) * (len <= 5 ? 1.3 : 1));
  }
  if (letters && len <= 12) {
    value = Math.max(value, 160 - len * 10);
  }
  const common = nameCommon(handle3);
  if (len <= 10 && common > 0.4) {
    value = Math.max(value, Math.round(common * common * 900));
  }
  if (nameSpammy(handle3)) {
    value = Math.min(value, 5);
  } else if (common < 0.1 && !celebHit && !BIG_BRANDS.has(handle3) && !BRANDS.has(handle3)) {
    value *= 0.3;
  }
  if (key9 === "discord") {
    const known = wordRank(handle3) != null || BIG_BRANDS.has(handle3) || BRANDS.has(handle3) || celebHit;
    return Math.round(
      Math.max(len <= 2 ? 0 : known ? value * 0.6 : value * 0.15, dcNameBase(handle3)) * dcYearMult(),
    );
  }
  const age2 = Math.max(0, socYear() - (SOC_LAUNCH[key9] || 2004));
  return Math.round(value * (SOC_NAME_MULT[key9] || 0.5) * Math.min(1.2, 0.25 + age2 * 0.1));
}
function dcNameBase(name8) {
  const len2 = name8.length;
  const letters2 = /^[a-z]+$/.test(name8);
  const digits2 = /^[0-9]+$/.test(name8);
  if (len2 === 2) {
    if (letters2) {
      return 7500;
    } else {
      return 5000;
    }
  } else if (len2 === 3) {
    if (digits2) {
      return 100000;
    } else if (letters2) {
      return 20000;
    } else {
      return 6000;
    }
  } else if (len2 === 4) {
    if (letters2) {
      return 2500;
    } else if (digits2) {
      return 1500;
    } else {
      return 0;
    }
  } else {
    return 0;
  }
}
const dcYearMult = () => {
  const year3 = socYear();
  if (year3 < 2023) {
    return 0.03;
  } else if (year3 === 2023) {
    return 0.5;
  } else if (year3 === 2024) {
    return 0.8;
  } else {
    return 1 + (year3 - 2025) * 0.12;
  }
};
function nameTaken(handle4, key10) {
  key10 = socBase(key10);
  handle4 = String(handle4 || "").toLowerCase();
  if (key10 === "discord" && socYear() < 2023) {
    return 0;
  }
  const value2 = nameValue(handle4, key10);
  const wait =
    Math.max(0, socYear() - (key10 === "discord" ? 2023 : SOC_LAUNCH[key10] || 2004)) +
    (key10 === "discord" ? 5 : 0);
  const celeb2 = CELEBS.get(handle4);
  if (celeb2) {
    if (socYear() >= celeb2.year) {
      return 0.99;
    } else {
      return 0.03;
    }
  }
  if (handle4.length <= 2) {
    if (wait >= 1) {
      return 0.995;
    } else {
      return 0.6;
    }
  }
  if (handle4.length === 3) {
    return Math.min(0.99, 0.35 + wait * 0.3);
  }
  const famous =
    BIG_BRANDS.has(handle4) || BRANDS.has(handle4)
      ? 1
      : wordRank(handle4) != null
        ? 1 - wordRank(handle4) / RANK_MAX
        : -1;
  if (nameSpammy(handle4)) {
    return 0.02;
  }
  if (famous >= 0) {
    return Math.min(0.99, 0.04 + wait * (0.08 + famous * 0.22) + (value2 >= 10000 ? wait * 0.1 : 0));
  }
  const common2 = nameCommon(handle4);
  if (common2 > 0.2) {
    return Math.min(0.98, 0.04 + wait * (0.04 + common2 * 0.22 * common2));
  } else if (value2 < 1000) {
    return 0.04 + Math.min(0.2, wait * 0.01);
  } else {
    return Math.min(0.98, 0.04 + ((wait + 1) / 6) * (0.3 + Math.min(1, value2 / 50000) * 0.7));
  }
}
// =================================================================================================
// 8. HANDLES
// =================================================================================================

const cleanHandle = (raw) =>
  String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 15);
const cleanFor = (key11, text2) =>
  socBase(key11) !== "roblox"
    ? cleanHandle(text2)
    : socYear() < 2007
      ? String(text2 || "")
          .toLowerCase()
          .replace(/[^a-z0-9._ ]/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 15)
      : String(text2 || "")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "")
          .slice(0, 15);
const junkHandle = () => `user${rint(1000000, 9999999)}`;
function handleOf(key12) {
  const rec3 = state.social[key12];
  if (!rec3) {
    return "";
  }
  if (!rec3.handle) {
    const handle5 = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
    rec3.handle =
      handle5.length >= (SOC_MINLEN[socBase(key12)] || 1) && !chance(nameTaken(handle5, key12))
        ? handle5
        : `${handle5}${rint(1, 9999)}`;
  }
  if (rec3.hSeen && rec3.hSeen !== rec3.handle) {
    (rec3.pastH ||= []).push(rec3.hSeen);
    rec3.pastH = rec3.pastH.filter((old) => old !== rec3.handle).slice(-10);
  }
  rec3.hSeen = rec3.handle;
  return rec3.handle;
}
const disabledTxt = (key13) => {
  const list = pastHandles(key13);
  if (list.length) {
    return `Disabled · was @${list[list.length - 1]}`;
  } else {
    return "Disabled";
  }
};
const pastHandles = (key14) => {
  const rec4 = state.social[key14];
  handleOf(key14);
  return [
    ...new Set(
      [...(rec4.pastH || []), rec4.lostHandle, rec4.hackHandle].filter(
        (past) => past && past !== rec4.handle,
      ),
    ),
  ];
};
const dcTagged = (key15) => socBase(key15) === "discord" && socYear() < 2023;
const showHandle = (key16) => {
  const rec5 = state.social[key16];
  if (!rec5) {
    return "";
  }
  const handle6 = handleOf(key16);
  if (dcTagged(key16)) {
    return `${handle6}#${(rec5.disc ||= String(rint(1, 9999)).padStart(4, "0"))}`;
  } else {
    return handle6;
  }
};
// =================================================================================================
// 9. PASSWORDS
// =================================================================================================

const valueWord = (value3) =>
  value3 >= 100000 ? "extremely rare" : value3 >= 10000 ? "very rare" : value3 >= 1000 ? "rare" : "common";
const usualPw = () =>
  (state.usualPw ||= `${String(state.first || "user")
    .toLowerCase()
    .replace(
      /[^a-z]/g,
      "",
    )}${pickR([String(state.birthYear).slice(2), String(state.birthYear), "123", "1234", "!"])}`);
const uniquePw = () =>
  Array.from(
    {
      length: 12,
    },
    () => "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!#$%"[rint(0, 58)],
  ).join("");
const acctMade = (key17) => socYear() - (key17.years || 0);
const pwScoreCache = {};
function pwStrength(pw2) {
  pw2 = String(pw2 || "");
  if (pwScoreCache[pw2] != null) {
    return pwScoreCache[pw2];
  }
  let score = Math.min(20, pw2.length);
  try {
    if (window.zxcvbn) {
      score = zxcvbn(pw2).guesses_log10;
    }
  } catch {}
  return (pwScoreCache[pw2] = score);
}
function pwOf(key18) {
  const rec6 = state.social[key18];
  if (!rec6.pw) {
    rec6.pw = chance(0.5) ? usualPw() : uniquePw();
    rec6.pwY = acctMade(rec6);
  }
  return rec6.pw;
}
function setPw(key19, pw3) {
  const rec7 = state.social[key19];
  const old2 = pwOf(key19);
  (rec7.pwHist ||= []).push({
    pw: old2,
    from: rec7.pwY ?? acctMade(rec7),
    until: socYear(),
  });
  rec7.pwHist = rec7.pwHist.slice(-8);
  rec7.pw = pw3;
  rec7.pwY = socYear();
}
function pwAt(key20, when) {
  const rec8 = state.social[key20];
  const current = pwOf(key20);
  if ((rec8.pwY ?? 0) <= when) {
    return current;
  }
  const past2 = (rec8.pwHist || []).find((h) => h.from <= when && when < h.until);
  if (past2) {
    return past2.pw;
  } else {
    return current;
  }
}
const pwUses = (pw4) => Object.keys(state.social).filter((key21) => state.social[key21].pw === pw4);
const emailPwOf = (mail2) => {
  if (!mail2.pw) {
    mail2.pw = chance(0.5) ? usualPw() : uniquePw();
    mail2.pwY = mail2.made || socYear();
  }
  return mail2.pw;
};
const mailPwUses = (pw5) => (state.emails || []).filter((mail3) => emailPwOf(mail3) === pw5);
const pwReuse = (pw6, except) =>
  pwUses(pw6).filter((p) => p !== except).length +
  mailPwUses(pw6).filter((q) => q !== except).length +
  (except !== "bank" && bankPwOf() === pw6 ? 1 : 0);
const bankPwOf = () => {
  if (!state.bankPw) {
    state.bankPw = chance(0.5) ? usualPw() : uniquePw();
    state.bankPwY = socYear();
  }
  return state.bankPw;
};
const escAttr = (text3) =>
  String(text3).replace(
    /[&"<>]/g,
    (ch) =>
      ({
        "&": "&amp;",
        '"': "&quot;",
        "<": "&lt;",
        ">": "&gt;",
      })[ch],
  );
// =================================================================================================
// 10. SIGNING UP WITH A PASSWORD
// =================================================================================================

function signUpWithPw(key22, pw7, done, after) {
  if (socBase(key22) === "roblox" && rbxEraPage(done)) {
    return;
  }
  if (socBase(key22) === "xboxlive" && xblEraPage(key22, done, after)) {
    return;
  }
  if (socBase(key22) === "discord" && dcEraPage(key22, done, after)) {
    return;
  }
  if (socBase(key22) === "youtube" && ytEraPage(key22, done, after)) {
    return;
  }
  const next = (handle2) =>
    pwCard(pw7, (value) => {
      socialSignup(key22, done, handle2);
      const rec = state.social[key22];
      if (rec) {
        rec.pw = value;
        rec.pwY = socYear();
      }
      if (after) {
        after();
      }
    });
  if (notSocial(key22)) {
    return next();
  }
  const handle = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
  const owner = npcOwner(socBase(key22), handle);
  handleCard(
    key22,
    pw7,
    handle.length >= (SOC_MINLEN[socBase(key22)] || 1) && (!owner || owner.sold)
      ? handle
      : `${handle.slice(0, 11)}${rint(1, 9999)}`,
    next,
  );
}
const RBX06_CSS =
  '<style>\n    .rb06{background:#fff;color:#000;font-family:"Comic Sans MS","Comic Neue","Chalkboard SE",cursive;padding:0 0 14px;min-height:100%}\n    .rb06 .bn{display:block;width:100%;height:auto;border-bottom:1px solid #000}\n    .rb06 .pg{padding:10px 16px 0}\n    .rb06 h3{font-size:17px;font-weight:700;letter-spacing:1.5px;margin:6px 0 14px}\n    .rb06 h4{font-size:13.5px;font-weight:700;margin:14px 0 8px}\n    .rb06 .f{display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:12.5px;margin:0 0 6px}\n    .rb06 .f input,.rb06 .f select{width:58%;height:24px;border:1px solid #7a7a7a;border-radius:2px;font:13px Tahoma,Verdana,sans-serif;padding:0 4px;background:#fff;color:#000}\n    .rb06 .hint{font-style:italic;font-size:11.5px;margin:4px 0 0;color:#000}\n    .rb06 .warn{font-size:11px;color:#b00;margin-top:3px;min-height:13px}\n    .rb06 .reg{display:block;margin:16px auto 8px;width:62%;padding:7px 0;background:#f5ca2c;border:2px solid #7a7a7a;font:inherit;font-size:21px;color:#000;cursor:pointer}\n    .rb06 .reg:active{background:#e0b51a}\n    .rb06 .side{background:#ddd;margin:14px 16px 0;padding:10px 12px;font-family:"Comic Sans MS","Comic Neue",cursive;font-size:11.5px;line-height:1.45}\n    .rb06 .side b{display:block;font-size:14px;letter-spacing:1px;margin-bottom:4px}\n    .rb06 a{color:#00e;text-decoration:underline;cursor:pointer}\n    .rb06 .ft{border-top:1px solid #999;margin:14px 16px 0;padding-top:6px;font:10px Verdana,Tahoma,sans-serif;text-align:center;line-height:1.5}\n  </style>';
// =================================================================================================
// 11. SAVED PASSWORDS AND AUTOFILL
// =================================================================================================

const savedPws = () => {
  const saved = new Map();
  const add = (key, pw) => {
    if (key) {
      (saved.get(key) || saved.set(key, []).get(key)).push(pw);
    }
  };
  for (const label in state.social) {
    const rec2 = state.social[label];
    if (!rec2.stranger && rec2.pw) {
      add(rec2.pw, socOf(label) ? socOf(label)[1] : label);
    }
  }
  (state.emails || []).forEach((mail) => add(mail.pw, mail.addr.split("@")[1]));
  if (state.bankPw) {
    add(state.bankPw, bankFor());
  }
  if (!saved.size) {
    add(usualPw(), "your usual password");
  }
  return [...saved.entries()].map(([pw2, seen]) => ({
    pw: pw2,
    where: [...new Set(seen)],
  }));
};
function pwAutofill(input, list, maxLen = 99) {
  const wrap = input.parentElement;
  wrap.style.position = "relative";
  const box = document.createElement("div");
  box.style.cssText =
    "position:absolute;z-index:20;background:#fff;border:1px solid #7f9db9;box-shadow:2px 2px 3px rgba(0,0,0,.3);box-sizing:border-box;font:11px Tahoma,Verdana,sans-serif;color:#000;display:none;text-align:left;max-height:150px;overflow:auto";
  wrap.append(box);
  const show = () => {
    const saved2 = savedPws();
    if (saved2.length) {
      box.innerHTML = saved2
        .map((item, index) => {
          const ok = item.pw.length <= maxLen && !/\s/.test(item.pw);
          return `<div data-i="${index}" style="padding:3px 6px;cursor:${ok ? "default" : "not-allowed"};${ok ? "" : "color:#999;"}border-bottom:1px solid #eef"><b style="font-weight:700">${escAttr(item.pw)}</b><div style="color:${ok ? "#555" : "#aaa"};font-size:10px">${escAttr(item.where.slice(0, 3).join(", "))}${item.where.length > 3 ? "…" : ""}${ok ? "" : " · too long for this site"}</div></div>`;
        })
        .join("");
      box.querySelectorAll("[data-i]").forEach((row) => {
        const entry = saved2[+row.dataset.i];
        const fits = entry.pw.length <= maxLen && !/\s/.test(entry.pw);
        row.onmouseenter = () => {
          if (fits) {
            row.style.background = "#316ac5";
            row.style.color = "#fff";
          }
        };
        row.onmouseleave = () => {
          row.style.background = "";
          row.style.color = fits ? "" : "#999";
        };
        row.onmousedown = (ev) => {
          ev.preventDefault();
          if (fits) {
            list.forEach((el) => {
              el.value = entry.pw;
              el.dispatchEvent(new Event("input"));
            });
            box.style.display = "none";
            play("choice");
          }
        };
      });
      Object.assign(box.style, {
        left: `${input.offsetLeft}px`,
        top: `${input.offsetTop + input.offsetHeight}px`,
        width: `${Math.max(150, input.offsetWidth)}px`,
      });
      box.style.display = "";
    }
  };
  input.addEventListener("focus", show);
  input.addEventListener("click", show);
  input.addEventListener("blur", () =>
    setTimeout(() => {
      box.style.display = "none";
    }, 120),
  );
}
// =================================================================================================
// 12. OLD XBOX LIVE PAGES
// =================================================================================================

const xblNewKey = () => {
  if (!state.social.xboxlive) {
    return "xboxlive";
  }
  let suffix = 2;
  while (state.social[`xboxlive~${suffix}`]) {
    suffix++;
  }
  return `xboxlive~${suffix}`;
};
function xblEraPage(key, email, done) {
  const year = socYear();
  if (year >= 2003 && year <= 2007) {
    xbox2003Home(key, email, done);
    return true;
  } else if (year === 2008 || year === 2009) {
    xbox2009Home(key, email, done);
    return true;
  } else {
    return (year === 2010 || year === 2011) && (xbox2011Home(key, email, done), true);
  }
}
// =================================================================================================
// 13. OLD DISCORD PAGES
// =================================================================================================

const dcNewKey = () => {
  if (!state.social.discord) {
    return "discord";
  }
  let suffix2 = 2;
  while (state.social[`discord~${suffix2}`]) {
    suffix2++;
  }
  return `discord~${suffix2}`;
};
function dcEraPage(key, email, done) {
  if (socYear() === 2015) {
    dc2015Home(key, email, done);
    return true;
  } else if (socYear() === 2016) {
    dc2016Home(key, email, done);
    return true;
  } else if (socYear() >= 2017 && socYear() <= 2019) {
    dc2019Auth(key, email, done, "up");
    return true;
  } else {
    return socYear() >= 2021 && (dc2021Home(key, email, done), true);
  }
}
// =================================================================================================
// 14. DISCORD 2015 PAGES
// =================================================================================================

const DC15_CSS =
  "<style>\n    @font-face{font-family:'Whitney15';font-weight:300;src:url(social/discord/whitney300.woff) format('woff')}\n    @font-face{font-family:'Whitney15';font-weight:500;src:url(social/discord/whitney500.woff) format('woff')}\n    @font-face{font-family:'Whitney15';font-weight:600;src:url(social/discord/whitney600.woff) format('woff')}\n    @font-face{font-family:'Reenie15';src:url(social/discord/reenie.woff) format('woff')}\n    .dc15{background:#2e3136;color:#fff;font-family:'Whitney15','Helvetica Neue',Helvetica,Arial,sans-serif;min-height:100%;overflow:hidden}\n    .dc15 .d5hero{background:#1e2124 url(social/discord/2015-bg.jpg) center/cover no-repeat;padding:0 16px 10px;position:relative}\n    .dc15 .d5nav{display:flex;align-items:center;height:62px}\n    .dc15 .d5logo{width:108px;height:30px;background:url(social/discord/2015-logo.png) center/contain no-repeat}\n    .dc15 .d5soc{margin-left:auto;display:flex;align-items:center;gap:14px;font-size:14px}\n    .dc15 .d5soc a{color:#fff;cursor:pointer}\n    .dc15 .d5soc i{display:block;width:16px;height:16px;background:center/contain no-repeat;cursor:pointer}\n    .dc15 .d5soc .d5tw{background-image:url(social/discord/2015-twitter.svg)}\n    .dc15 .d5soc .d5fb{background-image:url(social/discord/2015-facebook.svg)}\n    .dc15 .d5soc b{width:4px;height:4px;border-radius:50%;background:#fff;opacity:.6}\n    .dc15 h1{font-weight:300;font-size:26px;line-height:36px;margin:14px 0 0;padding-bottom:12px}\n    .dc15 .d5hero p{font-weight:300;font-size:15px;line-height:21px;color:#ebebeb;margin:0 0 14px}\n    .dc15 .d5fb2{position:relative;margin:24px 0 58px;width:250px;max-width:100%;height:50px;display:flex;border-radius:25px}\n    .dc15 .d5fld{display:none;flex-grow:1;min-width:0;border:0;border-radius:25px;padding:0 70px 0 22px;font:500 16px 'Whitney15','Helvetica Neue',Arial,sans-serif;color:#99aab5;outline:none;background:#fff}\n    .dc15 .d5fld::placeholder{color:#bdc8cf}\n    .dc15 .d5btn{position:absolute;top:0;right:0;bottom:0;width:250px;height:50px;border:0;padding:0;border-radius:25px;background:#43b581;color:#fff;cursor:pointer;overflow:hidden;\n      text-transform:uppercase;white-space:nowrap;font:600 15px 'Whitney15','Helvetica Neue',Arial,sans-serif;outline:none;transition:350ms cubic-bezier(.25,.25,.315,1.35)}\n    .dc15 .d5btn span{position:absolute;top:4px;left:4px;right:4px;line-height:42px;border-radius:21px;background:#43b581;transition:background-color 350ms}\n    .dc15 .d5btn:active,.dc15 .d5btn:active span{background-color:#3ca374}\n    .dc15 .d5btn::after{content:'';position:absolute;top:0;left:-60px;width:60px;height:50px;background:url(social/discord/2015-go.svg) center/24px auto no-repeat;transition:350ms cubic-bezier(.25,.25,.315,1.35)}\n    .dc15 .d5fb2.d5open .d5fld{display:block}\n    .dc15 .d5fb2.d5open .d5btn{width:60px;text-indent:60px;background:#fff}\n    .dc15 .d5fb2.d5open .d5btn::after{left:0}\n    .dc15 .d5arw{position:absolute;left:150px;bottom:-46px;width:170px;text-align:center;font:22px/22px 'Reenie15','Comic Sans MS',cursive;color:#ebebeb}\n    .dc15 .d5arw::before{content:'';position:absolute;left:-58px;bottom:6px;width:72px;height:30px;background:url(social/discord/2015-arrow.svg) 0 0/72px 30px no-repeat}\n    .dc15 .d5arw.d5err{color:#f8a3a3;padding-left:10px}\n    .dc15 .d5arw.d5err::before{background-image:url(social/discord/2015-arrow-err.svg)}\n    .dc15 .d5art{position:relative;height:0;padding-bottom:58%;margin:0 -16px 0 0}\n    .dc15 .d5art .d5dt{position:absolute;inset:0 0 0 0;background:url(social/discord/2015-desktop.png) left top/auto 100% no-repeat}\n    .dc15 .d5art .d5an{position:absolute;right:4%;bottom:-6%;width:24%;height:88%;background:url(social/discord/2015-android.png) center bottom/contain no-repeat}\n    .dc15 .d5ft{background:#282b30;padding:18px 16px 20px;text-align:center;font-size:13px;color:#8a8e94}\n    .dc15 .d5ft div{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 16px;margin-top:10px}\n    .dc15 .d5ft a{color:#b9bbbe;cursor:pointer}\n    .dc15 .d5cl{background:#1e2124 url(social/discord/2015-bg.jpg) center/cover no-repeat;padding:0 16px 40px;min-height:430px}\n    .dc15 .d5box{background:#fff;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.4);padding:26px 22px 22px;color:#737f8d;max-width:420px;margin:30px auto 0}\n    .dc15 .d5box h2{font:600 19px 'Whitney15','Helvetica Neue',Arial,sans-serif;color:#4f545c;text-transform:uppercase;letter-spacing:.3px;margin:0 0 6px;text-align:center}\n    .dc15 .d5box .d5sub{text-align:center;font-size:14px;color:#99aab5;margin:0 0 18px;line-height:1.4}\n    .dc15 .d5box label{display:block;font:600 12px 'Whitney15','Helvetica Neue',Arial,sans-serif;text-transform:uppercase;color:#87909c;letter-spacing:.4px;margin:14px 0 6px}\n    .dc15 .d5box input,.dc15 .d5box select{display:block;width:100%;height:40px;box-sizing:border-box;border:1px solid #d9d9d9;border-radius:3px;background:#fafafa;padding:0 10px;\n      font:500 15px 'Whitney15','Helvetica Neue',Arial,sans-serif;color:#4f545c;outline:none}\n    .dc15 .d5box input:focus,.dc15 .d5box select:focus{border-color:#7289da}\n    .dc15 .d5go{display:block;width:100%;height:44px;margin-top:20px;border:0;border-radius:3px;background:#7289da;color:#fff;font:600 15px 'Whitney15','Helvetica Neue',Arial,sans-serif;cursor:pointer}\n    .dc15 .d5go:active{background:#677bc4}\n    .dc15 .d5w{color:#f04747;font-size:13px;min-height:16px;margin-top:10px;text-align:center}\n    .dc15 .d5alt{text-align:center;font-size:14px;margin-top:12px;color:#99aab5}\n    .dc15 .d5alt a{color:#7289da;cursor:pointer}\n  </style>";
const DC15_FOOT =
  '<div class="d5ft">Discord &copy; 2015 All Rights Reserved<div><a>Help</a><a>Blog</a><a>Download</a><a>Privacy</a><a>Contact</a></div></div>';
function dc2015Head() {
  return '<div class="d5nav"><div class="d5logo" id="d5home"></div><div class="d5soc"><a id="d5li">Login</a><b></b><i class="d5tw"></i><i class="d5fb"></i></div></div>';
}
function dc2015Wire(key, email, done) {
  const byId = (id) => document.getElementById(id);
  byId("d5home").onclick = () => {
    play("choice");
    dc2015Home(key, email, done);
  };
  byId("d5li").onclick = () => {
    play("choice");
    dc2015Auth(key, email, done, "in");
  };
}
function dc2015Home(key, email, done) {
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${DC15_CSS}<div class="dc15"><div class="d5hero">${dc2015Head()}\n      <h1>It's time to ditch Skype and TeamSpeak. Discord is here.</h1>\n      <p>All-in-one voice and text chat for gamers that&rsquo;s free, secure, and works on both your desktop and phone. Stop paying for TeamSpeak servers and hassling with Skype. Simplify your life.</p>\n      <p>You'll never go back.</p>\n      <form class="d5fb2" id="d5f" onsubmit="return false"><input class="d5fld" id="d5u" placeholder="enter a username" maxlength="32" autocomplete="off" spellcheck="false">\n        <button class="d5btn" id="d5b" type="submit"><span>Try Discord now, it's free</span></button>\n        <span class="d5arw" id="d5a">no download<br>required</span></form>\n      <div class="d5art"><div class="d5dt"></div><div class="d5an"></div></div></div>${DC15_FOOT}</div>`;
  sList.scrollTop = 0;
  dc2015Wire(key, email, done);
  const byId = (id) => document.getElementById(id);
  const emailField = byId("d5f");
  const userField = byId("d5u");
  const alertBox = byId("d5a");
  const showErr = (msg) => {
    alertBox.className = "d5arw d5err";
    alertBox.textContent = msg;
  };
  byId("d5b").onclick = () => {
    play("choice");
    if (!emailField.classList.contains("d5open")) {
      emailField.classList.add("d5open");
      setTimeout(() => userField.focus(), 50);
      return;
    }
    const user = String(userField.value || "")
      .trim()
      .replace(/\s+/g, " ");
    if (user.length < 2) {
      return showErr("must be between 2 and 32 characters");
    } else if (isBadName(user)) {
      return showErr("that username isn't allowed");
    } else {
      dc2015Auth(key, email, done, "up", user);
      return;
    }
  };
  screen.classList.add("open");
}
function dc2015Auth(key, email, done, mode, handle) {
  const emails = (state.emails || []).filter((mail) => !mail.hacked);
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => dc2015Home(key, email, done);
  const html = emails
    .map((mail) => `<option${mail.addr === email ? " selected" : ""}>${escAttr(mail.addr)}</option>`)
    .join("");
  sList.innerHTML = `${DC15_CSS}<div class="dc15"><div class="d5cl">${dc2015Head()}<div class="d5box">${mode === "in" ? `<h2>Welcome back!</h2><div class="d5sub">We're so excited to see you again!</div>\n        <label>Email</label><select id="d5e">${html}</select>\n        <label>Password</label><input type="password" id="d5p" maxlength="128" autocomplete="off">\n        <button class="d5go" id="d5in">Login</button><div class="d5w" id="d5w"></div>\n        <div class="d5alt">Need an account? <a id="d5up">Register</a></div>` : `<h2>Claim your account</h2><div class="d5sub">Hey <b style="color:#4f545c">${escAttr(handle)}</b>! Add an email and password so you never lose your account.</div>\n        <label>Email</label><select id="d5e">${html}</select>\n        <label>Password</label><input type="password" id="d5p" maxlength="128" autocomplete="off">\n        <button class="d5go" id="d5go">Claim Account</button><div class="d5w" id="d5w"></div>\n        <div class="d5alt">Already have an account? <a id="d5bk">Login</a></div>`}</div></div>${DC15_FOOT}</div>`;
  sList.scrollTop = 0;
  dc2015Wire(key, email, done);
  const byId = (id) => document.getElementById(id);
  const heading = byId("d5w");
  if (!emails.length) {
    heading.textContent = "You need an email address first.";
  }
  pwAutofill(byId("d5p"), [byId("d5p")], 128);
  if (mode === "in") {
    byId("d5up").onclick = () => {
      play("choice");
      dc2015Home(key, email, done);
    };
    byId("d5in").onclick = () => {
      play("choice");
      heading.textContent = "";
      const typedEmail = byId("d5e").value;
      const typedPw = byId("d5p").value;
      const found = Object.keys(state.social).find(
        (k) => socBase(k) === "discord" && !state.social[k].stranger && state.social[k].email === typedEmail,
      );
      if (found && pwOf(found) === typedPw) {
        if (state.social[found].banned) {
          heading.textContent = "This account has been disabled.";
        } else {
          openSocialAccount(found);
        }
      } else {
        heading.textContent = "Email or password is invalid.";
      }
    };
    return screen.classList.add("open");
  }
  byId("d5bk").onclick = () => {
    play("choice");
    dc2015Auth(key, email, done, "in");
  };
  byId("d5go").onclick = () => {
    play("choice");
    heading.textContent = "";
    const typed = byId("d5e").value;
    const pwVal = byId("d5p").value;
    if (!typed) {
      heading.textContent = "You need an email address first.";
      return;
    }
    if (pwVal.length < 6) {
      heading.textContent = "Password must be at least 6 characters.";
      return;
    }
    socialSignup(key, typed, handle);
    const rec = state.social[key];
    if (rec) {
      rec.pw = pwVal;
      rec.pwY = socYear();
      rec.handle = handle;
    }
    if (done) {
      done();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 15. DISCORD 2016 PAGES
// =================================================================================================

const DC16_CSS =
  "<style>\n    @font-face{font-family:'Whitney16';font-weight:300;src:url(social/discord/whitney300.woff) format('woff')}\n    @font-face{font-family:'Whitney16';font-weight:500;src:url(social/discord/whitney500.woff) format('woff')}\n    @font-face{font-family:'Whitney16';font-weight:600;src:url(social/discord/whitney600.woff) format('woff')}\n    @keyframes d6float{from{transform:translate3d(0,-4px,0)}to{transform:translate3d(0,4px,0)}}\n    @keyframes d6fade{from{opacity:0}to{opacity:1}}\n    .dc16{background:#7289da;color:#fff;font-family:'Whitney16','Helvetica Neue',Helvetica,Arial,sans-serif;min-height:100%;overflow:hidden}\n    .dc16 .d6hd{display:flex;align-items:center;height:60px;padding:0 14px;background:#7289da;box-sizing:border-box}\n    .dc16 .d6logo{width:110px;height:30px;background:url(social/discord/2016-logo.svg) left center/contain no-repeat;cursor:pointer}\n    .dc16 .d6so{margin-left:auto;display:flex;align-items:center;gap:12px}\n    .dc16 .d6so i{display:block;width:16px;height:16px;background:center/contain no-repeat;opacity:.8}\n    .dc16 .d6so .d6tw{background-image:url(social/discord/2016-twitter.svg)}\n    .dc16 .d6so .d6fb{background-image:url(social/discord/2016-facebook.svg)}\n    .dc16 .d6so .d6ig{background-image:url(social/discord/2016-instagram.svg)}\n    .dc16 .d6li{color:#fff;opacity:.8;border:2px solid rgba(255,255,255,.8);border-radius:20px;padding:3px 14px 4px;font-size:14px;cursor:pointer}\n    .dc16 .d6li:active{opacity:1}\n    .dc16 .d6hero{text-align:center;padding:26px 16px 0}\n    .dc16 h1{font-weight:600;font-size:28px;line-height:120%;margin:0 0 14px}\n    .dc16 .d6blurb{font-size:15px;line-height:1.5;opacity:.9;margin:0 auto 24px;max-width:710px}\n    .dc16 .d6bt{display:flex;flex-direction:column;align-items:center;gap:14px;animation:d6fade .5s ease both}\n    .dc16 .d6dl{display:flex;align-items:center;justify-content:center;width:250px;height:45px;background:#fff;color:#7289da;border-radius:3px;font-weight:600;font-size:15px;\n      box-shadow:0 2px 6px 0 rgba(0,0,0,.2);cursor:pointer;transition:all .3s cubic-bezier(.25,.25,.315,1.35)}\n    .dc16 .d6dl:active,.dc16 .d6btn:active{box-shadow:none;transform:translateY(1px)}\n    .dc16 .d6fbx{position:relative;display:flex;width:250px;height:45px;border-radius:3px;background:#fff;box-shadow:0 2px 6px 0 rgba(0,0,0,.2);transition:width .3s cubic-bezier(.25,.25,.315,1.35)}\n    .dc16 .d6fld{display:none;flex-grow:1;min-width:0;border:0;border-radius:3px;padding:0 64px 0 16px;font:500 15px 'Whitney16','Helvetica Neue',Arial,sans-serif;color:#99aab5;outline:none;background:#fff}\n    .dc16 .d6fld::placeholder{color:#bdc8cf}\n    .dc16 .d6btn{position:absolute;top:0;right:0;bottom:0;width:250px;height:45px;border:0;padding:0;border-radius:3px;background:#fff;cursor:pointer;overflow:hidden;outline:none;\n      font:600 15px 'Whitney16','Helvetica Neue',Arial,sans-serif;color:#7289da;white-space:nowrap;transition:all .3s cubic-bezier(.25,.25,.315,1.35)}\n    .dc16 .d6btn span{position:absolute;inset:0;line-height:45px;border-radius:2px;background:#fff;color:#7289da}\n    .dc16 .d6btn::after{content:'';position:absolute;top:0;left:-56px;width:56px;height:45px;background:url(social/discord/2015-go.svg) center/22px auto no-repeat;transition:left .3s cubic-bezier(.25,.25,.315,1.35)}\n    .dc16 .d6fbx.d6open{width:100%;max-width:400px;box-shadow:none}\n    .dc16 .d6fbx.d6open .d6fld{display:block}\n    .dc16 .d6fbx.d6open .d6btn{width:56px;text-indent:56px}\n    .dc16 .d6fbx.d6open .d6btn span{background:rgba(67,181,129,.8);inset:4px;line-height:37px;text-indent:99px}\n    .dc16 .d6fbx.d6open .d6btn::after{left:0;z-index:1}\n    .dc16 .d6bt.d6open .d6dl{display:none}\n    .dc16 .d6nd{font-size:12px;opacity:.4;margin-top:-2px}\n    .dc16 .d6nd.d6err{opacity:1;color:#ffd0d0;font-weight:600}\n    .dc16 .d6img{position:relative;margin-top:14px;height:0;padding-bottom:49%;overflow:hidden}\n    .dc16 .d6st{position:absolute;left:0;bottom:0;width:1300px;height:638px;transform-origin:0 100%}\n    .dc16 .d6st img{position:absolute;bottom:10px}\n    .dc16 .d6st .d6fl{animation:d6float 1.6s ease-in-out infinite alternate}\n    .dc16 .d6st .d6dly{animation-delay:.4s}\n    .dc16 .d6st .d6bg{opacity:.3}\n    .dc16 .d6st .d6sh{position:absolute;bottom:0;left:50px;width:1300px;height:50px;border-radius:50px;background:rgba(0,0,0,.1)}\n    .dc16 .d6lm{text-align:center;padding:10px 0 14px;font-size:14px;text-transform:uppercase;letter-spacing:.3px}\n    .dc16 .d6lm img{margin-left:8px;position:relative;top:-1px;width:12px}\n    .dc16 .d6ft{background:#2e3136;padding:18px 16px 20px;text-align:center;font-size:13px;color:#8a8e94}\n    .dc16 .d6ft div{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 16px;margin-top:10px}\n    .dc16 .d6ft a{color:#b9bbbe;cursor:pointer}\n    .dc16 .d6au{padding:24px 16px 40px;min-height:440px}\n    .dc16 .d6box{background:#fff;border-radius:5px;box-shadow:0 0 20px rgba(0,0,0,.25);padding:28px 22px 24px;color:#737f8d;max-width:420px;margin:0 auto}\n    .dc16 .d6box h2{font:600 18px 'Whitney16','Helvetica Neue',Arial,sans-serif;color:#7289da;text-transform:uppercase;text-align:center;margin:0 0 6px;line-height:1.3}\n    .dc16 .d6box .d6sub{text-align:center;font-size:14px;color:#99aab5;margin:0 0 14px;line-height:1.4}\n    .dc16 .d6box label{display:block;font:600 12px 'Whitney16','Helvetica Neue',Arial,sans-serif;text-transform:uppercase;color:#87909c;letter-spacing:.4px;margin:14px 0 6px}\n    .dc16 .d6box input,.dc16 .d6box select{display:block;width:100%;height:40px;box-sizing:border-box;border:1px solid rgba(0,0,0,.2);border-radius:3px;background:#fff;padding:0 10px;\n      font:500 15px 'Whitney16','Helvetica Neue',Arial,sans-serif;color:#4f545c;outline:none;transition:border-color .2s}\n    .dc16 .d6box input:focus,.dc16 .d6box select:focus{border-color:#7289da}\n    .dc16 .d6go{display:block;width:100%;height:44px;margin-top:22px;border:0;border-radius:3px;background:#7289da;color:#fff;font:600 16px 'Whitney16','Helvetica Neue',Arial,sans-serif;cursor:pointer}\n    .dc16 .d6go:active{background:#697ec4}\n    .dc16 .d6w{color:#f04747;font-size:13px;min-height:16px;margin-top:10px;text-align:center}\n    .dc16 .d6alt{font-size:14px;margin-top:10px;color:#b9bfc8}\n    .dc16 .d6alt a{color:#7289da;cursor:pointer}\n    .dc16 .d6tos{font-size:12px;color:#b9bfc8;margin-top:14px;line-height:1.4}\n    .dc16 .d6tos a{color:#7289da}\n  </style>";
const DC16_FOOT =
  '<div class="d6ft">&copy; 2016 Discord, Inc.<div><a>Features</a><a>Download</a><a>Partners</a><a>Blog</a><a>Help &amp; Support</a><a>Privacy</a><a>Terms</a></div></div>';
const DC16_ART = [
  ["bg-triangle", -560, 300, 19],
  ["bg-triangle", 50, 550, 19],
  ["bg-triangle", -270, 448, 19],
  ["bg-dot", -580, 200, 19],
  ["bg-dot", -300, 600, 19],
  ["bg-dot", 200, 500, 19],
  ["bg-dot", 550, 600, 19],
  ["bg-dot", 640, 140, 19],
  ["bg-circle", -340, 530, 19],
  ["bg-circle", 595, 280, 19],
  ["bg-circle", -180, 88, 19],
  ["bg-square", 36, 92, 19],
  ["bg-square", 450, 400, 19],
  ["bg-square", 350, 600, 19],
  ["bg-x", 120, 440, 19],
  ["bg-x", 560, 220, 19],
  ["bg-x", -560, 510, 19],
  ["potion", -500, 10, 59],
  ["bomb", -435, 335, 46, "d6fl d6dly"],
  ["coin", -388, 300, 40, "d6fl"],
  ["coin", 120, 530, 40, "d6fl"],
  ["cartridge", 296, 392, 46, "d6fl"],
  ["shield", 552, 10, 109],
  ["smallbox", -200, 462, 39],
  ["desktop", 0, 10, 289.5],
  ["android", -364, 10, 128, "", 2],
  ["iphone", -216, 10, 125.5],
  ["controller", -115, 10, 80],
  ["laptop", 300, 10, 304],
  ["headphones", 340, 142, 70, "d6hp"],
];
function dc2016Head() {
  return '<div class="d6hd"><div class="d6logo" id="d6home"></div><div class="d6so"><i class="d6tw"></i><i class="d6fb"></i><i class="d6ig"></i><a class="d6li" id="d6li">Login</a></div></div>';
}
function dc2016Wire(key, email, done) {
  const byId = (id) => document.getElementById(id);
  byId("d6home").onclick = () => {
    play("choice");
    dc2016Home(key, email, done);
  };
  byId("d6li").onclick = () => {
    play("choice");
    dc2016Auth(key, email, done, "in");
  };
}
function dc2016Home(key, email, done) {
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const avatars = DC16_ART.map(
    ([file, offset, pos, base, cls = "", zIndex]) =>
      `<img src="social/discord/2016-${file}.svg" alt="" class="${file.startsWith("bg-") ? "d6bg d6fl" : cls}" style="left:${650 - base + offset}px;bottom:${pos}px${zIndex ? `;z-index:${zIndex}` : ""}${cls === "d6hp" ? ";transform:scale(.75)" : ""}">`,
  ).join("");
  sList.innerHTML = `${DC16_CSS}<div class="dc16">${dc2016Head()}<div class="d6hero">\n      <h1>It&rsquo;s time to ditch Skype and TeamSpeak.</h1>\n      <p class="d6blurb">All-in-one voice and text chat for gamers that&rsquo;s free, secure, and works on both your desktop and phone. Stop paying for TeamSpeak servers and hassling with Skype. Simplify your life.</p>\n      <div class="d6bt" id="d6bt"><div class="d6dl" id="d6dl">Download for Windows</div>\n        <form class="d6fbx" id="d6f" onsubmit="return false"><input class="d6fld" id="d6u" placeholder="Enter a username" maxlength="32" autocomplete="off" spellcheck="false">\n          <button class="d6btn" id="d6b" type="submit"><span>Open Discord in your browser</span></button></form>\n        <div class="d6nd" id="d6nd">No download required</div></div></div>\n      <div class="d6img"><div class="d6st" id="d6st"><div class="d6sh"></div>${avatars}</div></div>\n      <div class="d6lm">Learn more<img src="social/discord/2016-learnmore.svg" alt=""></div>${DC16_FOOT}</div>`;
  sList.scrollTop = 0;
  dc2016Wire(key, email, done);
  const byId = (id) => document.getElementById(id);
  const emailField = byId("d6f");
  const userField = byId("d6u");
  const alertBox = byId("d6nd");
  const hint = byId("d6st");
  const animate = () => {
    if (hint.isConnected) {
      hint.style.transform = `scale(${hint.parentElement.clientWidth / 1300})`;
    }
  };
  animate();
  requestAnimationFrame(animate);
  const showErr = (msg) => {
    alertBox.className = "d6nd d6err";
    alertBox.textContent = msg;
  };
  byId("d6dl").onclick = () => {
    play("choice");
    showErr("You can use Discord right in your browser.");
  };
  byId("d6b").onclick = () => {
    play("choice");
    if (!emailField.classList.contains("d6open")) {
      emailField.classList.add("d6open");
      byId("d6bt").classList.add("d6open");
      setTimeout(() => userField.focus(), 50);
      return;
    }
    const user = String(userField.value || "")
      .trim()
      .replace(/\s+/g, " ");
    if (user.length < 2) {
      return showErr("Must be between 2 and 32 characters.");
    } else if (isBadName(user)) {
      return showErr("That username isn't allowed.");
    } else {
      dc2016Auth(key, email, done, "up", user);
      return;
    }
  };
  screen.classList.add("open");
}
function dc2016Auth(key, email, done, mode, handle = "") {
  const emails = (state.emails || []).filter((mail) => !mail.hacked);
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => dc2016Home(key, email, done);
  const html = emails
    .map((mail) => `<option${mail.addr === email ? " selected" : ""}>${escAttr(mail.addr)}</option>`)
    .join("");
  sList.innerHTML = `${DC16_CSS}<div class="dc16">${dc2016Head()}<div class="d6au"><div class="d6box">${mode === "in" ? `<h2>Welcome back!</h2><div class="d6sub">We're so excited to see you again!</div>\n        <label>Email</label><select id="d6e">${html}</select>\n        <label>Password</label><input type="password" id="d6p" maxlength="128" autocomplete="off">\n        <button class="d6go" id="d6in">Login</button><div class="d6w" id="d6w"></div>\n        <div class="d6alt">Need an account? <a id="d6up">Register</a></div>` : `<h2>Create an account</h2>\n        <label>Email</label><select id="d6e">${html}</select>\n        <label>Username</label><input id="d6n" maxlength="32" autocomplete="off" spellcheck="false" value="${escAttr(handle)}">\n        <label>Password</label><input type="password" id="d6p" maxlength="128" autocomplete="off">\n        <button class="d6go" id="d6go">Continue</button><div class="d6w" id="d6w"></div>\n        <div class="d6alt"><a id="d6bk">Already have an account?</a></div>\n        <div class="d6tos">By registering, you agree to Discord's <a>Terms of Service</a> and <a>Privacy Policy</a>.</div>`}</div></div>${DC16_FOOT}</div>`;
  sList.scrollTop = 0;
  dc2016Wire(key, email, done);
  const byId = (id) => document.getElementById(id);
  const heading = byId("d6w");
  if (!emails.length) {
    heading.textContent = "You need an email address first.";
  }
  pwAutofill(byId("d6p"), [byId("d6p")], 128);
  if (mode === "in") {
    byId("d6up").onclick = () => {
      play("choice");
      dc2016Auth(key, email, done, "up");
    };
    byId("d6in").onclick = () => {
      play("choice");
      heading.textContent = "";
      const typedEmail = byId("d6e").value;
      const typedPw = byId("d6p").value;
      const found = Object.keys(state.social).find(
        (k) => socBase(k) === "discord" && !state.social[k].stranger && state.social[k].email === typedEmail,
      );
      if (found && pwOf(found) === typedPw) {
        if (state.social[found].banned) {
          heading.textContent = "This account has been disabled.";
        } else {
          openSocialAccount(found);
        }
      } else {
        heading.textContent = "Email or password is invalid.";
      }
    };
    return screen.classList.add("open");
  }
  byId("d6bk").onclick = () => {
    play("choice");
    dc2016Auth(key, email, done, "in");
  };
  byId("d6go").onclick = () => {
    play("choice");
    heading.textContent = "";
    const typed = byId("d6e").value;
    const handleVal = String(byId("d6n").value || "")
      .trim()
      .replace(/\s+/g, " ");
    const pwVal = byId("d6p").value;
    if (!typed) {
      heading.textContent = "You need an email address first.";
      return;
    }
    if (handleVal.length < 2) {
      heading.textContent = "Username must be between 2 and 32 characters.";
      return;
    }
    if (isBadName(handleVal)) {
      heading.textContent = "That username isn't allowed.";
      return;
    }
    if (pwVal.length < 6) {
      heading.textContent = "Password must be at least 6 characters.";
      return;
    }
    socialSignup(key, typed, handleVal);
    const rec = state.social[key];
    if (rec) {
      rec.pw = pwVal;
      rec.pwY = socYear();
      rec.handle = handleVal;
    }
    if (done) {
      done();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 16. DISCORD 2019 PAGES
// =================================================================================================

const DC19_CSS =
  "<style>\n    @font-face{font-family:'Whitney19';font-weight:300;src:url(social/discord/whitney300.woff) format('woff')}\n    @font-face{font-family:'Whitney19';font-weight:500;src:url(social/discord/whitney500.woff) format('woff')}\n    @font-face{font-family:'Whitney19';font-weight:600;src:url(social/discord/whitney600.woff) format('woff')}\n    @keyframes d9in{from{opacity:0;transform:scale(1.05)}to{opacity:1;transform:scale(1)}}\n    .dc19{position:relative;min-height:100%;background:#2f3136 url(social/discord/2019-bg.jpg) center bottom/cover no-repeat;font-family:'Whitney19','Helvetica Neue',Helvetica,Arial,sans-serif;\n      display:flex;flex-direction:column;align-items:center;padding:28px 14px 40px;box-sizing:border-box;overflow:hidden}\n    .dc19 .d9logo{width:124px;height:36px;background:url(social/discord/2019-logo.svg) center/contain no-repeat;opacity:.9;margin-bottom:26px;flex:none}\n    .dc19 .d9box{width:100%;max-width:480px;box-sizing:border-box;background:#36393f;border-radius:5px;box-shadow:0 2px 10px 0 rgba(0,0,0,.2);padding:32px 24px 28px;color:#72767d;\n      animation:d9in .3s cubic-bezier(.25,.25,.315,1.35) both}\n    .dc19 h2{font:300 26px/32px 'Whitney19','Helvetica Neue',Arial,sans-serif;color:#fff;text-align:center;margin:0 0 8px}\n    .dc19 .d9sub{font-size:17px;line-height:22px;text-align:center;color:#72767d;margin:0}\n    .dc19 .d9f{margin-top:20px}\n    .dc19 label{display:block;font:600 12px/16px 'Whitney19','Helvetica Neue',Arial,sans-serif;text-transform:uppercase;letter-spacing:.5px;color:#b9bbbe;margin:20px 0 8px}\n    .dc19 .d9f>label:first-child{margin-top:0}\n    .dc19 label.d9bad{color:#f04747}\n    .dc19 label i{font-style:italic;font-weight:500;text-transform:none;letter-spacing:0}\n    .dc19 input,.dc19 select{display:block;width:100%;height:40px;box-sizing:border-box;padding:10px;border:1px solid rgba(0,0,0,.3);border-radius:3px;background:rgba(0,0,0,.1);\n      font:16px 'Whitney19','Helvetica Neue',Arial,sans-serif;color:#f6f6f7;outline:none;transition:border-color .2s ease-in-out}\n    .dc19 select option{background:#36393f;color:#f6f6f7}\n    .dc19 input:hover,.dc19 select:hover{border-color:#040405}\n    .dc19 input:focus,.dc19 select:focus{border-color:#7289da}\n    .dc19 a{color:#7289da;cursor:pointer;font-weight:500}\n    .dc19 a:active{text-decoration:underline}\n    .dc19 .d9fg{display:inline-block;font-size:14px;margin:6px 0 20px}\n    .dc19 .d9go{display:block;width:100%;height:44px;border:0;border-radius:3px;background:#7289da;color:#fff;font:500 16px 'Whitney19','Helvetica Neue',Arial,sans-serif;cursor:pointer;\n      margin-bottom:8px;transition:background-color .17s ease}\n    .dc19 .d9go:active{background:#677bc4}\n    .dc19 .d9up .d9go{margin-top:20px}\n    .dc19 .d9alt{font-size:14px;margin-top:4px;color:#72767d}\n    .dc19 .d9alt a{margin-left:4px}\n    .dc19 .d9up .d9alt a{margin-left:0}\n    .dc19 .d9tos{font-size:12px;line-height:16px;color:#72767d;margin-top:20px}\n  </style>";
function dc2019Auth(key, email, done, mode, handle = "") {
  const emails = (state.emails || []).filter((mail) => !mail.hacked);
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const html = emails
    .map((mail) => `<option${mail.addr === email ? " selected" : ""}>${escAttr(mail.addr)}</option>`)
    .join("");
  sList.innerHTML = `${DC19_CSS}<div class="dc19"><div class="d9logo"></div><form class="d9box${mode === "in" ? "" : " d9up"}" onsubmit="return false">${mode === "in" ? `<h2>Welcome back!</h2><div class="d9sub">We're so excited to see you again!</div><div class="d9f">\n        <label id="d9el">Email</label><select id="d9e">${html}</select>\n        <label id="d9pl">Password</label><input type="password" id="d9p" maxlength="128" autocomplete="off" spellcheck="false">\n        <a class="d9fg" id="d9fg">Forgot your password?</a>\n        <button class="d9go" id="d9in" type="submit">Login</button>\n        <div class="d9alt">Need an account?<a id="d9up">Register</a></div></div>` : `<h2>Create an account</h2><div class="d9f">\n        <label id="d9el">Email</label><select id="d9e">${html}</select>\n        <label id="d9nl">Username</label><input id="d9n" maxlength="32" autocomplete="off" spellcheck="false" value="${escAttr(handle)}">\n        <label id="d9pl">Password</label><input type="password" id="d9p" maxlength="128" autocomplete="off" spellcheck="false">\n        <button class="d9go" id="d9go" type="submit">Continue</button>\n        <div class="d9alt"><a id="d9bk">Already have an account?</a></div>\n        <div class="d9tos">By registering, you agree to Discord's <a>Terms of Service</a> and <a>Privacy Policy</a>.</div></div>`}</form></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const setField = (id, label, hint) => {
    const field = byId(id);
    field.className = "d9bad";
    field.innerHTML = `${label} <i>- ${hint}</i>`;
  };
  const fields = () =>
    [
      ["d9el", "Email"],
      ["d9nl", "Username"],
      ["d9pl", "Password"],
    ].forEach(([id, text]) => {
      const el = byId(id);
      if (el) {
        el.className = "";
        el.textContent = text;
      }
    });
  if (!emails.length) {
    setField("d9el", "Email", "You need an email address first.");
  }
  pwAutofill(byId("d9p"), [byId("d9p")], 128);
  if (mode === "in") {
    byId("d9up").onclick = () => {
      play("choice");
      dc2019Auth(key, email, done, "up");
    };
    byId("d9fg").onclick = () => {
      play("choice");
      fields();
      setField("d9el", "Email", "Check your inbox for a password reset link.");
    };
    byId("d9in").onclick = () => {
      play("choice");
      fields();
      const typedEmail = byId("d9e").value;
      const typedPw = byId("d9p").value;
      if (!typedEmail) {
        return setField("d9el", "Email", "This field is required");
      }
      if (!typedPw) {
        return setField("d9pl", "Password", "This field is required");
      }
      const found = Object.keys(state.social).find(
        (k) => socBase(k) === "discord" && !state.social[k].stranger && state.social[k].email === typedEmail,
      );
      if (found && pwOf(found) === typedPw) {
        if (state.social[found].banned) {
          return setField("d9el", "Email", "This account has been disabled.");
        } else {
          openSocialAccount(found);
          return;
        }
      } else {
        setField("d9el", "Email", "Login or password is invalid.");
        return setField("d9pl", "Password", "Login or password is invalid.");
      }
    };
    return screen.classList.add("open");
  }
  byId("d9bk").onclick = () => {
    play("choice");
    dc2019Auth(key, email, done, "in");
  };
  byId("d9go").onclick = () => {
    play("choice");
    fields();
    const typed = byId("d9e").value;
    const handleVal = String(byId("d9n").value || "")
      .trim()
      .replace(/\s+/g, " ");
    const pwVal = byId("d9p").value;
    if (!typed) {
      return setField("d9el", "Email", "You need an email address first.");
    }
    if (handleVal.length < 2) {
      return setField("d9nl", "Username", "Must be between 2 and 32 in length");
    }
    if (isBadName(handleVal)) {
      return setField("d9nl", "Username", "That username isn't allowed");
    }
    if (pwVal.length < 6) {
      return setField("d9pl", "Password", "Must be at least 6 characters long");
    }
    socialSignup(key, typed, handleVal);
    const rec = state.social[key];
    if (rec) {
      rec.pw = pwVal;
      rec.pwY = socYear();
      rec.handle = handleVal;
    }
    if (done) {
      done();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 17. DISCORD 2021 PAGES
// =================================================================================================

const DC21_CSS =
  "<style>\n    @font-face{font-family:'Whitney21';font-weight:400;src:url(social/discord/whitney400.woff) format('woff')}\n    @font-face{font-family:'Whitney21';font-weight:500;src:url(social/discord/whitney500.woff) format('woff')}\n    @font-face{font-family:'Whitney21';font-weight:600;src:url(social/discord/whitney600.woff) format('woff')}\n    @font-face{font-family:'GintoNord21';font-weight:800;src:url(social/discord/ginto-nord800.woff2) format('woff2')}\n    @font-face{font-family:'Ginto21';font-weight:400;src:url(social/discord/ginto400.woff2) format('woff2')}\n    @font-face{font-family:'Ginto21';font-weight:700;src:url(social/discord/ginto700.woff2) format('woff2')}\n    @keyframes d21in{from{opacity:0;transform:scale(1.05)}to{opacity:1;transform:scale(1)}}\n    .dc21{font-family:'Whitney21','Helvetica Neue',Helvetica,Arial,sans-serif;min-height:100%;background:#fff;color:#23272a;overflow:hidden}\n    .dc21 .q1hero{background:#404eed;color:#fff;padding:0 24px 0;position:relative}\n    .dc21 .q1nav{display:flex;align-items:center;height:80px}\n    .dc21 .q1logo{width:124px;height:34px;background:url(social/discord/2021-logo.svg) left center/contain no-repeat;cursor:pointer}\n    .dc21 .q1li{margin-left:auto;background:#fff;color:#23272a;border-radius:40px;padding:7px 16px;font-size:14px;line-height:24px;font-weight:500;cursor:pointer;transition:all .2s}\n    .dc21 .q1li:active{color:#5865f2;box-shadow:0 8px 15px rgba(0,0,0,.2)}\n    .dc21 .q1bars{width:30px;margin-left:16px;display:flex;flex-direction:column;gap:5px}\n    .dc21 .q1bars i{display:block;height:4px;border-radius:2px;background:#fff}\n    .dc21 h1{font:800 26px/1.0 'GintoNord21','Ginto21',Whitney,sans-serif;text-transform:uppercase;margin:40px 0 0}\n    .dc21 .q1hero p{font-size:16px;line-height:26px;margin:24px 0 0}\n    .dc21 .q1bt{display:flex;flex-direction:column;align-items:flex-start;gap:24px;margin-top:24px}\n    .dc21 .q1b{display:inline-flex;align-items:center;border-radius:28px;padding:16px 32px;font-size:20px;line-height:24px;font-weight:500;cursor:pointer;transition:all .2s ease-in-out;white-space:nowrap}\n    .dc21 .q1dl{background:#fff;color:#23272a}\n    .dc21 .q1dl:active{color:#5865f2;box-shadow:0 8px 15px rgba(0,0,0,.2)}\n    .dc21 .q1dl svg{width:24px;height:24px;margin-right:8px}\n    .dc21 .q1br{background:#23272a;color:#fff}\n    .dc21 .q1br:active{background:#36393f;box-shadow:0 8px 15px rgba(0,0,0,.2)}\n    .dc21 .q1note{font-size:13px;margin-top:-8px;min-height:16px;color:#fff;opacity:.85}\n    .dc21 .q1art{display:block;width:calc(100% + 48px);margin:24px -24px 0;height:auto}\n    .dc21 .q1sec{padding:56px 24px}\n    .dc21 .q1sec:nth-of-type(odd){background:#f6f6f6}\n    .dc21 .q1sec img{display:block;width:100%;height:auto;margin-bottom:32px}\n    .dc21 h2{font:700 20px/24px 'Ginto21',Whitney,sans-serif;margin:0 0 24px}\n    .dc21 .q1sec p{font-size:16px;line-height:26px;margin:0}\n    .dc21 .q1tech{text-align:center;background:#f6f6f6}\n    .dc21 .q1tech h2{font:800 20px/19px 'GintoNord21','Ginto21',sans-serif;text-transform:uppercase}\n    .dc21 .q1ready{text-align:center;background:#f6f6f6;padding:0 24px 64px;position:relative}\n    .dc21 .q1ready img{width:100%;max-width:532px;height:auto;margin:0 auto -18px;display:block}\n    .dc21 .q1ready h3{font:700 32px/38px 'Ginto21',Whitney,sans-serif;margin:0 0 32px;text-align:left}\n    .dc21 .q1go{background:#5865f2;color:#fff}\n    .dc21 .q1go:active{background:#7983f5;box-shadow:0 8px 15px rgba(0,0,0,.2)}\n    .dc21 .q1go svg{width:24px;height:24px;margin-right:8px}\n    .dc21 .q1ft{background:#23272a;color:#fff;padding:64px 24px 64px}\n    .dc21 .q1ft h4{font:800 32px/1 'GintoNord21','Ginto21',sans-serif;color:#5865f2;text-transform:uppercase;margin:0 0 24px}\n    .dc21 .q1lang{font-size:14px;margin-bottom:24px}\n    .dc21 .q1cols{display:grid;grid-template-columns:1fr 1fr;gap:40px 16px}\n    .dc21 .q1cols b{display:block;color:#5865f2;font-size:16px;font-weight:400;margin-bottom:12px}\n    .dc21 .q1cols a{display:block;color:#fff;font-size:16px;line-height:1.5;margin-bottom:8px;cursor:pointer}\n    .dc21 .q1bot{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #5865f2;margin-top:32px;padding-top:32px}\n    .dc21 .q1bot .q1logo{width:124px;height:34px}\n    .dc21 .q1sm{background:#5865f2;color:#fff;border-radius:40px;padding:7px 16px;font-size:14px;line-height:24px;font-weight:500;cursor:pointer}\n    .dc21a{position:relative;min-height:100%;background:#5865f2 url(social/discord/2021-auth-bg.svg) center/cover no-repeat;font-family:'Whitney21','Helvetica Neue',Helvetica,Arial,sans-serif;\n      display:flex;flex-direction:column;align-items:center;padding:56px 0 40px;box-sizing:border-box;overflow:hidden}\n    .dc21a .q2box{width:100%;max-width:480px;box-sizing:border-box;background:#36393f;border-radius:5px;box-shadow:0 2px 10px 0 rgba(0,0,0,.2);padding:32px 16px;color:#72767d;font-size:18px;\n      animation:d21in .3s cubic-bezier(.25,.25,.315,1.35) both}\n    .dc21a h2{font:700 24px/30px 'Ginto21',Whitney,sans-serif;color:#fff;text-align:center;margin:0 0 8px}\n    .dc21a .q2sub{font-size:16px;line-height:20px;text-align:center;color:#b9bbbe}\n    .dc21a .q2f{margin-top:20px}\n    .dc21a label{display:block;font:600 12px/16px 'Whitney21','Helvetica Neue',Arial,sans-serif;text-transform:uppercase;letter-spacing:.02em;color:#b9bbbe;margin:20px 0 8px}\n    .dc21a .q2f>label:first-child{margin-top:0}\n    .dc21a label.q2bad{color:#ed4245}\n    .dc21a label i{font-style:italic;font-weight:500;text-transform:none;letter-spacing:0}\n    .dc21a input:not([type=checkbox]),.dc21a select{display:block;width:100%;height:40px;box-sizing:border-box;padding:10px;border:1px solid rgba(0,0,0,.3);border-radius:3px;background:rgba(0,0,0,.1);\n      font:16px 'Whitney21','Helvetica Neue',Arial,sans-serif;color:#dcddde;outline:none;transition:border-color .2s ease-in-out}\n    .dc21a select{background:#303339;border-color:#202225;padding:0 8px;color:#dcddde}\n    .dc21a select:invalid{color:#72767d}\n    .dc21a select option{background:#2f3136;color:#dcddde}\n    .dc21a input:hover,.dc21a select:hover{border-color:#040405}\n    .dc21a input:focus,.dc21a select:focus{border-color:#00b0f4}\n    .dc21a .q2dob{display:flex;gap:10px}\n    .dc21a .q2dob select:first-child{flex:1.3}\n    .dc21a .q2dob select{flex:1}\n    .dc21a a{color:#00aff4;cursor:pointer;font-weight:500}\n    .dc21a a:active{text-decoration:underline}\n    .dc21a .q2fg{display:inline-block;font-size:14px;margin:4px 0 20px}\n    .dc21a .q2chk{display:flex;align-items:center;gap:8px;font-size:12px;line-height:16px;color:#b9bbbe;margin:20px 0 0;cursor:pointer}\n    .dc21a .q2chk input{appearance:none;-webkit-appearance:none;flex:none;width:24px;height:24px;margin:0;border:1px solid #72767d;border-radius:6px;background:transparent;cursor:pointer}\n    .dc21a .q2chk input:checked{background:#5865f2 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' d='M8.99991 16.17L4.82991 12L3.40991 13.41L8.99991 19L20.9999 7.00003L19.5899 5.59003L8.99991 16.17Z'/%3E%3C/svg%3E\") center/18px no-repeat;border-color:#5865f2}\n    .dc21a .q2chk a{font-weight:400}\n    .dc21a .q2go{display:block;width:100%;height:44px;border:0;border-radius:3px;background:#5865f2;color:#fff;font:500 16px 'Whitney21','Helvetica Neue',Arial,sans-serif;cursor:pointer;\n      margin-bottom:8px;transition:background-color .17s ease,opacity .17s}\n    .dc21a .q2go:active{background:#4752c4}\n    .dc21a .q2go:disabled{opacity:.5;cursor:not-allowed}\n    .dc21a .q2up .q2go{margin-top:20px}\n    .dc21a .q2alt{font-size:14px;margin-top:4px;color:#72767d}\n    .dc21a .q2alt a{margin-left:4px}\n    .dc21a .q2up .q2alt a{margin-left:0}\n  </style>";
const DC21_DL =
  '<svg viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M16.293 9.293L17.707 10.707L12 16.414L6.29297 10.707L7.70697 9.293L11 12.586V2H13V12.586L16.293 9.293ZM18 20V18H20V20C20 21.102 19.104 22 18 22H6C4.896 22 4 21.102 4 20V18H6V20H18Z"/></svg>';
const DC21_SECS = [
  [
    "servers",
    "Create an invite-only place where you belong",
    "Discord servers are organized into topic-based channels where you can collaborate, share, and just talk about your day without clogging up a group chat.",
  ],
  [
    "voice",
    "Where hanging out is easy",
    "Grab a seat in a voice channel when you&rsquo;re free. Friends in your server can see you&rsquo;re around and instantly pop in to talk without having to call.",
  ],
  [
    "roles",
    "From few to a fandom",
    "Get any community running with moderation tools and custom member access. Give members special powers, set up private channels, and more.",
  ],
];
function dc2021Home(key, email, done) {
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const year = socYear();
  const section = (title, links) =>
    `<div><b>${title}</b>${links.map((link) => `<a>${link}</a>`).join("")}</div>`;
  sList.innerHTML = `${DC21_CSS}<div class="dc21"><div class="q1hero"><div class="q1nav"><div class="q1logo" id="q1home"></div><div class="q1li" id="q1li">Login</div><div class="q1bars"><i></i><i></i><i></i></div></div>\n      <h1>Imagine a place...</h1>\n      <p>...where you can belong to a school club, a gaming group, or a worldwide art community. Where just you and a handful of friends can spend time together. A place that makes it easy to talk every day and hang out more often.</p>\n      <div class="q1bt"><div class="q1b q1dl" id="q1dl">${DC21_DL}Download for Windows</div><div class="q1b q1br" id="q1br">Open Discord in your browser</div></div>\n      <div class="q1note" id="q1nt"></div>\n      <img class="q1art" src="social/discord/2021-hero-mobile.svg" alt=""></div>${DC21_SECS.map(([file2, pos2, z]) => `<div class="q1sec"><img src="social/discord/2021-${file2}.svg" alt=""><h2>${pos2}</h2><p>${z}</p></div>`).join("")}<div class="q1sec q1tech"><h2>Reliable tech for staying close</h2><p>Low-latency voice and video feels like you&rsquo;re in the same room. Wave hello over video, watch friends stream their games, or gather up and have a drawing session with screen share.</p>\n        <img src="social/discord/2021-video.svg" alt="" style="margin:32px 0 0"></div>\n      <div class="q1ready"><img src="social/discord/2021-sparkles.svg" alt=""><h3>Ready to start your journey?</h3><div class="q1b q1go" id="q1go">${DC21_DL}Open Discord in your browser</div></div>\n      <div class="q1ft"><h4>Imagine a place</h4><div class="q1lang">English, USA</div><div class="q1cols">${section("Product", ["Download", "Nitro", "Status"])}${section("Company", ["About", "Jobs", "Branding", "Newsroom"])}${section("Resources", ["College", "Support", "Safety", "Blog", "Feedback", "Developers", "StreamKit"])}${section("Policies", ["Terms", "Privacy", "Cookie Settings", "Guidelines", "Acknowledgements", "Licenses", "Moderation"])}</div><div class="q1bot"><div class="q1logo" id="q1home2"></div><div class="q1sm" id="q1sm">${year >= 2023 ? "Open Discord" : "Download"}</div></div></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  byId("q1home").onclick = byId("q1home2").onclick = () => {
    play("choice");
    sList.scrollTop = 0;
  };
  byId("q1li").onclick = () => {
    play("choice");
    dc2021Auth(key, email, done, "in");
  };
  byId("q1dl").onclick = () => {
    play("choice");
    byId("q1nt").textContent = "You can use Discord right in your browser.";
  };
  byId("q1br").onclick =
    byId("q1go").onclick =
    byId("q1sm").onclick =
      () => {
        play("choice");
        dc2021Auth(key, email, done, "up");
      };
  screen.classList.add("open");
}
function dc2021Auth(key, email, done, mode, handle = "") {
  const emails = (state.emails || []).filter((mail) => !mail.hacked);
  const year2 = socYear();
  sTitle.textContent = "DISCORD";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => dc2021Home(key, email, done);
  const html = emails
    .map((mail) => `<option${mail.addr === email ? " selected" : ""}>${escAttr(mail.addr)}</option>`)
    .join("");
  const select = (id, options, items) =>
    `<select id="${id}" required><option value="" disabled selected hidden>${options}</option>${items.map(([val, shown]) => `<option value="${val}">${shown}</option>`).join("")}</select>`;
  sList.innerHTML = `${DC21_CSS}<div class="dc21a"><form class="q2box${mode === "in" ? "" : " q2up"}" onsubmit="return false">${
    mode === "in"
      ? `<h2>Welcome back!</h2><div class="q2sub">We're so excited to see you again!</div><div class="q2f">\n        <label id="q2el">Email or Phone Number</label><select id="q2e">${html}</select>\n        <label id="q2pl">Password</label><input type="password" id="q2p" maxlength="128" autocomplete="off" spellcheck="false">\n        <a class="q2fg" id="q2fg">Forgot your password?</a>\n        <button class="q2go" id="q2in" type="submit">Login</button>\n        <div class="q2alt">Need an account?<a id="q2up">Register</a></div></div>`
      : `<h2>Create an account</h2><div class="q2f">\n        <label id="q2el">Email</label><select id="q2e">${html}</select>\n        <label id="q2nl">Username</label><input id="q2n" maxlength="32" autocomplete="off" spellcheck="false" value="${escAttr(handle)}">\n        <label id="q2pl">Password</label><input type="password" id="q2p" maxlength="128" autocomplete="off" spellcheck="false">\n        <label id="q2dl">Date of Birth</label><div class="q2dob">${select(
          "q2m",
          "Select",
          [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ].map((item, index) => [index + 1, item]),
        )}${select(
          "q2d",
          "Select",
          Array.from(
            {
              length: 31,
            },
            (item2, index2) => [index2 + 1, index2 + 1],
          ),
        )}${select(
          "q2y",
          "Select",
          Array.from(
            {
              length: 120,
            },
            (item3, index3) => [year2 - 3 - index3, year2 - 3 - index3],
          ),
        )}</div>\n        <label class="q2chk"><input type="checkbox" id="q2c"><span>I have read and agree to Discord's <a>Terms of Service</a> and <a>Privacy Policy</a>.</span></label>\n        <button class="q2go" id="q2go" type="submit" disabled>Continue</button>\n        <div class="q2alt"><a id="q2bk">Already have an account?</a></div></div>`
  }</form></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const setField = (id, label, hint) => {
    const field = byId(id);
    field.className = "q2bad";
    field.innerHTML = `${label} <i>- ${hint}</i>`;
  };
  const fields2 = () =>
    [
      ["q2el", mode === "in" ? "Email or Phone Number" : "Email"],
      ["q2nl", "Username"],
      ["q2pl", "Password"],
      ["q2dl", "Date of Birth"],
    ].forEach(([id, text]) => {
      const el = byId(id);
      if (el) {
        el.className = "";
        el.textContent = text;
      }
    });
  if (!emails.length) {
    setField("q2el", "Email", "You need an email address first.");
  }
  pwAutofill(byId("q2p"), [byId("q2p")], 128);
  if (mode === "in") {
    byId("q2up").onclick = () => {
      play("choice");
      dc2021Auth(key, email, done, "up");
    };
    byId("q2fg").onclick = () => {
      play("choice");
      fields2();
      setField("q2el", "Email or Phone Number", "Check your inbox for a password reset link.");
    };
    byId("q2in").onclick = () => {
      play("choice");
      fields2();
      const typedEmail = byId("q2e").value;
      const typedPw = byId("q2p").value;
      if (!typedEmail) {
        return setField("q2el", "Email or Phone Number", "This field is required");
      }
      if (!typedPw) {
        return setField("q2pl", "Password", "This field is required");
      }
      const found = Object.keys(state.social).find(
        (k) => socBase(k) === "discord" && !state.social[k].stranger && state.social[k].email === typedEmail,
      );
      if (found && pwOf(found) === typedPw) {
        if (state.social[found].banned) {
          return setField("q2el", "Email or Phone Number", "This account has been disabled.");
        } else {
          openSocialAccount(found);
          return;
        }
      } else {
        setField("q2el", "Email or Phone Number", "Login or password is invalid.");
        return setField("q2pl", "Password", "Login or password is invalid.");
      }
    };
    return screen.classList.add("open");
  }
  byId("q2c").onchange = () => {
    byId("q2go").disabled = !byId("q2c").checked;
  };
  byId("q2bk").onclick = () => {
    play("choice");
    dc2021Auth(key, email, done, "in");
  };
  byId("q2go").onclick = () => {
    play("choice");
    fields2();
    const typed = byId("q2e").value;
    const handleVal = String(byId("q2n").value || "")
      .trim()
      .replace(/\s+/g, " ");
    const pwVal = byId("q2p").value;
    const month = +byId("q2m").value;
    const day = +byId("q2d").value;
    const year = +byId("q2y").value;
    if (!typed) {
      return setField("q2el", "Email", "You need an email address first.");
    }
    if (handleVal.length < 2) {
      return setField("q2nl", "Username", "Must be between 2 and 32 in length");
    }
    if (year2 >= 2023 && !/^[a-z0-9_.]+$/.test(handleVal)) {
      return setField("q2nl", "Username", "Please only use numbers, letters, underscores _ , or periods .");
    }
    if (isBadName(handleVal)) {
      return setField("q2nl", "Username", "That username isn't allowed");
    }
    if (year2 >= 2023) {
      const npc = npcOwner("discord", handleVal);
      const taken = Object.keys(state.social).some(
        (k2) => socBase(k2) === "discord" && k2 !== key && state.social[k2].handle === handleVal,
      );
      if ((npc && !npc.sold) || taken) {
        return setField(
          "q2nl",
          "Username",
          "Username is unavailable. Try adding numbers, letters, underscores _ , or periods.",
        );
      }
    }
    if (pwVal.length < 8) {
      return setField("q2pl", "Password", "Must be at least 8 characters long");
    }
    if (!month || !day || !year) {
      return setField("q2dl", "Date of Birth", "This field is required");
    }
    if (new Date(year, month - 1, day).getMonth() !== month - 1) {
      return setField("q2dl", "Date of Birth", "Please enter a valid date of birth");
    }
    if (year2 - year < 13) {
      return setField("q2dl", "Date of Birth", "You need to be 13 or older to use Discord");
    }
    socialSignup(key, typed, handleVal);
    const rec = state.social[key];
    if (rec) {
      rec.pw = pwVal;
      rec.pwY = socYear();
      rec.handle = handleVal;
    }
    if (done) {
      done();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 18. OLD YOUTUBE PAGES
// =================================================================================================

const ytNewKey = () => {
  if (!state.social.youtube) {
    return "youtube";
  }
  let suffix = 2;
  while (state.social[`youtube~${suffix}`]) {
    suffix++;
  }
  return `youtube~${suffix}`;
};
function ytEraPage(key, email, done) {
  if (socYear() <= 2006) {
    yt2006Signup(key, email, done);
    return true;
  } else if (socYear() >= 2008 && socYear() <= 2010) {
    yt2008Signup(key, email, done);
    return true;
  } else {
    return socYear() >= 2014 && (yt2017Home(key, email, done), true);
  }
}
const YT06_CSS =
  "<style>\n    .yt06{background:#fff;color:#222;font:12px Arial,Helvetica,sans-serif;min-height:100%;padding:8px 8px 16px;box-sizing:border-box}\n    .yt06 a{color:#03c;cursor:pointer;text-decoration:underline}\n    .yt06 .y6hd{display:flex;align-items:flex-end;gap:6px}\n    .yt06 .y6logo{width:120px;height:48px;cursor:pointer;flex:none}\n    .yt06 .y6tag{width:110px;height:15px;margin-bottom:9px;flex:none}\n    .yt06 .y6ut{margin-left:auto;align-self:flex-start;font-weight:700;white-space:nowrap;padding-top:2px}\n    .yt06 .y6ut a{font-weight:700}\n    .yt06 .y6sr{display:flex;justify-content:flex-end;gap:4px;margin:4px 0 6px}\n    .yt06 .y6sr input[type=text]{width:150px;height:18px;border:2px inset #767676;padding:1px 2px;font:12px Arial,sans-serif;box-sizing:content-box}\n    .yt06 button,.yt06 .y6btn{font:13.33px Arial,sans-serif;color:#000;background:#f0f0f0;border:2px outset #ddd;padding:1px 6px;cursor:pointer}\n    .yt06 button:active{border-style:inset}\n    .yt06 .y6tabs{display:grid;grid-template-columns:repeat(6,1fr);gap:2px}\n    .yt06 .y6tabs a{display:block;text-align:center;font:700 11px/25px Arial,sans-serif;background:#bECEEE;border-radius:5px 5px 0 0;white-space:nowrap;overflow:hidden}\n    .yt06 .y6tabs a.on{background:#ddd;line-height:26px}\n    .yt06 .y6sub{background:#ddd;padding:7px 6px;text-align:center;line-height:18px;border-radius:0 0 5px 5px}\n    .yt06 .y6sub i{font-style:normal;color:#222;margin:0 4px}\n    .yt06 h1{font:700 14px Arial,sans-serif;color:#c63;margin:14px 0 6px;padding:0 0 5px}\n    .yt06 .lightFocusBox{background:#eee;border:1px solid #ccc;padding:8px 8px 12px}\n    .yt06 .y6bh{font-weight:700;color:#03c;font-size:12px;margin:0 0 6px}\n    .yt06 .y6lead{margin:0 0 2px;line-height:15px}\n    .yt06 .y6req{font-size:10px;margin-bottom:12px}\n    .yt06 table{border-collapse:collapse;width:100%}\n    .yt06 td{padding:3px 0;vertical-align:middle}\n    .yt06 td.y6l{text-align:right;font-weight:700;color:#333;white-space:nowrap;padding-right:6px;width:1%}\n    .yt06 td input[type=text],.yt06 td input[type=password]{width:100%;max-width:180px;height:16px;border:2px inset #767676;padding:1px 2px;font:12px Arial,sans-serif;box-sizing:content-box}\n    .yt06 select{font:12px Arial,sans-serif;max-width:100%;border:1px solid #767676;background:#fff;color:#000}\n    .yt06 .y6s{font-size:11px;line-height:14px}\n    .yt06 .y6g label{margin-right:12px;white-space:nowrap}\n    .yt06 .y6g input{vertical-align:-2px;margin:0 3px 0 0}\n    .yt06 .y6ck{display:flex;align-items:center;gap:4px}\n    .yt06 .y6err{background:#ffc;border:1px solid #fc0;color:#c00;font-weight:700;padding:6px 8px;margin:0 0 8px;display:none}\n    .yt06 .y6err.on{display:block}\n    .yt06 .y6side{margin-top:14px;padding:0 4px}\n    .yt06 .y6side h2{font:700 14px Arial,sans-serif;color:#333;margin:0 0 4px}\n    .yt06 .y6side .y6li{font:700 12px Arial,sans-serif;color:#03c;margin:0 0 4px}\n    .yt06 .y6side ul{margin:4px 0 8px 22px;padding:0;line-height:15px}\n    .yt06 .y6ft{text-align:center;font-size:11px;margin-top:20px;line-height:18px}\n    .yt06 .y6ft a{margin:0 2px}\n    .yt06 .y6cp{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:6px;font-size:11px}\n  </style>";
