// Social media accounts in the game: passwords and password reuse, data breaches, accounts that get
// hacked or banned, appeals, usernames and their value, fame and fans, and buying and selling accounts
// (including the account market).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. PASSWORDS AND THE PASSWORD CARD (line 32)
//  2. DATA BREACHES (line 83)
//  3. STUFFING, GUESSING AND HACKED ACCOUNTS (line 321)
//  4. BANS, RESTORES AND APPEALS (line 693)
//  5. EMAIL HACKS (line 806)
//  6. BANK HACKS AND THE SPOUSE (line 909)
//  7. BANK APPEALS, EMAIL LOGIN AND EMAIL RECOVERY (line 1061)
//  8. USERNAMES: RANDOM NAMES, ABOUT ME AND RENAMING (line 1294)
//  9. USERNAME VALUE AND FAMILY ACCOUNTS (line 1466)
//  10. BAD NAMES AND THE BAN POLICY (line 1828)
//  11. POLICY APPEALS AND SELLING ACCOUNTS (line 2066)
//  12. FAME AND THE BIG PLATFORMS (line 2268)
//  13. ARTISTS AND RECORD LABELS (line 2308)
//  14. NAMES, FAME AND FANS (line 2345)
//  15. ARTIST OFFERS (line 2517)
//  16. BUYERS AND SALES (line 2598)
//  17. HACKS AND SWAT CALLS (line 2755)
//  18. NPC OWNERS AND FRIEND REQUESTS (line 2873)
//  19. SEARCHING AND DIGGING FOR OWNERS (line 3000)
//  20. BUYING AND HAGGLING (line 3198)
//  21. THE ACCOUNT MARKET (line 3387)

// =================================================================================================
// 1. PASSWORDS AND THE PASSWORD CARD
// =================================================================================================
function askPw(siteKey, siteName, done) {
  pwCard(siteName, (newPw) => {
    const acct = state.social[siteKey];
    if (acct) {
      acct.pw = newPw;
      acct.pwY = socYear();
    }
    if (done) {
      done();
    }
  });
}
// Passwords are 6 to 24 characters long (the input stops at 24; shorter ones are refused).
function pwCard(siteName, save, curPw, siteKey) {
  setTimeout(() => {
    ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Social</div>\n        <h4><img src="emoji/1f512.png" alt=""><span>Password</span></h4>\n        <div class="lead">${curPw ? `Change the password for your ${siteName} account.` : `Pick a password for your ${siteName} account.`}<br><br>Using the same password everywhere is easy to remember, until one of those sites gets hacked.</div>\n        <label class="hr-lab">Password:</label><div class="hr-sel txt"><input id="pwIn" maxlength="24" autocomplete="off" spellcheck="false"\n          style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px" value="${escAttr(curPw || usualPw())}"></div>\n        <div class="lead" id="pwHint" style="font-size:14px;margin:10px 0 18px"></div>\n        <button class="jm-apply ev-btn" id="pwGen">Make a strong password</button><button class="jm-apply ev-btn" id="socGo">Use this password</button>`;
    ev.style.overflow = "visible";
    const closeCard = () => {
      evWrap.classList.remove("open");
      ev.style.overflow = "";
    };
    const input = document.getElementById("pwIn");
    const hint = document.getElementById("pwHint");
    const update = () => {
      const reused = pwReuse(input.value, siteKey);
      hint.textContent = reused
        ? `You already use this password on ${reused} other account${reused > 1 ? "s" : ""}.`
        : "You don't use this password anywhere else.";
    };
    input.oninput = update;
    update();
    document.getElementById("pwGen").onclick = () => {
      play("choice");
      input.value = uniquePw();
      update();
    };
    document.getElementById("propX").onclick = closeCard;
    document.getElementById("socGo").onclick = () => {
      const typed = input.value.trim();
      closeCard();
      if (typed.length < 6) {
        return notice("Too short", "Passwords need at least 6 characters.", null, true);
      }
      save(typed);
    };
    evWrap.classList.add("open");
  }, 60);
}
// =================================================================================================
// 2. DATA BREACHES
// =================================================================================================
const BREACHES = [
  [
    "reddit",
    2007,
    2018,
    1,
    "an old 2007 backup of our database, including usernames, email addresses and scrambled passwords, was stolen",
  ],
  [
    "myspace",
    2008,
    2016,
    1,
    "usernames, email addresses and passwords from accounts made before June 2013 were stolen and put up for sale online",
  ],
  [
    "psn",
    2011,
    2011,
    1,
    "an attacker broke into the PlayStation Network and took account details, including names, email addresses, birthdates and passwords. PSN was taken offline for 23 days",
  ],
  [
    "steam",
    2011,
    2011,
    1,
    "intruders got into a Steam database containing usernames, scrambled passwords and email addresses",
  ],
  ["linkedin", 2012, 2012, 1, "millions of LinkedIn passwords were stolen and posted online"],
  [
    "leagueoflegends",
    2012,
    2012,
    1,
    "attackers took usernames, email addresses and scrambled passwords from some of our servers",
  ],
  [
    "battlenet",
    2012,
    2012,
    1,
    "attackers got into our network and took email addresses, security answers and scrambled passwords",
  ],
  ["tumblr", 2013, 2016, 1, "a set of email addresses and scrambled passwords from early 2013 was stolen"],
  ["neopets", 2013, 2016, 1, "usernames, email addresses and passwords from Neopets accounts were stolen"],
  [
    "twitter",
    2018,
    2018,
    0,
    "a bug stored passwords unmasked in an internal log. We fixed it and found no sign anyone misused them, but we recommend changing your password",
  ],
  [
    "instagram",
    2019,
    2019,
    0,
    "some passwords were stored in a readable format on our internal systems. Nobody outside the company saw them, but we recommend changing your password",
  ],
  [
    "webkinz",
    2019,
    2019,
    1,
    "the Webkinz World forums were hacked and usernames and scrambled passwords were taken",
  ],
  [
    "animaljam",
    2020,
    2020,
    1,
    "a database with usernames, email addresses and scrambled passwords was stolen from a third-party service we use",
  ],
  [
    "neopets",
    2022,
    2022,
    1,
    "a database with account details, including passwords, was stolen and offered for sale",
  ],
];
function breachYear() {
  const year = socYear();
  const leaks = (state.leaks ||= []);
  let found = null;
  for (const [leakSite, pwYear, leakYear, active, note] of BREACHES) {
    if (year < pwYear) {
      continue;
    }
    const key = `${leakSite}:${pwYear}`;
    for (const siteKey in state.social) {
      if (socBase(siteKey) !== leakSite) {
        continue;
      }
      const acct = state.social[siteKey];
      const seen = (acct.breach ||= {});
      const siteName = socOf(siteKey)[1];
      if (acctMade(acct) > pwYear) {
        seen[key] = "n/a";
        continue;
      }
      if (active && !seen[key]) {
        seen[key] = "leaked";
        leaks.push({
          pw: pwAt(siteKey, pwYear),
          site: siteName,
          y: pwYear,
        });
      } else {
        seen[key] ||= "leaked";
      }
      if (year < leakYear || seen[key] === "told") {
        continue;
      }
      seen[key] = "told";
      const samePw = active && pwOf(siteKey) === pwAt(siteKey, pwYear);
      if (samePw) {
        setPw(siteKey, uniquePw());
      }
      if (acct.email) {
        mailTo(
          acct.email,
          siteName,
          pwYear === leakYear
            ? `Important: ${siteName} security incident`
            : `Important information about your ${siteName} account`,
          `${pwYear === leakYear ? "We recently discovered that" : `We recently learned that in ${pwYear},`} ${note}.${samePw ? " As a precaution, we've reset your password. You'll need to make a new one next time you sign in." : ""}${active ? " If you used the same password on any other site, change it there right away." : ""}`,
        );
      }
      say(
        `${siteName} told me my account data was ${active ? "stolen" : "exposed"} in a ${pwYear === leakYear ? "" : `${pwYear} `}data breach.`,
      );
      if (!found && year - leakYear <= 1) {
        found = {
          k: siteKey,
          n: siteName,
          by: pwYear,
          leaks: active,
          pw: pwAt(siteKey, pwYear),
        };
      }
    }
  }
  if (found) {
    queuePopup(() => breachCard(found));
  }
  stuffYear();
}
function breachCard({ k: siteKey, n: siteName, by: year, leaks: leaks, pw: pw }) {
  const otherSites = leaks ? pwUses(pw).filter((site) => site !== siteKey) : [];
  const mailAccts = leaks ? mailPwUses(pw).filter((acct) => !acct.hacked) : [];
  if (mailAccts.length) {
    const names = [...new Set(otherSites.map((key) => socOf(key)[1]))].slice(0, 3);
    const total = otherSites.length + mailAccts.length;
    return jCard({
      tag: "Social",
      iconSrc: socIcon(socBase(siteKey)),
      title: "Data breach",
      surprise: false,
      lead: `${siteName} was hacked${year < socYear() - 1 ? ` back in ${year}` : ""} and your password leaked.<br><br>You use the same password on ${mailAccts.map((acct) => acct.addr).join(", ")}${names.length ? ` and ${names.join(", ")}` : ""}. Hackers try leaked passwords everywhere, and whoever gets into your email can get into everything linked to it.`,
      choices: [
        [
          "Change it everywhere",
          () => {
            otherSites.forEach((site) => setPw(site, uniquePw()));
            if (bankPwOf() === pw) {
              state.bankPw = uniquePw();
              state.bankPwY = socYear();
            }
            mailAccts.forEach((acct) => {
              acct.pw = uniquePw();
              acct.pwY = socYear();
            });
            say(`My ${siteName} password leaked, so I changed it everywhere I used it, including my email.`);
            notice(
              "Locked down",
              `You changed your password on ${total} account${total > 1 ? "s" : ""}.`,
              null,
              true,
            );
          },
        ],
        [
          "Ignore it",
          () => {
            say(
              `My ${siteName} password leaked in a data breach. I didn't change it anywhere, not even on my email.`,
            );
          },
        ],
      ],
    });
  }
  if (!otherSites.length) {
    return notice(
      "Data breach",
      `${siteName} was ${leaks ? "hacked" : "caught storing passwords badly"}${year < socYear() - 1 ? ` back in ${year}` : ""}, and your account was affected.${leaks ? " Your password there was reset, and you don't use it anywhere else, so you're safe." : " Changing your password is a good idea."}`,
      null,
      true,
    );
  }
  jCard({
    tag: "Social",
    iconSrc: socIcon(socBase(siteKey)),
    title: "Data breach",
    surprise: false,
    lead: `${siteName} was hacked${year < socYear() - 1 ? ` back in ${year}` : ""} and your password leaked.<br><br>You use the same password on ${otherSites.length} other account${otherSites.length > 1 ? "s" : ""} (${[...new Set(otherSites.map((key) => socOf(key)[1]))].slice(0, 4).join(", ")}). Hackers try leaked passwords everywhere.`,
    choices: [
      [
        "Change it everywhere",
        () => {
          otherSites.forEach((site) => setPw(site, uniquePw()));
          if (bankPwOf() === pw) {
            state.bankPw = uniquePw();
            state.bankPwY = socYear();
          }
          say(`My ${siteName} password leaked, so I changed it everywhere I used it.`);
          notice(
            "Locked down",
            `You changed your password on ${otherSites.length} account${otherSites.length > 1 ? "s" : ""}.`,
            null,
            true,
          );
        },
      ],
      [
        "Ignore it",
        () => {
          say(`My ${siteName} password leaked in a data breach. I didn't change it anywhere.`);
        },
      ],
    ],
  });
}
// =================================================================================================
// 3. STUFFING, GUESSING AND HACKED ACCOUNTS
// =================================================================================================
function stuffYear() {
  const year = socYear();
  const leaks = (state.leaks || []).filter((old) => year - old.y <= 8);
  if (!leaks.length || state.prison) {
    return;
  }
  const byPw = new Map(leaks.map((old) => [old.pw, old]));
  let found = null;
  for (const siteKey in state.social) {
    const acct = state.social[siteKey];
    if (acct.banned || socEnded(siteKey) || acct.twofa || !socOf(siteKey)) {
      continue;
    }
    const leak = byPw.get(pwOf(siteKey));
    if (!leak) {
      continue;
    }
    const value = notSocial(siteKey) ? 0 : nameValue(handleOf(siteKey), siteKey);
    const odds = value >= 1000 ? 0.5 : notSocial(siteKey) ? 0.15 : 0.1;
    if (chance(odds) && (!found || value > found.v)) {
      found = {
        k: siteKey,
        v: value,
        l: leak,
      };
    }
  }
  if (found) {
    queueRoll(() => stuffCard(found.k, found.v, found.l));
  }
}
function stuffCard(siteKey, value, leak) {
  const acct = state.social[siteKey];
  if (!acct) {
    return;
  }
  const base = socBase(siteKey);
  const [, siteName, info] = socOf(siteKey);
  const place = pickR([
    "Russia",
    "Brazil",
    "Vietnam",
    "Nigeria",
    "Romania",
    "Indonesia",
    "an unknown device",
  ]);
  setPw(siteKey, uniquePw());
  if (notSocial(siteKey)) {
    say(`Someone got into my ${siteName} account with a password that leaked in the ${leak.site} breach.`);
    return notice(
      "Account hacked",
      `Someone in ${place} logged into your ${siteName} account using the password you also used on ${leak.site}, which leaked in its ${leak.y} breach. You reset your password and kicked them out.`,
      null,
      true,
    );
  }
  if (value >= 1000) {
    const handle = loseHandle(siteKey);
    return jCard({
      tag: "Social",
      iconSrc: socIcon(base),
      title: "Account stolen",
      surprise: true,
      lead: `Hackers logged into your ${siteName} account @${handle} using the same password you used on ${leak.site}, which leaked in its ${leak.y} data breach. They moved @${handle} to their own account and left you with @${acct.handle}.<br><br>What will you do?`,
      choices: [
        [
          `Report it to ${siteName}`,
          () => {
            if (chance(0.25)) {
              acct.handle = handle;
              say(`${siteName} gave me back @${handle} after hackers stole it with a leaked password.`);
              return notice(
                "Recovered",
                `${siteName} support restored @${handle} to your account.`,
                null,
                true,
              );
            }
            say(
              `Hackers stole my ${siteName} username @${handle} with a password leaked in the ${leak.site} breach. Support couldn't help.`,
            );
            notice("No luck", `${siteName} support couldn't do anything. @${handle} is gone.`, null, true);
          },
        ],
        [
          "Let it go",
          () => {
            say(
              `Hackers stole my ${siteName} username @${handle} with a password leaked in the ${leak.site} breach.`,
            );
            notice("Gone", `@${handle} is gone.`, null, true);
          },
        ],
      ],
    });
  }
  const mischief = hackMischief(siteKey, 0.05, 0.2);
  say(
    `Hackers got into my ${siteName} account with a password leaked in the ${leak.site} breach and ${mischief.log}.`,
  );
  notice(
    "Account hacked",
    `Someone in ${place} logged into your ${siteName} account using the password you also used on ${leak.site}, which leaked in its ${leak.y} breach. They ${mischief.text} before you got back in.<br><br>You reset your password.${mischief.after}`,
    null,
    true,
  );
}
function hackMischief(siteKey, minPct = 0.03, maxPct = 0.15) {
  const acct = state.social[siteKey];
  const [, info, label] = socOf(siteKey);
  const base = socBase(siteKey);
  const gaming = GAMING.has(base);
  const year = socYear();
  const lost = Math.round((acct.subs || 0) * (minPct + Math.random() * (maxPct - minPct)));
  const lostText = lost
    ? `<br><br>You lost ${fmtN(lost)} ${lost === 1 ? label.replace(/s$/, "") : label}.`
    : "";
  const insult = pickR([
    "you all suck lol",
    "this game is trash and so r u",
    "hacked lmao get rekt",
    "L + ratio + you got hacked",
  ]);
  const actions = gaming
    ? [
        () => {
          acct.about = base === "roblox" && year >= 2009 ? rbxFilter(`${insult} shit`) : `${insult} shit`;
          return {
            text: "changed your About Me to swear words",
            log: "changed my about me to swear words",
            after:
              base === "roblox" && year >= 2009
                ? "<br><br>Roblox's filter turned most of it into ####, but you should fix it."
                : "<br><br>Change it before a moderator sees it.",
          };
        },
        ...(base === "roblox" && (rbxOf(siteKey).robux || 0) > 0
          ? [
              () => {
                const robloxAcct = rbxOf(siteKey);
                const robux = robloxAcct.robux;
                robloxAcct.robux = 0;
                return {
                  text: `spent all your Robux (R$ ${fmtN(robux)}) on junk`,
                  log: "spent all my Robux",
                  after: "",
                };
              },
            ]
          : []),
        ...(base === "roblox" && (rbxOf(siteKey).inv || []).length
          ? [
              () => {
                const robloxAcct = rbxOf(siteKey).inv.pop();
                return {
                  text: `traded away your ${robloxAcct.name || "item"} to their own account`,
                  log: `traded away my ${robloxAcct.name || "item"}`,
                  after: "",
                };
              },
            ]
          : []),
        () => {
          run();
          return {
            text: "sent rude messages to everyone on your friends list",
            log: "sent rude messages to my friends",
            after: lostText,
          };
        },
        () => ({
          text: "changed your avatar to something ridiculous and wore it around every game",
          log: "messed with my avatar",
          after: "",
        }),
      ]
    : [
        () => {
          run();
          return {
            text: "posted a bunch of embarrassing stuff from your account",
            log: "posted embarrassing stuff from my account",
            after: lostText,
          };
        },
        () => {
          run();
          return {
            text: `messaged all your ${label} weird links`,
            log: `messaged my ${label} weird links`,
            after: lostText,
          };
        },
        () => {
          acct.about = `${insult} shit`;
          return {
            text: "changed your bio to swear words",
            log: "changed my bio to swear words",
            after: "<br><br>Change it back before people screenshot it.",
          };
        },
        () => {
          run();
          return {
            text: "started fights in the comments of famous people's posts as you",
            log: "started fights in comments as me",
            after: lostText,
          };
        },
      ];
  function run() {
    acct.subs = Math.max(0, (acct.subs || 0) - lost);
    acct.fake = Math.min(acct.fake || 0, acct.subs);
  }
  return pickR(actions)();
}
function guessReach(year, value) {
  const reach =
    year < 2000
      ? 3
      : year < 2009
        ? 4 + (year - 2000) * 0.3
        : year < 2015
          ? 7 + (year - 2009) * 0.35
          : Math.min(12, 9.1 + (year - 2015) * 0.2);
  return Math.min(11.5, reach + (value >= 1000 ? Math.min(3, Math.log10(value) - 2) : 0));
}
function guessYear() {
  const year = socYear();
  if (state.prison) {
    return;
  }
  let found = null;
  for (const siteKey in state.social) {
    const acct = state.social[siteKey];
    if (acct.banned || acct.twofa || socEnded(siteKey) || !socOf(siteKey)) {
      continue;
    }
    const strength = pwStrength(pwOf(siteKey));
    const value = notSocial(siteKey) ? 0 : nameValue(handleOf(siteKey), siteKey);
    const gap = guessReach(year, value) - strength;
    if (gap <= 0) {
      continue;
    }
    const odds = Math.min(0.85, 0.04 + gap * 0.12) * (value >= 1000 ? 1.3 : 1);
    if (chance(odds) && (!found || value > found.v)) {
      found = {
        k: siteKey,
        v: value,
        g: strength,
      };
    }
  }
  if (found) {
    queueRoll(() => hackedAcct(found.k, found.v));
  }
}
const HACK_DOMAINS = [
  "protonmail.ch",
  "tutanota.com",
  "yandex.ru",
  "mail.ru",
  "mailinator.com",
  "guerrillamail.com",
  "gmx.com",
  "outlook.com",
];
function hackedAcct(siteKey, value) {
  const acct = state.social[siteKey];
  if (!acct || acct.banned) {
    return;
  }
  const roll = Math.random();
  const outcome = roll < 0.35 ? "kicked" : roll < 0.6 ? "spam" : roll < 0.82 ? "changed" : "locked";
  const [, siteName, info] = socOf(siteKey);
  const year = socYear();
  if (notSocial(siteKey)) {
    setPw(siteKey, uniquePw());
    if (acct.email) {
      mailTo(
        acct.email,
        siteName,
        "New sign-in to your account",
        `Someone signed in to your ${siteName} account from a new device. We've signed everyone out and reset your password.`,
        null,
        true,
      );
    }
    say(`Someone guessed my ${siteName} password and was watching on my account.`);
    return notice(
      "Account hacked",
      `Someone guessed your ${siteName} password and was watching on your account. ${siteName} signed them out and reset your password.`,
      null,
      true,
    );
  }
  if (outcome === "kicked") {
    setPw(siteKey, uniquePw());
    if (acct.email) {
      mailTo(
        acct.email,
        siteName,
        "New sign-in to your account",
        `There was a sign-in to @${showHandle(siteKey)} from a new device. If this wasn't you, change your password.`,
        null,
        true,
      );
    }
    say(`Someone got into my ${siteName} account, but I caught it and kicked them out.`);
    return notice(
      "Hacker kicked out",
      `Someone guessed your ${siteName} password and logged in, but you got the sign-in alert, changed your password and kicked them out before they did anything.`,
      null,
      true,
    );
  }
  if (outcome === "spam") {
    setPw(siteKey, uniquePw());
    const mischief = hackMischief(siteKey);
    say(`Hackers got into my ${siteName} account and ${mischief.log} before I got it back.`);
    return notice(
      "Account hacked",
      `Someone guessed your ${siteName} password and ${mischief.text} before you got back in and changed your password.${mischief.after}`,
      null,
      true,
    );
  }
  const mail = `${pickR(["acct", "rec", "swap", "og", "xx", "zz"])}${rint(100, 99999)}@${pickR(HACK_DOMAINS.filter((domain) => year >= 2013 || domain !== "tutanota.com"))}`;
  acct.banned = true;
  acct.banAge = state.age;
  acct.hackWhy = outcome;
  acct.hackY = year;
  acct.appealAt = 0;
  if (outcome === "changed") {
    acct.hackMail = mail;
  }
  if (outcome === "changed" && value >= 1000) {
    acct.hackHandle = loseHandle(siteKey);
  }
  const handle = acct.hackHandle;
  if (acct.email) {
    mailTo(
      acct.email,
      siteName,
      outcome === "changed"
        ? "Your account information was changed"
        : "We locked your account to keep it safe",
      outcome === "changed"
        ? `The email address on your ${siteName} account was changed to ${mail}.${handle ? ` Your username was also changed from @${handle}.` : ""} If you didn't make this change, your account may have been compromised. Submit an appeal to recover it.`
        : `We noticed sign-ins to your ${siteName} account that look like someone guessing your password, so we've deactivated it for your safety. Submit an appeal to get it back.`,
      null,
      true,
    );
  }
  say(
    outcome === "changed"
      ? `Someone guessed my ${siteName} password and changed the account's email to ${mail}.`
      : `${siteName} locked my account after someone kept guessing my password.`,
  );
  notice(
    outcome === "changed" ? "Account hijacked" : "Account locked",
    outcome === "changed"
      ? `Someone guessed your ${siteName} password and changed the account's email to ${mail}.${handle ? ` They also took @${handle}.` : ""}<br><br>The account is disabled until you appeal. Check your email.`
      : `${siteName} deactivated your account for your safety after someone tried to guess your password.<br><br>Appeal to get it back. Check your email.`,
    null,
    true,
  );
}
// =================================================================================================
// 4. BANS, RESTORES AND APPEALS
// =================================================================================================
function restoreAcct(siteKey) {
  const acct = state.social[siteKey];
  if (acct) {
    acct.banned = false;
    acct.hackWhy = acct.hackMail = acct.hackHandle = null;
    delete acct.banWhy;
    delete acct.banAge;
    acct.appealAt = 0;
    acct.restoredAt = state.age;
  }
}
const BAN_WAIT_MAX = {
  bots: 0.45,
  locked: 0.15,
  kicked: 0.15,
  spam: 0.15,
  changed: 0.3,
  inactive: 0.45,
  oldname: 0.45,
  edgy: 0.4,
  about: 0.4,
  offensive: 0.3,
  trademark: 0.25,
  evasion: 0.2,
};
function banWait(acct) {
  acct.banAge ??= state.age;
  return state.age - acct.banAge;
}
function waitBoost(acct, fast) {
  const wait = banWait(acct);
  if (wait < 5) {
    return 0;
  }
  const why = acct.hackWhy || acct.banWhy || "bots";
  return (BAN_WAIT_MAX[why] ?? 0.3) * (0.25 + Math.min(1, (wait - 5) / 14) * 0.75) * (fast ? 0.3 : 1);
}
const waitNote = (acct) => (banWait(acct) >= 5 ? ` after waiting ${banWait(acct)} years` : "");
const showAcct = (siteKey) => {
  if (state.social[siteKey] && !state.dead) {
    screen.classList.add("open");
    openSocialAccount(siteKey);
  }
};
function hackAppealCard(siteKey, extra) {
  const acct = state.social[siteKey];
  const [, siteName] = socOf(siteKey);
  socSelCard({
    icon: socIcon(socBase(siteKey)),
    title: "Appeal",
    lead:
      acct.hackWhy === "changed"
        ? `Someone changed the email on your ${siteName} account to ${acct.hackMail}. Prove the account is yours to get it back.`
        : `${siteName} deactivated your account for your safety. Prove the account is yours to get it back.`,
    label: "Pick your appeal:",
    opts: ["Send proof of ID", "Answer my security questions", "Send an angry message"],
    btn: "Submit appeal",
    onGo: (choice) => {
      if (state.age < acct.appealAt) {
        return notice(
          "Too soon",
          `${siteName} won't look at another appeal yet. You can try again at age ${acct.appealAt}.`,
          null,
          true,
        );
      }
      const odds = Math.min(
        0.95,
        [acct.hackWhy === "locked" ? 0.8 : 0.6, acct.hackWhy === "locked" ? 0.65 : 0.45, 0.08][choice] +
          waitBoost(acct, choice === 2),
      );
      const note = waitNote(acct);
      if (chance(odds)) {
        const handle = acct.hackHandle && chance(0.6) ? acct.hackHandle : null;
        if (handle) {
          acct.handle = handle;
        }
        restoreAcct(siteKey);
        setPw(siteKey, uniquePw());
        say(`${siteName} gave my account back after I appealed${note}${handle ? `, with @${handle}` : ""}.`);
        if (acct.email) {
          mailTo(
            acct.email,
            siteName,
            "Your account has been restored",
            `Your ${siteName} account is yours again. We've set a new password for you.${handle ? ` Your username @${handle} was restored.` : ""}`,
            null,
            true,
          );
        }
        notice(
          "Recovered",
          `${siteName} restored your account${handle ? ` and gave you back @${handle}` : ""}. You have a new, strong password.`,
          () => showAcct(siteKey),
          true,
        );
        return;
      }
      const pick = rint(1, 2);
      acct.appealAt = state.age + pick;
      say(`${siteName} denied my appeal to get my hacked account back.`);
      notice(
        "Appeal denied",
        `${siteName} couldn't confirm the account is yours. You can try again in ${pick} year${pick > 1 ? "s" : ""}.`,
        null,
        true,
      );
    },
  });
}
// =================================================================================================
// 5. EMAIL HACKS
// =================================================================================================
function emailHackYear() {
  const year = socYear();
  const emails = state.emails || [];
  if (!emails.length || state.prison) {
    return;
  }
  const byPw = new Map((state.leaks || []).filter((old) => year - old.y <= 8).map((old) => [old.pw, old]));
  let found = null;
  for (const mail of emails) {
    if (mail.hacked || (mail.made || 0) > year) {
      continue;
    }
    const pw = emailPwOf(mail);
    const leaked = byPw.get(pw);
    const value = nameValue(mail.addr.split("@")[0], mail.prov);
    const gap = guessReach(year, value) - pwStrength(pw);
    const odds = Math.max(leaked ? 0.2 : 0, gap > 0 ? Math.min(0.6, 0.03 + gap * 0.1) : 0);
    if (odds && chance(odds) && (!found || value > found.v)) {
      found = {
        e: mail,
        v: value,
        l: leaked || null,
      };
    }
  }
  if (found) {
    queueRoll(() => emailHackedCard(found.e, found.l));
  }
}
function emailHackedCard(mail, leak, hacker) {
  if (!mail || mail.hacked) {
    return;
  }
  const where =
    (hacker && hacker.hacked && hacker.hacked.where) ||
    pickR(["Russia", "Brazil", "Vietnam", "Nigeria", "Romania", "Indonesia", "an unknown device"]);
  const skill = hacker
    ? Math.max(2, (hacker.hacked && hacker.hacked.skill) || 2)
    : chance(0.5)
      ? 1
      : chance(0.6)
        ? 2
        : 3;
  const had = {
    q: !!mail.sec && !!mail.sec.q,
    phone: !!mail.phone,
    backup: mail.backup || null,
  };
  const kinds = ["q", "phone", "backup"].filter((kind) => had[kind]);
  const changed = skill === 3 ? kinds : skill === 2 && kinds.length ? [pickR(kinds)] : [];
  if (hacker && !changed.includes("backup") && had.backup) {
    changed.push("backup");
  }
  mail.hacked = {
    y: socYear(),
    how: hacker ? "backup" : leak ? "leak" : "guess",
    site: leak ? leak.site : null,
    via: hacker ? hacker.addr : null,
    recAt: 0,
    skill: skill,
    had: had,
    changed: changed,
    where: where,
  };
  mail.pw = uniquePw();
  mail.pwY = socYear();
  say(
    hacker
      ? `Hackers who got into my backup email ${hacker.addr} used it to reset the password on my main email ${mail.addr}.`
      : leak
        ? `Someone got into my email ${mail.addr} with a password that leaked in the ${leak.site} breach and changed the password.`
        : `Someone guessed the password to my email ${mail.addr} and changed it. I can't log in anymore.`,
  );
  notice(
    "Email hacked",
    (hacker
      ? `The hackers who took over ${hacker.addr} saw it was the backup for ${mail.addr}. They sent a password reset link to it and took over ${mail.addr} too.`
      : leak
        ? `Someone in ${where} signed in to ${mail.addr} using the password you also used on ${leak.site}, which leaked in its ${leak.y} breach.`
        : `Someone in ${where} guessed the password to ${mail.addr}.`) +
      " They changed the password, so you can't log in anymore.<br><br>Try recovering it in the Email section of Assets.",
    null,
    true,
  );
  for (const next of (state.emails || []).filter(
    (other) => other !== mail && !other.hacked && other.backup === mail.addr,
  )) {
    if (chance(0.75)) {
      queueRoll(() => emailHackedCard(next, null, mail), true);
    }
  }
  const sites = Object.keys(state.social).filter((site) => {
    const acct = state.social[site];
    return acct.email === mail.addr && !acct.banned && !acct.twofa && !socEnded(site) && socOf(site);
  });
  if (sites.length && chance(0.4)) {
    const victim = pickR(sites);
    queueRoll(() => hackedAcct(victim, notSocial(victim) ? 0 : nameValue(handleOf(victim), victim)));
  }
}
// =================================================================================================
// 6. BANK HACKS AND THE SPOUSE
// =================================================================================================
function bankHackYear() {
  const year = socYear();
  if (
    state.age < 13 ||
    !bankOpen() ||
    state.prison ||
    state.dead ||
    (state.bankHack && !state.bankHack.done)
  ) {
    return;
  }
  const money = state.money + accts().reduce((sum, acct) => sum + (acct.bal || 0), 0);
  if (money < localPrice(200)) {
    return;
  }
  const pw = bankPwOf();
  const leak = (state.leaks || []).find((old) => year - old.y <= 8 && old.pw === pw);
  const loot = money >= localPrice(50000) ? 4000 : money >= localPrice(5000) ? 1200 : 300;
  const gap = guessReach(year, loot) - pwStrength(pw);
  const bankMail = bankEmail();
  const odds =
    Math.max(
      leak ? 0.14 : 0,
      gap > 0 ? Math.min(0.35, 0.02 + gap * 0.07) : 0,
      bankMail && bankMail.hacked ? 0.4 : 0,
    ) * 0.75;
  if (odds && chance(odds)) {
    queueRoll(() => bankHackedCard(leak));
  }
}
function bankHackedCard(leak) {
  const bank = bankFor();
  const year = socYear();
  const funded = accts().filter((acct) => acct.bal > 0);
  const total = state.money + funded.reduce((sum, acct) => sum + acct.bal, 0);
  if (total < 1) {
    return;
  }
  const acctNo = `****${rint(1000, 9999)}`;
  if (state.money > 0) {
    txNote = {
      memo: "transfer",
      type: "Outgoing Wire",
      desc: `WIRE TRANSFER TO EXT ACCT ${acctNo}`,
    };
    state.money = 0;
  }
  funded.forEach((acct) => {
    sideTx(acct.num, -acct.bal, "Outgoing Wire", `WIRE TRANSFER TO EXT ACCT ${acctNo}`);
    acct.bal = 0;
  });
  state.bankPw = uniquePw();
  state.bankPwY = year;
  state.bankHack = {
    amt: total,
    y: year,
    age: state.age,
    tries: 0,
    appealAt: state.age,
    done: false,
    how: leak ? "leak" : "guess",
    site: leak ? leak.site : null,
  };
  renderStats();
  bankMailTo(
    bank,
    "Unusual activity on your account",
    `We detected transfers of ${usd(total)} out of your accounts to an outside account ending in ${acctNo.slice(4)}. We've locked online banking and reset your password. If you didn't make these transfers, file a dispute right away.`,
    bankAddr(),
    true,
  );
  say(
    leak
      ? `Hackers broke into my ${bank} account with a password that leaked in the ${leak.site} breach and stole ${usd(total)}.`
      : `Hackers guessed my ${bank} password and stole ${usd(total)} from my accounts.`,
  );
  notice(
    "Bank account hacked",
    `${leak ? `Someone logged into your ${bank} account using the password you also used on ${leak.site}, which leaked in its ${leak.y} breach.` : `Someone guessed your ${bank} online banking password.`} They wired out all of your money: ${usd(total)}.<br><br>You can dispute the transfers with your bank (Assets → Bank).`,
    null,
    true,
  );
  const spouse = (state.lovers || []).find((lover) => lover.married && !lover.dead && !lover.ex);
  if (spouse) {
    queueRoll(() => spouseBankFight(spouse, total));
  }
}
const BANK_FIGHT = [
  "You used the same password for everything, didn't you? Our whole savings is GONE!",
  "How could you let someone empty OUR bank account?!",
  "That was our money. Our rent, our groceries, everything!",
  "I told you to change that password years ago!",
  "We share that account! You don't get to be careless with it!",
  "Do you even know how long it took us to save that?",
  "I can't believe I trusted you with our finances.",
  "What are we supposed to do now? Live on nothing?",
  "Your password was probably 'password123', wasn't it?",
  "Don't you dare tell me this isn't your fault!",
  "I'm so angry I can't even look at you right now.",
  "Every cent we had is gone because of you!",
  "Our kids could have gone to college with that money!",
  "I am never letting you near our money again.",
];
function spouseBankFight(lover, amount) {
  if (lover.dead || !lover.married) {
    return;
  }
  const title = loverTitle(lover);
  const female = lover.g === "f";
  const pronoun = female ? "She" : "He";
  const objPronoun = female ? "her" : "him";
  const options = [...BANK_FIGHT]
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map((text) => `"${text}"`)
    .join("<br><br>");
  const answer = (done) => {
    lover.rel = 0;
    say(`My ${title}, ${lover.first}, was furious that our joint bank account got hacked. ${done}`);
    renderStats();
    notice(
      "Relationship ruined",
      `${lover.first} is livid. Your relationship has hit rock bottom.`,
      null,
      true,
    );
  };
  jCard({
    tag: title,
    person: {
      name: `${lover.first} ${lover.last}`,
      look: lover.look,
      g: lover.g,
      age: loverAge(lover),
      mood: "angry",
    },
    iconSrc: "emoji/1f92c.png",
    title: "Argument",
    lead: `Your ${title}, ${lover.first}, found out hackers emptied your joint account (${usd(amount)}).<br><br>${options}<br><br>What will you do?`,
    surprise: true,
    bars: [["Relationship", lover.rel]],
    choices: [
      [`Apologize to ${objPronoun}`, () => answer("I apologized, but it didn't help.")],
      ["Blame the hackers", () => answer(`${pronoun} said it was still my fault.`)],
      ["Argue back", () => answer("We had a huge fight about it.")],
      ["Promise to get it back", () => answer(`${pronoun} didn't believe me.`)],
    ],
  });
}
// =================================================================================================
// 7. BANK APPEALS, EMAIL LOGIN AND EMAIL RECOVERY
// =================================================================================================
function bankAppealCard() {
  const claim = state.bankHack;
  const bank = bankFor();
  if (!claim || claim.done) {
    return;
  }
  if (state.age < claim.appealAt) {
    return notice(
      "Under review",
      `${bank} is still looking at your last dispute. Try again next year.`,
      null,
      true,
    );
  }
  const choices = [
    ["File a fraud claim online", 0.5],
    ["Call the fraud department", 0.4],
    ["Go to a branch in person", 0.6],
  ];
  socSelCard({
    icon: "emoji/1f3e6.png",
    title: "Dispute Transfers",
    tag: "Bank",
    lead: `Hackers wired ${usd(claim.amt)} out of your ${bank} accounts. Ask the bank to give it back.`,
    label: "How:",
    opts: choices.map((opt) => opt[0]),
    btn: "Dispute",
    onGo: (index) => {
      claim.tries++;
      claim.appealAt = state.age + 1;
      if (chance(choices[index][1])) {
        claim.done = true;
        if (chance(0.6)) {
          txNote = {
            memo: "refund",
            type: "Fraud Credit",
            desc: "FRAUD CLAIM CREDIT",
          };
          state.money += claim.amt;
          renderStats();
          bankSound();
          bankMailTo(
            bank,
            "Your dispute was resolved",
            `We've finished investigating and credited ${usd(claim.amt)} back to your checking account.`,
            bankAddr(),
            true,
          );
          say(`${bank} investigated and gave me back the ${usd(claim.amt)} hackers stole.`);
          return notice(
            "Money returned",
            `${bank} investigated and returned all ${usd(claim.amt)} to your checking account.`,
            openBank,
            true,
          );
        } else {
          say(`${bank} investigated the stolen ${usd(claim.amt)} but refused to refund it.`);
          notice(
            "Claim denied",
            `${bank} investigated, but because your correct password was used, they ruled the transfers authorized. The money is gone.`,
            openBank,
            true,
          );
          return;
        }
      } else {
        if (claim.tries >= 3) {
          claim.done = true;
        }
        say(`${bank} wouldn't look into the money stolen from my account.`);
        return notice(
          "Not reviewed",
          `${bank} declined to investigate.${claim.done ? " Your case is closed." : " You can try again next year."}`,
          openBank,
          true,
        );
      }
    },
  });
}
function emailLoginCard(mail, prov) {
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Email</div>\n      <h4><img src="${socIcon(prov)}" alt=""><span>Sign in</span></h4>\n      <div class="lead">${mail.addr}</div>\n      <label class="hr-lab">Password:</label><div class="hr-sel txt"><input id="pwIn" type="password" maxlength="24" autocomplete="off" spellcheck="false"\n        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px"></div>\n      <div class="lead" id="pwHint" style="font-size:14px;margin:10px 0 18px;color:#e2401f"></div>\n      <button class="jm-apply ev-btn" id="emForgot">Forgot password?</button><button class="jm-apply ev-btn" id="socGo">Sign in</button>`;
  ev.style.overflow = "visible";
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  const hint = document.getElementById("pwHint");
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("socGo").onclick = () => {
    play("choice");
    hint.textContent = document.getElementById("pwIn").value
      ? "Wrong password. Try again or click Forgot password?"
      : "Enter your password.";
  };
  document.getElementById("emForgot").onclick = () => {
    closeCard();
    setTimeout(() => emailRecoverCard(mail, prov), 60);
  };
  evWrap.classList.add("open");
}
function emailRecoverCard(mail, prov) {
  const providerName = provName(prov);
  const hacked = mail.hacked;
  const had = hacked.had || {};
  const changed = new Set(hacked.changed || []);
  const factor = 1 - ((hacked.skill || 1) - 1) * 0.12;
  const backupMail = had.backup && (state.emails || []).find((other) => other.addr === had.backup);
  const options = [
    ...(had.phone ? [["Send a code to my phone", changed.has("phone") ? 0.05 : 0.78]] : []),
    ...(had.q ? [["Answer my security question", changed.has("q") ? 0.1 : 0.82]] : []),
    ...(had.backup
      ? [
          [
            "Send a link to my backup email",
            changed.has("backup") || !backupMail || backupMail.hacked ? 0.05 : 0.72,
          ],
        ]
      : []),
    ["Fill out the recovery form", had.phone || had.q || had.backup ? 0.2 : 0.3],
  ].map(([label, base]) => [label, base * factor]);
  socSelCard({
    icon: socIcon(prov),
    tag: "Email",
    title: "Account recovery",
    lead: `Someone changed the password on ${mail.addr}. Prove the address is yours to get it back.${options.length === 1 ? "<br><br>You never set up a recovery phone, security question or backup email, so the recovery form is all you have." : ""}`,
    label: "Recover with:",
    opts: options.map((label) => label[0]),
    btn: "Recover account",
    onGo: (index) => {
      if (state.age < hacked.recAt) {
        return notice(
          "Too soon",
          `${providerName} won't take another recovery request yet. You can try again at age ${hacked.recAt}.`,
          null,
          true,
        );
      }
      if (chance(options[index][1])) {
        pwCard(
          providerName,
          (newPw) => {
            mail.hacked = null;
            mail.pw = newPw;
            mail.pwY = socYear();
            if (changed.has("phone")) {
              mail.phone = null;
            }
            if (changed.has("q")) {
              mail.sec = null;
            }
            if (changed.has("backup")) {
              mail.backup = null;
            }
            hackerTrailMail(mail, providerName, hacked);
            mailTo(
              mail.addr,
              providerName,
              "Your account has been recovered",
              `You're signed back in to ${mail.addr}. Check your security settings, and if you used your old password anywhere else, change it there too.`,
              null,
              true,
            );
            say(`I got my hacked email ${mail.addr} back.`);
            notice(
              "Recovered",
              `${mail.addr} is yours again with a new password.${changed.size ? "<br><br>The hacker changed your recovery info. Check your inbox to see what they did, then set it up again in Security." : "<br><br>Check your inbox to see what happened."}`,
              () => openEmailProvider(prov),
              true,
            );
          },
          null,
          mail,
        );
        return;
      }
      hacked.recAt = state.age + 1;
      say(`I couldn't get my hacked email ${mail.addr} back.`);
      return notice(
        "Recovery failed",
        `${options[index][0].startsWith("Send a code") && changed.has("phone") ? "The code went to a phone number that isn't yours anymore. " : options[index][0].startsWith("Answer") && changed.has("q") ? "Your answer didn't match. Someone changed the question. " : options[index][0].startsWith("Send a link") && (changed.has("backup") || !backupMail || backupMail.hacked) ? "The link went to an address you can't get into. " : ""}${providerName} couldn't confirm ${mail.addr} is yours. You can try again next year.`,
        null,
        true,
      );
    },
  });
}
function hackerTrailMail(mail, sender, hacked) {
  const subject = `${pickR(["recovery", "secure", "acct", "backup"])}${rint(10, 9999)}@${pickR(HACK_DOMAINS)}`;
  const phone = `(${rint(201, 989)}) ${rint(200, 999)}-${String(rint(0, 9999)).padStart(4, "0")}`;
  const alerts = [
    [
      "New sign-in to your account",
      `Someone signed in to ${mail.addr} from ${hacked.where || "an unknown device"}. If this wasn't you, your account may be compromised.`,
    ],
    [
      "Your password was changed",
      `The password for ${mail.addr} was just changed. If you didn't do this, recover your account right away.`,
    ],
  ];
  const changed = hacked.changed || [];
  if (changed.includes("phone")) {
    alerts.push([
      "Your recovery phone number was changed",
      `The recovery phone on ${mail.addr} was changed to ${maskPhone(phone)}.`,
    ]);
  }
  if (changed.includes("backup")) {
    alerts.push([
      "Your backup email was changed",
      `The backup email for ${mail.addr} was changed to ${subject}.`,
    ]);
  }
  if (changed.includes("q")) {
    alerts.push([
      "Your security question was changed",
      `The security question and answer on ${mail.addr} were changed.`,
    ]);
  }
  const forwards = [
    ["Mail forwarding turned on", `All new mail to ${mail.addr} is now being forwarded to ${subject}.`],
    ["Your contacts were exported", `Your contact list was downloaded from ${mail.addr}.`],
    ["Messages deleted", `${rint(20, 300)} messages were moved to the trash from ${mail.addr}.`],
    ["New recovery phone added", `A recovery phone ending in ${phone.slice(-4)} was added to ${mail.addr}.`],
  ];
  while (alerts.length < 4) {
    alerts.push(forwards.splice(rint(0, forwards.length - 1), 1)[0]);
  }
  alerts.forEach(([subj, body]) => mailTo(mail.addr, sender, subj, body, null, true));
}
// =================================================================================================
// 8. USERNAMES: RANDOM NAMES, ABOUT ME AND RENAMING
// =================================================================================================
function randomHandle(len = 1) {
  const table = window.RANDOM_NAMES || {};
  const year = socYear();
  const years = Object.keys(table)
    .map(Number)
    .sort((p, q) => p - q);
  const key = years.filter((y) => y <= year).pop() ?? years[0];
  if (key == null) {
    return "";
  }
  const pool = (table[key] || []).filter((word) => {
    return (
      word.length <= 15 &&
      word.length >= len &&
      (!(match = word.match(/((?:19|20)\d\d)$/)) || !(+match[1] > year))
    );
    var match;
  });
  if (pool.length) {
    return pickR(pool);
  } else {
    return "";
  }
}
const rbxFilter = (text) =>
  text.replace(/\S+/g, (word) => (BAD_WORDS.test(word.toLowerCase()) ? "#".repeat(word.length) : word));
function aboutCard(siteKey, done) {
  const [, siteName] = socOf(siteKey);
  const acct = state.social[siteKey];
  const isRoblox = socBase(siteKey) === "roblox";
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Social</div>\n      <h4><img src="${socIcon(socBase(siteKey))}" alt=""><span>About Me</span></h4>\n      <div class="lead">What should your ${siteName} About Me say?</div>\n      <label class="hr-lab">About me:</label><div class="hr-sel txt"><input id="abIn" maxlength="120" autocomplete="off" spellcheck="false"\n        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:16px;padding:0 10px" value="${escAttr(acct.about || "")}" placeholder="Say something about yourself"></div>\n      <button class="jm-apply ev-btn" id="socGo">Save</button>`;
  ev.style.overflow = "visible";
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("socGo").onclick = () => {
    const about = document.getElementById("abIn").value.replace(/[<>]/g, "").trim().slice(0, 120);
    const year = socYear();
    const hasBadWord = BAD_WORDS.test(about.toLowerCase());
    closeCard();
    const filtered = isRoblox && year >= 2009 && hasBadWord;
    acct.about = filtered ? rbxFilter(about) : about;
    say(
      about
        ? `I updated my ${siteName} about me${filtered ? ", but the filter turned part of it into ####" : ""}.`
        : `I cleared my ${siteName} about me.`,
    );
    if (isRoblox && hasBadWord && year < 2009 && chance(0.4)) {
      acct.banned = true;
      acct.banAge = state.age;
      acct.banWhy = "about";
      acct.appealAt = state.age + rint(1, 2);
      acct.lostHandle = showHandle(siteKey);
      if (acct.email) {
        mailTo(
          acct.email,
          siteName,
          "Your account has been suspended",
          `Your account @${acct.lostHandle} was suspended for inappropriate content in your About Me. You may appeal after a review period.`,
        );
      }
      say(`${siteName} suspended my account for what I wrote in my about me.`);
      return notice(
        "Account suspended",
        `A ${siteName} moderator saw your About Me and suspended @${acct.lostHandle} for inappropriate content.<br><br>You can appeal at age ${acct.appealAt}.`,
        done,
        true,
      );
    }
    notice(
      "About Me",
      filtered
        ? `Saved, but ${siteName}'s filter tagged it:<br><br>"${escAttr(acct.about)}"`
        : about
          ? `Your About Me now says:<br><br>"${escAttr(acct.about)}"`
          : "Your About Me is empty now.",
      done,
      true,
    );
  };
  evWrap.classList.add("open");
}
const RBX_RENAME = 1000;
function renameCard(siteKey, done) {
  const [, siteName] = socOf(siteKey);
  const acct = state.social[siteKey];
  const minLen = SOC_MINLEN[socBase(siteKey)] || 1;
  const showFee = socBase(siteKey) === "roblox" && rbxUI();
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Social</div>\n      <h4><img src="${socIcon(socBase(siteKey))}" alt=""><span>Username</span></h4>\n      <div class="lead">Your ${siteName} username is @${showHandle(siteKey)}.<br><br>Pick a new one (${minLen}-15 letters, numbers, dots or underscores).${showFee ? `<br><br>A username change costs R$ ${fmtN(RBX_RENAME)}. You have R$ ${fmtN(rbxOf(siteKey).robux)}.` : ""}</div>\n      <label class="hr-lab">New username:</label><div class="hr-sel txt" style="display:flex;align-items:center"><input id="socName" maxlength="15" autocomplete="off" spellcheck="false"\n        style="flex:1;min-width:0;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 4px 0 10px" value="${handleOf(siteKey)}">\n        <button id="socRand" aria-label="Random username" style="flex:none;width:32px;height:32px;margin-right:6px;border:none;padding:0;cursor:pointer;background:url(newlife/randomize.png) center/contain no-repeat"></button></div>\n      <button class="jm-apply ev-btn" id="socGo">Change username</button>`;
  ev.style.overflow = "visible";
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("socRand").onclick = () => {
    play("choice");
    const randBtn = document.getElementById("socRand");
    const pick = randomHandle(minLen);
    if (pick) {
      document.getElementById("socName").value = pick;
    }
    randBtn.animate(
      [
        {
          transform: "rotate(0)",
        },
        {
          transform: "rotate(-90deg) scale(.92)",
        },
        {
          transform: "rotate(0)",
        },
      ],
      {
        duration: 250,
      },
    );
  };
  document.getElementById("socGo").onclick = () => {
    const newName = document.getElementById("socName").value;
    const cleaned = cleanFor(siteKey, newName);
    closeCard();
    if (isBadName(newName) || isBadName(cleaned)) {
      return notice("Not allowed", `${siteName} doesn't allow that username.`, null, true);
    }
    if (cleaned.length < minLen) {
      return notice(
        "Too short",
        `${siteName} usernames need at least ${minLen} character${minLen > 1 ? "s" : ""}.`,
        null,
        true,
      );
    }
    if (cleaned === acct.handle) {
      return;
    }
    if (showFee && rbxOf(siteKey).robux < RBX_RENAME) {
      return notice(
        "Not enough Robux",
        `Changing your ${siteName} username costs R$ ${fmtN(RBX_RENAME)}. You only have R$ ${fmtN(rbxOf(siteKey).robux)}.`,
        null,
        true,
      );
    }
    const owner = dcTagged(siteKey) ? null : npcOwner(socBase(siteKey), cleaned);
    if (owner && !owner.sold) {
      say(`I tried to change my ${siteName} username to @${cleaned}, but it was taken.`);
      return notice("Taken", `Someone already has @${cleaned} on ${siteName}.`, null, true);
    }
    const oldHandle = acct.handle;
    acct.handle = cleaned;
    if (showFee) {
      rbxOf(siteKey).robux -= RBX_RENAME;
    }
    say(
      `I changed my ${siteName} username from @${oldHandle} to @${cleaned}${showFee ? ` for R$ ${fmtN(RBX_RENAME)}` : ""}.`,
    );
    notice(
      "New name",
      `You're now @${cleaned} on ${siteName}.${showFee ? ` That cost R$ ${fmtN(RBX_RENAME)}.` : ""}`,
      done,
      true,
    );
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 9. USERNAME VALUE AND FAMILY ACCOUNTS
// =================================================================================================
function socialNameYear() {
  const values = [];
  for (const siteKey in state.social) {
    const acct = state.social[siteKey];
    if (acct.banned || !socOf(siteKey) || notSocial(siteKey)) {
      continue;
    }
    const nameVal = nameValue(handleOf(siteKey), siteKey);
    if (nameVal < 150) {
      continue;
    }
    const len = acct.handle.length;
    const ageBoost = 1 + Math.min(acct.years || 0, 20) * 0.15;
    const gain =
      socYear() < 2009
        ? len <= 2 || nameVal >= 100000
          ? rint(800, 1200)
          : nameVal >= 10000
            ? rint(400, 800)
            : nameVal >= 1000
              ? rint(200, 500)
              : rint(10, 60)
        : Math.round(
            (len <= 2
              ? rint(20000, 100000)
              : nameVal >= 100000
                ? rint(8000, 40000)
                : nameVal >= 10000
                  ? rint(2000, 8000)
                  : nameVal >= 5000
                    ? rint(800, 3000)
                    : nameVal >= 1000
                      ? rint(300, 900)
                      : rint(20, 150)) * ageBoost,
          );
    acct.subs += gain;
    acct.nameFans = (acct.nameFans || 0) + gain;
    values.push({
      k: siteKey,
      v: nameVal,
    });
  }
  if (!values.length || state.prison) {
    return;
  }
  let roll = Math.random() * values.reduce((sum, item) => sum + Math.sqrt(item.v), 0);
  let best = values[0];
  for (const cand of values) {
    roll -= Math.sqrt(cand.v);
    if (roll <= 0) {
      best = cand;
      break;
    }
  }
  const { k: key, v: val } = best;
  const rec = state.social[key];
  const nameLen = rec.handle.length;
  const celeb = celebOf(rec.handle);
  if (celeb && !rec.celebAsked && bigPlat(key) && chance(0.45)) {
    rec.celebAsked = state.age;
    return queueRoll(() => offerCard(key, celeb));
  } else if (
    nameLen <= 2 &&
    SWAT_PLAT.has(socBase(key)) &&
    state.age >= 16 &&
    chance(nameLen === 1 ? 0.14 : 0.07)
  ) {
    return queueRoll(() => swatCard(key));
  } else if (val >= 3000 && chance(Math.min(0.3, 0.03 + val / 400000 + (celeb ? 0.08 : 0)))) {
    return queueRoll(() => hackCard(key));
  } else {
    if (chance(val >= 1000 ? Math.min(0.45, 0.08 + val / 150000) : 0.06)) {
      queueRoll(() => offerCard(key));
    }
    return;
  }
}
function nameFamilyYear() {
  const events = window.NAME_FAMILY_EVENTS || [];
  if (!events.length || state.prison) {
    return;
  }
  let picked = null;
  for (const siteKey in state.social) {
    if (state.social[siteKey].banned || !socOf(siteKey) || notSocial(siteKey)) {
      continue;
    }
    const value = nameValue(handleOf(siteKey), siteKey);
    if (value >= 1000 && (!picked || value > picked.v)) {
      picked = {
        k: siteKey,
        v: value,
      };
    }
  }
  if (!picked || !chance(Math.min(0.45, 0.12 + picked.v / 200000))) {
    return;
  }
  const pool = [
    ...aliveParents().map((parent) => ({
      p: parent,
      first: parent.first,
      rel: `your ${parent.role.toLowerCase()}`,
    })),
    ...(state.family || [])
      .filter((kin) => !kin.dead && famOn(kin) && kin.first)
      .map((kin) => ({
        p: kin,
        first: kin.first,
        rel: `your ${relTitle(kin).toLowerCase()}`,
      })),
  ];
  if (pool.length) {
    queueRoll(() => nameFamilyCard(picked.k, pickR(pool), pickR(events)));
  }
}
function nameFamilyCard(siteKey, family, [texts, title, line]) {
  const acct = state.social[siteKey];
  if (!acct) {
    return;
  }
  const [, info] = socOf(siteKey);
  const handle = handleOf(siteKey);
  const fill = (m) =>
    m
      .replace(/\{Rel\}/g, ((ch) => ch[0].toUpperCase() + ch.slice(1))(family.rel))
      .replace(/\{rel\}/g, family.rel)
      .replace(/\{name\}/g, family.first)
      .replace(/\{h\}/g, handle)
      .replace(/\{n\}/g, info);
  const tell = (msg, head, who, opts = {}) => {
    var prefix;
    if (opts.h) {
      state.stats.Happiness = clamp(state.stats.Happiness + opts.h);
    }
    if (opts.r) {
      prefix = opts.r;
      if (family.p && family.p.rel != null) {
        family.p.rel = clamp(family.p.rel + prefix);
      }
    }
    renderStats();
    say(fill(msg));
    notice(head, fill(who), null, true);
  };
  const scripts =
    {
      buyer: [
        [
          "Say it's not for sale",
          () =>
            tell(
              "I told {rel} {name} that @{h} is not for sale.",
              "Not for sale",
              "You told {name} that @{h} isn't for sale.",
              {
                r: 2,
              },
            ),
        ],
        [
          "Hear their offer",
          () => {
            say(fill("{Rel} {name} passed along an offer for @{h}."));
            offerCard(siteKey);
          },
        ],
        [
          "Tell {name} to ignore them",
          () =>
            tell(
              "I told {rel} {name} to ignore people asking about @{h}.",
              "Ignored",
              "{name} will ignore them from now on.",
            ),
        ],
      ],
      pest: [
        [
          "Tell {name} to block them",
          () =>
            tell(
              "I helped {rel} {name} block the people asking about @{h}.",
              "Blocked",
              "You helped {name} block them. It got quieter.",
              {
                r: 3,
              },
            ),
        ],
        [
          "Report them",
          () =>
            tell(
              "I reported the people bothering {rel} {name} about @{h}.",
              "Reported",
              "You reported the accounts. Some of them got taken down.",
              {
                r: 2,
              },
            ),
        ],
        [
          "Apologize to {name}",
          () =>
            tell(
              "I apologized to {rel} {name} for all the messages about @{h}.",
              "Sorry",
              "{name} appreciated the apology.",
              {
                r: 4,
                h: -1,
              },
            ),
        ],
      ],
      proud: [
        [
          "Thank {name}",
          () =>
            tell("I thanked {rel} {name} for being so proud of @{h}.", "Family pride", "{name} beamed.", {
              r: 4,
              h: 3,
            }),
        ],
        [
          "Brag a little too",
          () =>
            tell("I bragged about @{h} with {rel} {name}.", "Show-off", "You both had a good laugh.", {
              r: 2,
              h: 4,
            }),
        ],
        [
          "Tell {name} to tone it down",
          () =>
            tell(
              "I asked {rel} {name} to stop bragging about @{h}.",
              "Toned down",
              "{name} looked a little hurt.",
              {
                r: -3,
              },
            ),
        ],
      ],
      worry: [
        [
          "Reassure {name}",
          () =>
            tell("I reassured {rel} {name} that @{h} is safe.", "All good", "{name} feels better now.", {
              r: 3,
            }),
        ],
        [
          "Lock the account down",
          () => {
            acct.twofa = true;
            tell(
              "I turned on two-factor login for @{h} after {rel} {name} worried about it.",
              "Locked down",
              "Your account is much harder to break into now.",
              {
                r: 2,
              },
            );
          },
        ],
        [
          "Brush it off",
          () =>
            tell(
              "I brushed off {rel} {name}'s worries about @{h}.",
              "Brushed off",
              "{name} still looks worried.",
              {
                r: -2,
              },
            ),
        ],
      ],
      sell: [
        [
          "Think about selling",
          () => {
            say(fill("{Rel} {name} talked me into hearing offers for @{h}."));
            offerCard(siteKey);
          },
        ],
        [
          "Say you're keeping it",
          () =>
            tell("I told {rel} {name} I'm keeping @{h}.", "Keeping it", "{name} sighed but understood.", {
              r: -2,
            }),
        ],
        [
          "Explain what it's worth",
          () =>
            tell(
              "I explained to {rel} {name} why @{h} is worth keeping.",
              "Long game",
              "{name} came around to your side.",
              {
                r: 2,
              },
            ),
        ],
      ],
      gift: [
        [
          "Help {name} out",
          () => {
            acct.subs += rint(5, 60);
            tell("I helped {rel} {name} out with @{h}.", "Family first", "{name} was thrilled.", {
              r: 5,
              h: 2,
            });
          },
        ],
        [
          "Say no",
          () =>
            tell("I told {rel} {name} no about @{h}.", "No", "{name} was disappointed.", {
              r: -4,
            }),
        ],
      ],
      press: [
        [
          "Do the interview",
          () => {
            const amount = rint(200, 4000);
            acct.subs += amount;
            tell(
              `I did an interview about @{h} and gained ${fmtN(amount)} followers.`,
              "In the news",
              `The story ran and you gained ${fmtN(amount)} followers.`,
              {
                h: 4,
              },
            );
          },
        ],
        [
          "Decline",
          () => tell("I declined an interview about @{h}.", "No comment", "You kept a low profile."),
        ],
      ],
    }[texts] || [];
  jCard({
    tag: "Family",
    iconSrc: `${socIcon(socBase(siteKey))}`,
    title: title,
    lead: `${fill(line)}<br><br>What will you do?`,
    surprise: true,
    choices: scripts.map(([piece, weight]) => [fill(piece), weight]),
  });
}
// =================================================================================================
// 10. BAD NAMES AND THE BAN POLICY
// =================================================================================================
const BRAND_YEAR = {
  xbox: 2001,
  tesla: 2003,
  uber: 2009,
  lyft: 2012,
  airbnb: 2008,
  openai: 2015,
  chatgpt: 2022,
  zoom: 2011,
  slack: 2013,
  discord: 2015,
  fortnite: 2017,
  roblox: 2006,
  minecraft: 2009,
  venmo: 2009,
  coinbase: 2012,
  robinhood: 2013,
  peloton: 2012,
  tiktok: 2016,
  snapchat: 2011,
  instagram: 2010,
  twitch: 2011,
  spotify: 2008,
  netflix: 2007,
  youtube: 2005,
  doordash: 2013,
  ubereats: 2014,
  instacart: 2012,
  shopify: 2006,
  tinder: 2012,
  bumble: 2014,
  hinge: 2012,
  cashapp: 2013,
  binance: 2017,
  epicgames: 2012,
  gopro: 2004,
  fitbit: 2008,
  beats: 2008,
  playstation: 1994,
  nintendo: 1985,
};
const BAD_WORDS = /fuck|shit|bitch|asshole|cunt|whore|slut|pussy|dick|cock|porn|nazi|hitler|bastard/;
const BAD_EXTRA = /fuk|fck|phuck|fvck|btch|biatch|azzhole|asshat|nigg|faggot|retard/;
function isBadName(name) {
  const lower = String(name || "").toLowerCase();
  const leet = lower
    .replace(/[0]/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/[4@]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t")
    .replace(/8/g, "b")
    .replace(/9/g, "g")
    .replace(/[^a-z]/g, "");
  const squashed = leet.replace(/(.)\1+/g, "$1");
  return [lower.replace(/[\s._\-]/g, ""), leet, squashed].some(
    (part) => BAD_WORDS.test(part) || BAD_EXTRA.test(part),
  );
}
const EDGY_LONG =
  /death|dead|killer|killa|killz|murder|suicid|satan|demon|devil|bloodlust|bloody|corpse|reaper|slayer|massacre|psycho|sniper|cocaine|stoner|zombie|skull|poison|tortur|homicid|lethal|carnage|slaughter|hatred|graveyard|knife|bullet|toxic|weed|drugs|druggie|kys/;
const EDGY_SHORT =
  /(^|[^a-z])(die|dying|rip|hell|doom|kill|evil|cult|thug|gore|blood|gun|guns|hate|hater|rage|sin|war|crip)([^a-z]|$)/;
const isEdgyName = (name) => {
  const lower = String(name || "").toLowerCase();
  const trimmed = lower.replace(/^[x_.\d]+|[x_.\d]+$/g, "");
  return EDGY_LONG.test(lower.replace(/[^a-z]/g, "")) || EDGY_SHORT.test(lower) || EDGY_SHORT.test(trimmed);
};
const EVADE_FAM = {
  instagram: ["instagram", "facebook"],
  facebook: ["facebook", "instagram"],
  twitter: ["twitter"],
  roblox: ["roblox"],
};
function noteBans() {
  const hist = (state.banHist ||= {});
  for (const siteKey in state.social) {
    const acct = state.social[siteKey];
    if (!acct || !acct.banned || !acct.email || acct.stranger) {
      continue;
    }
    acct.banId ||= Math.random().toString(36).slice(2, 10);
    const list = (hist[acct.email] ||= []);
    if (!list.some((ban) => ban.id === acct.banId)) {
      list.push({
        id: acct.banId,
        b: socBase(siteKey),
        y: socYear(),
      });
    }
  }
  return hist;
}
function policyBanYear() {
  const year = socYear();
  const hist = noteBans();
  for (const siteKey in state.social) {
    const acct = state.social[siteKey];
    if (acct.banned || !socOf(siteKey) || dcTagged(siteKey) || socEnded(siteKey) || notSocial(siteKey)) {
      continue;
    }
    const base = handleOf(siteKey).toLowerCase();
    const brandBan =
      BIG_BRANDS.has(base) || BRANDS.has(base) || (base === "x" && socBase(siteKey) === "twitter");
    const brandYear = base === "x" ? 2023 : (BRAND_YEAR[base] ?? 1990);
    if ((acct.posts || 0) === acct.idleMark) {
      acct.idle = (acct.idle || 0) + 1;
    } else {
      acct.idle = 0;
      acct.idleMark = acct.posts || 0;
    }
    const value = nameValue(base, siteKey);
    const known = ["roblox", "twitch", "twitter", "instagram"].includes(socBase(siteKey));
    const idleOdds =
      acct.idle >= 3 && value >= 500
        ? Math.min(0.45, (acct.idle - 2) * 0.07) *
          (value >= 20000 ? 1.8 : value >= 3000 ? 1.4 : 1) *
          (known ? 1 : 0.25)
        : 0;
    const age = year - (acct.joined?.y || year - (acct.years || 0));
    const edgyOdds =
      age >= 2 && isEdgyName(base)
        ? Math.min(0.3, (socBase(siteKey) === "roblox" ? 0.1 : 0.05) + (age - 2) * 0.02)
        : 0;
    const evades = EVADE_FAM[socBase(siteKey)];
    const sameEmail =
      evades && acct.email
        ? (hist[acct.email] || []).filter(
            (prev) => (!acct.banId || prev.id !== acct.banId) && evades.includes(prev.b),
          ).length
        : 0;
    const famOdds = sameEmail ? Math.min(0.35, 0.1 + (sameEmail - 1) * 0.06) : 0;
    let why = null;
    if (idleOdds && chance(idleOdds)) {
      why = "inactive";
    } else if (famOdds && chance(famOdds)) {
      why = "evasion";
    } else if (edgyOdds && chance(edgyOdds)) {
      why = "edgy";
    } else if (
      brandBan &&
      year >= brandYear &&
      year >= (SOC_LAUNCH[socBase(siteKey)] || 0) + 1 &&
      chance(year - brandYear <= 1 ? 0.3 : 0.05)
    ) {
      why = "trademark";
    } else if (BAD_WORDS.test(base) && chance(0.18)) {
      why = "offensive";
    } else if (
      socBase(siteKey) === "roblox" &&
      year >= 2007 &&
      /[ .]/.test(base) &&
      chance(base.includes(" ") ? 0.08 : 0.06)
    ) {
      why = "oldname";
    } else if (
      acct.about &&
      BAD_WORDS.test(acct.about.toLowerCase()) &&
      chance(socBase(siteKey) === "roblox" && year < 2009 ? 0.25 : 0.04)
    ) {
      why = "about";
    }
    if (!why) {
      continue;
    }
    const [, siteName] = socOf(siteKey);
    const handle = showHandle(siteKey);
    const label = base[0].toUpperCase() + base.slice(1);
    acct.banned = true;
    acct.banAge = state.age;
    acct.banWhy = why;
    acct.appealAt = state.age + (why === "oldname" ? rint(1, 2) : rint(2, 4));
    acct.lostHandle = handle;
    if (why === "trademark") {
      acct.handle = junkHandle();
      (state.socialNPC ||= {})[`${socBase(siteKey)}:${base}`] = {
        name: label,
        g: "m",
        celeb: true,
        subs: rint(100000, 50000000),
        posts: rint(100, 5000),
        since: year,
        greed: 9,
        mood: 0,
        blocked: false,
      };
    }
    const intro =
      why === "inactive"
        ? `Your account @${handle} has been suspended for inactivity. Rare usernames on inactive accounts may be released to other users.`
        : why === "edgy"
          ? `Your account @${handle} has been suspended. Usernames that reference violence, death or self-harm are no longer allowed under our updated community guidelines.`
          : why === "evasion"
            ? `Your account @${handle} has been deactivated for ban evasion. It is linked to ${acct.email}, which was used by a previously suspended account.`
            : why === "trademark"
              ? `Your account @${handle} has been suspended for violating our trademark policy. The username @${handle} has been reassigned to ${label}'s official account.`
              : why === "about"
                ? `Your account @${handle} has been suspended for inappropriate content in your About Me.`
                : why === "oldname"
                  ? `Your account @${handle} has been suspended because usernames with spaces or periods are no longer allowed.`
                  : `Your account @${handle} has been suspended because its username violates our community guidelines.`;
    if (acct.email) {
      mailTo(
        acct.email,
        siteName,
        "Your account has been suspended",
        `${intro} You may submit an appeal after a review period.`,
      );
    }
    say(
      why === "inactive"
        ? `${siteName} suspended my rare username @${handle} because I hadn't used it in ${acct.idle} years.`
        : why === "edgy"
          ? `${siteName} suspended my account @${handle} for having an edgy username.`
          : why === "evasion"
            ? `${siteName} deactivated my account @${handle} for ban evasion because my email had a banned account before.`
            : why === "about"
              ? `${siteName} suspended my account @${handle} for what my About Me said.`
              : why === "oldname"
                ? `Roblox suspended my account @${handle} because old usernames with spaces or periods aren't allowed anymore.`
                : why === "trademark"
                  ? `${siteName} suspended my account @${handle} and gave the name to ${label}.`
                  : `${siteName} suspended my account @${handle} for an offensive username.`,
    );
    queueRoll(() =>
      notice(
        "Account suspended",
        `${intro}${acct.email ? `<br><br>They emailed ${acct.email} with the details.` : ""}<br><br>You can appeal at age ${acct.appealAt}.`,
        null,
        true,
      ),
    );
  }
}
// =================================================================================================
// 11. POLICY APPEALS AND SELLING ACCOUNTS
// =================================================================================================
function policyAppealCard(siteKey, done) {
  const acct = state.social[siteKey];
  const [, siteName] = socOf(siteKey);
  socSelCard({
    icon: socIcon(socBase(siteKey)),
    title: "Appeal",
    lead:
      acct.banWhy === "trademark"
        ? `${siteName} suspended you and gave @${acct.lostHandle} to a company. Appeal the suspension?`
        : acct.banWhy === "about"
          ? `${siteName} suspended @${acct.lostHandle} over what your About Me said. Appeal?`
          : acct.banWhy === "oldname"
            ? `${siteName} suspended @${acct.lostHandle} because old names with spaces or periods aren't allowed anymore. Appeal to keep it?`
            : acct.banWhy === "inactive"
              ? `${siteName} suspended @${acct.lostHandle} for being inactive. Appeal before they release the name?`
              : acct.banWhy === "edgy"
                ? `${siteName} suspended @${acct.lostHandle} because edgy usernames aren't allowed anymore. Appeal?`
                : acct.banWhy === "evasion"
                  ? `${siteName} deactivated @${acct.lostHandle} for ban evasion because your email was tied to a banned account. Appeal?`
                  : `${siteName} suspended you over your username @${acct.lostHandle}. Appeal?`,
    label: "Pick your appeal:",
    opts: ["Explain I had it first", "Promise to change the name", "Write a long, angry email"],
    btn: "Submit appeal",
    onGo: (choice) => {
      if (state.age < acct.appealAt) {
        return notice(
          "Under review",
          `${siteName} is still reviewing your case. You can appeal again at age ${acct.appealAt}.`,
          null,
          true,
        );
      }
      const odds =
        acct.banWhy === "inactive"
          ? [0.5, 0.35, 0.05][choice]
          : acct.banWhy === "edgy"
            ? [0.15, 0.6, 0.02][choice]
            : acct.banWhy === "evasion"
              ? [0.2, 0.1, 0.02][choice]
              : acct.banWhy === "about"
                ? [0.25, 0.55, 0.03][choice]
                : acct.banWhy === "oldname"
                  ? [0.45, 0.4, 0.03][choice]
                  : [
                      acct.banWhy === "trademark" ? 0.12 : 0.06,
                      acct.banWhy === "offensive" ? 0.35 : 0.15,
                      0.02,
                    ][choice];
      const note = waitNote(acct);
      if (chance(Math.min(0.95, odds + waitBoost(acct, choice === 2)))) {
        if (acct.banWhy === "about") {
          acct.about = "";
        }
        if (
          acct.banWhy === "offensive" ||
          ((acct.banWhy === "oldname" || acct.banWhy === "edgy") && choice === 1)
        ) {
          acct.handle = junkHandle();
        }
        const restored = acct.banWhy === "trademark" && choice === 0 && chance(0.15);
        if (restored) {
          acct.handle = acct.lostHandle;
          delete (state.socialNPC || {})[`${socBase(siteKey)}:${acct.lostHandle}`];
        }
        restoreAcct(siteKey);
        acct.idle = 0;
        acct.idleMark = acct.posts || 0;
        if (acct.email) {
          mailTo(
            acct.email,
            siteName,
            "Your appeal was approved",
            `Your account is active again${restored ? ` and @${acct.handle} is yours again` : ""}.`,
          );
        }
        say(`${siteName} restored my account after my appeal${note}.`);
        notice(
          "Appeal approved",
          `${siteName} restored your account${restored ? ` and gave you back @${acct.handle}!` : `. It's now @${showHandle(siteKey)}.`}`,
          () => showAcct(siteKey),
          true,
        );
        return;
      }
      acct.appealAt = state.age + rint(2, 5);
      if (acct.email) {
        mailTo(
          acct.email,
          siteName,
          "Your appeal was denied",
          "After review, the suspension will remain in place.",
        );
      }
      say(`${siteName} denied my appeal.`);
      notice(
        "Appeal denied",
        `${siteName} denied your appeal. You can try again at age ${acct.appealAt}.`,
        null,
        true,
      );
    },
  });
}
const loseHandle = (siteKey) => {
  const acct = state.social[siteKey];
  const handle = acct.handle;
  acct.handle = junkHandle();
  const lost = Math.min(acct.subs, Math.round((acct.nameFans || 0) * 0.5));
  acct.subs -= lost;
  acct.nameFans = 0;
  return handle;
};
function offerCard(siteKey, famous) {
  const [, siteName] = socOf(siteKey);
  const acct = state.social[siteKey];
  const handle = acct.handle;
  const price = nameValue(handle, siteKey);
  if (price < 150) {
    return;
  }
  if (famous && !celebOf(handle)) {
    return;
  }
  const brand = BIG_BRANDS.has(handle) || BRANDS.has(handle);
  const amount = Math.max(
    100,
    Math.round(localPrice(price * (famous ? 0.8 + Math.random() * 1.7 : 0.35 + Math.random())) / 100) * 100,
  );
  const from = famous
    ? `${famous.name}'s management team`
    : brand
      ? `A lawyer for ${handle[0].toUpperCase() + handle.slice(1)}`
      : pickR(["Someone", "A stranger", "An anonymous buyer", "A username collector"]);
  (acct.offers ||= []).push({
    y: socYear(),
    amt: amount,
    h: handle,
  });
  acct.offers = acct.offers.slice(-5);
  jCard({
    tag: "Social",
    iconSrc: `${socIcon(socBase(siteKey))}`,
    title: "Username Offer",
    surprise: true,
    lead: `${from} contacted you from your phone number asking to buy your ${siteName} username @${handle}.${famous ? ` You claimed it before ${famous.name} got famous, and they want it.` : ""}<br><br>They made an offer of ${usd(amount)}.`,
    choices: [
      [
        `Sell it (${usd(amount)})`,
        () => {
          saleTransfer(
            siteKey,
            famous ? famous.name : brand ? handle[0].toUpperCase() + handle.slice(1) : null,
          );
          state.money += amount;
          const soldHandle = loseHandle(siteKey);
          renderStats();
          say(`I sold my ${siteName} username @${soldHandle} for ${usd(amount)}.`);
          notice(
            "Sold",
            `You sold @${soldHandle} for ${usd(amount)}. Your account is now @${acct.handle}.`,
            null,
            true,
          );
        },
      ],
      [
        "Ask for more",
        () => {
          const take = Math.round((amount * (1.3 + Math.random() * 0.5)) / 100) * 100;
          if (chance(0.45)) {
            saleTransfer(
              siteKey,
              famous ? famous.name : brand ? handle[0].toUpperCase() + handle.slice(1) : null,
            );
            state.money += take;
            const soldHandle = loseHandle(siteKey);
            renderStats();
            say(`I haggled and sold my ${siteName} username @${soldHandle} for ${usd(take)}.`);
            return notice(
              "Deal",
              `They agreed to ${usd(take)} for @${soldHandle}. Your account is now @${acct.handle}.`,
              null,
              true,
            );
          }
          say(`I asked for more money for my ${siteName} username @${handle}, and the buyer walked away.`);
          notice("Walked away", "The buyer wouldn't go higher and stopped replying.", null, true);
        },
      ],
      [
        "Not for sale",
        () => {
          say(`Someone offered me ${usd(amount)} for my ${siteName} username @${handle}. I said no.`);
          notice("Not for sale", `You told them @${handle} isn't for sale.`, null, true);
        },
      ],
    ],
  });
}
// =================================================================================================
// 12. FAME AND THE BIG PLATFORMS
// =================================================================================================
const BIG_PLATS = new Set([
  "instagram",
  "twitter",
  "tiktok",
  "youtube",
  "facebook",
  "snapchat",
  "threads",
  "twitch",
  "soundcloud",
]);
const bigPlat = (siteKey) => {
  const base = socBase(siteKey);
  const year = socYear();
  return BIG_PLATS.has(base) || (base === "myspace" && year <= 2010) || (base === "vine" && year <= 2016);
};
// Artist deal pay by tier, as [low, high, rounding step], before the local price adjustment.
const ARTIST_PAY = {
  1: [300000, 1000000, 50000],
  2: [100000, 400000, 10000],
  3: [20000, 120000, 5000],
  4: [2000, 25000, 500],
};
const LABELS = [
  "Interscope Records",
  "Def Jam Recordings",
  "Atlantic Records",
  "Columbia Records",
  "Republic Records",
  "Capitol Records",
  "RCA Records",
  "Island Records",
  "Epic Records",
  "Warner Records",
  "Universal Music Group",
  "Sony Music",
];
// =================================================================================================
// 13. ARTISTS AND RECORD LABELS
// =================================================================================================
function artistYear() {
  const artists = window.ARTISTS;
  const now = socYear();
  if (artists && !state.prison) {
    for (const siteKey in state.social) {
      const acct = state.social[siteKey];
      if (
        acct.banned ||
        acct.stranger ||
        !socOf(siteKey) ||
        notSocial(siteKey) ||
        socEnded(siteKey) ||
        !bigPlat(siteKey)
      ) {
        continue;
      }
      const base = handleOf(siteKey).toLowerCase();
      const artist = artists[base];
      if (!artist || now < artist.year || now > artist.year + 3) {
        continue;
      }
      const ask = ((acct.artistAsk ||= {})[base] ||= {
        n: 0,
        y: 0,
      });
      if (!(ask.n >= 2) && ask.y !== now && chance([0.55, 0.4, 0.3, 0.25][now - artist.year])) {
        ask.n++;
        ask.y = now;
        acct.celebAsked ||= state.age;
        return queueRoll(() => artistOfferCard(siteKey, base, artist, ask.n > 1));
      }
    }
  }
}
// =================================================================================================
// 14. NAMES, FAME AND FANS
// =================================================================================================
function nameHandles() {
  const first = String(state.first || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const surname = String(typeof SURNAME == "string" ? SURNAME : "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const handles = [
    first && surname && `${first}${surname}`,
    state.music && state.music.band && state.music.band.name
      ? String(state.music.band.name)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
      : "",
  ].filter(Boolean);
  return new Set(
    handles.flatMap((word) => [
      word,
      `real${word}`,
      `the${word}`,
      `${word}official`,
      `official${word}`,
      `its${word}`,
      `iam${word}`,
    ]),
  );
}
const isMyName = (siteKey, mine) => {
  const plain = handleOf(siteKey).toLowerCase().replace(/[._]/g, "");
  return mine.has(plain) || mine.has(plain.replace(/\d+$/, ""));
};
// [year, share] pairs; onlineShare() interpolates between them.
const ONLINE = [
  [1998, 0.02],
  [2003, 0.05],
  [2005, 0.09],
  [2007, 0.16],
  [2009, 0.26],
  [2011, 0.38],
  [2013, 0.52],
  [2015, 0.66],
  [2017, 0.8],
  [2019, 0.9],
  [2021, 1],
];
const onlineShare = (year) => {
  if (year <= ONLINE[0][0]) {
    return ONLINE[0][1];
  }
  for (let idx = 1; idx < ONLINE.length; idx++) {
    const [hiYear, hiShare] = ONLINE[idx];
    const [loYear, loShare] = ONLINE[idx - 1];
    if (year <= hiYear) {
      return loShare + ((hiShare - loShare) * (year - loYear)) / (hiYear - loYear);
    }
  }
  return 1;
};
const fameReach = (age) => onlineShare(socYear()) * Math.min(1, (socAge(age) + 1) / 6);
function fameSocialYear() {
  const art = state.art;
  const fame = (art && art.fameOn && art.fame) || 0;
  if (fame < 5 || state.prison) {
    return;
  }
  const myNames = nameHandles();
  const keys = Object.keys(state.social).filter((k) => {
    const entry = state.social[k];
    return !entry.banned && !entry.stranger && socOf(k) && !notSocial(k) && !socEnded(k);
  });
  for (const key of keys) {
    const rec = state.social[key];
    const isMine = isMyName(key, myNames);
    if ((!isMine || !rec.nameNoticed) && rec.fansFound !== true) {
      continue;
    }
    const bonus = Math.round(
      fame * fame * rint(5, 30) * (bigPlat(key) ? 1 : 0.15) * (isMine ? 1 : 0.6) * fameReach(key),
    );
    rec.subs += bonus;
    rec.fameFans = (rec.fameFans || 0) + bonus;
  }
  const matches = keys.filter(
    (q) =>
      isMyName(q, myNames) &&
      !state.social[q].nameNoticed &&
      state.age -
        (state.social[q].joinAge ??
          state.social[q].nameSeenAge ??
          (state.social[q].nameSeenAge = state.age)) >=
        1,
  );
  if (matches.length && chance(Math.min(0.6, 0.1 + fame / 160) * Math.max(0.3, onlineShare(socYear())))) {
    const who = pickR(matches.filter((k) => bigPlat(k)).length ? matches.filter((k) => bigPlat(k)) : matches);
    const acct = state.social[who];
    acct.nameNoticed = true;
    const gain = Math.round(fame * fame * rint(3, 12) * (bigPlat(who) ? 1 : 0.15) * fameReach(who));
    acct.subs += gain;
    acct.fameFans = (acct.fameFans || 0) + gain;
    say(
      `Fans found my ${socOf(who)[1]} account @${showHandle(who)} because it uses my name. I gained ${fmtN(gain)} ${socOf(who)[2]}.`,
    );
    return;
  }
  if (fame < 40 || !chance(Math.min(0.35, (fame - 30) / 160) * Math.max(0.3, onlineShare(socYear())))) {
    return;
  }
  const ready = keys.filter(
    (k) => !state.social[k].fansFound && !isMyName(k, myNames) && (bigPlat(k) || fame >= 80),
  );
  if (!ready.length) {
    return;
  }
  const pick = pickR(
    ready.filter((k) => bigPlat(k)).length && chance(0.75) ? ready.filter((k) => bigPlat(k)) : ready,
  );
  queueRoll(() => fansFoundCard(pick, fame));
}
function fansFoundCard(siteKey, level) {
  const acct = state.social[siteKey];
  if (!acct || acct.fansFound) {
    return;
  }
  const [, siteName, info] = socOf(siteKey);
  const gain = Math.round(level * level * rint(20, 60) * (bigPlat(siteKey) ? 1 : 0.2) * fameReach(siteKey));
  acct.fansFound = true;
  acct.subs += gain;
  acct.fameFans = (acct.fameFans || 0) + gain;
  say(
    `My fans found my ${siteName} account @${showHandle(siteKey)}. I gained ${fmtN(gain)} ${info} overnight.`,
  );
  jCard({
    tag: "Fame",
    iconSrc: socIcon(socBase(siteKey)),
    title: "Account Found",
    surprise: false,
    lead: `Your fans found your ${siteName} account @${showHandle(siteKey)}!<br><br>Screenshots of it are everywhere, and you gained ${fmtN(gain)} ${info} overnight.`,
    choices: [
      [
        "Embrace it",
        () => {
          state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6));
          renderStats();
          notice(
            "Embraced",
            `You posted a hello to your new fans on @${showHandle(siteKey)}. They loved it.`,
            null,
            true,
          );
        },
      ],
      [
        "Make it private",
        () => {
          const cut = Math.round(gain * (0.3 + Math.random() * 0.3));
          acct.subs = Math.max(0, acct.subs - cut);
          acct.fansFound = "private";
          say(`I made my ${siteName} account private after fans found it.`);
          notice(
            "Private",
            `You locked @${showHandle(siteKey)} down. ${fmtN(cut)} ${info} lost interest.`,
            null,
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 15. ARTIST OFFERS
// =================================================================================================
function artistOfferCard(siteKey, handle, artist, better) {
  const acct = state.social[siteKey];
  if (!acct || handleOf(siteKey).toLowerCase() !== handle) {
    return;
  }
  const [, siteName] = socOf(siteKey);
  const [lo, hi, price] = ARTIST_PAY[artist.tier] || ARTIST_PAY[4];
  const cash = Math.round(localPrice((lo + Math.random() * (hi - lo)) * (better ? 1.4 : 1)) / price) * price;
  const hasLabel = artist.tier <= 3 ? chance(0.65) : chance(0.3);
  const labelName = hasLabel ? (artist.label ||= pickR(LABELS)) : null;
  const intro = hasLabel ? `${labelName}, ${artist.name}'s record label,` : `${artist.name} personally`;
  const pay = (amount) => {
    saleTransfer(siteKey, labelName || artist.name);
    state.money += amount;
    const soldHandle = loseHandle(siteKey);
    renderStats();
    (state.socialNPC ||= {})[`${socBase(siteKey)}:${handle}`] = {
      name: artist.name,
      g: "m",
      celeb: true,
      subs: rint(100000, 50000000),
      posts: rint(100, 5000),
      since: socYear(),
      greed: 9,
      mood: 0,
      blocked: false,
    };
    if (acct.email) {
      mailTo(
        acct.email,
        labelName || artist.name,
        `Payment for @${soldHandle}`,
        `Thanks for the transfer of @${soldHandle}. ${usd(amount)} has been sent to you.`,
        null,
        true,
      );
    }
    say(
      `I sold my ${siteName} username @${soldHandle} to ${artist.name}${labelName ? `'s label, ${labelName},` : ""} for ${usd(amount)}.`,
    );
    notice(
      "Sold",
      `You sold @${soldHandle} to ${artist.name} for ${usd(amount)}. Your account is now @${acct.handle}.`,
      null,
      true,
    );
  };
  jCard({
    tag: "Social",
    iconSrc: socIcon(socBase(siteKey)),
    title: better ? "A Better Offer" : "Artist Offer",
    surprise: true,
    lead: `${intro} reached out about your ${siteName} username @${handle}.${better ? " They came back after you turned them down." : ` ${artist.name} just blew up, and they want their name.`}<br><br>They're offering ${usd(cash)}.`,
    choices: [
      [`Sell it (${usd(cash)})`, () => pay(cash)],
      [
        "Ask for more",
        () => {
          const amt = Math.round((cash * (1.25 + Math.random() * 0.5)) / price) * price;
          if (chance(artist.tier <= 2 ? 0.5 : 0.4)) {
            return pay(amt);
          }
          say(`I asked ${artist.name}'s team for more money for @${handle}, and they walked away.`);
          notice("Walked away", `${artist.name}'s team wouldn't go higher.`, null, true);
        },
      ],
      [
        "Not for sale",
        () => {
          say(
            `${artist.name}${labelName ? "'s label" : ""} offered me ${usd(cash)} for my ${siteName} username @${handle}. I said no.`,
          );
          notice("Not for sale", `You told ${artist.name}'s team @${handle} isn't for sale.`, null, true);
        },
      ],
    ],
  });
}
// =================================================================================================
// 16. BUYERS AND SALES
// =================================================================================================
const BUYER_WORD = {
  person: "A random person",
  collector: "A username collector",
  reseller: "A username reseller",
};
function buyerMailCard(mail, thread, done) {
  const buy = thread.buy;
  const acct = state.social[buy.k];
  if (
    !acct ||
    (acct.banned && !window.mailThread) ||
    handleOf(buy.k).toLowerCase() !== String(buy.h).toLowerCase()
  ) {
    buy.done = true;
    return notice(thread.subj, `You don't have @${buy.h} anymore, so there's nothing to sell.`, done, true);
  }
  const [, siteName] = socOf(buy.k);
  const shut = () => done && done();
  const sold = (price) => {
    buy.done = true;
    notice(
      "Deal",
      `${buy.who} agreed to buy @${buy.h} for ${usd(price)}. You transferred the username to them.`,
      () => buyerPays(mail, buy, price, done),
      true,
    );
  };
  if (window.mailThread) {
    return jCard({
      tag: "Email",
      iconSrc: socIcon(socBase(buy.k)),
      title: "Username Offer",
      close: shut,
      lead: `<b>From:</b> ${thread.from}<br>${BUYER_WORD[buy.kind] || "Someone"} wants to buy your ${siteName} username @${buy.h}.<br><br>They're offering ${usd(buy.amt)}. You'll have to work out a deal with them over email.${acct.banned ? `<br><br>Your @${buy.h} account is banned. They don't seem to know that yet.` : ""}`,
      choices: [
        ["Reply to negotiate", () => setTimeout(() => mailThread(mail, thread, done), 60)],
        [
          "Not for sale",
          () => {
            buy.done = true;
            say(
              `${buy.who} emailed me offering ${usd(buy.amt)} for my ${siteName} username @${buy.h}. I said no.`,
            );
            notice("Not for sale", `You told ${buy.who} that @${buy.h} isn't for sale.`, done, true);
          },
        ],
      ],
    });
  }
  jCard({
    tag: "Email",
    iconSrc: socIcon(socBase(buy.k)),
    title: "Username Offer",
    close: shut,
    lead: `<b>From:</b> ${thread.from}<br>${BUYER_WORD[buy.kind] || "Someone"} wants to buy your ${siteName} username @${buy.h}.<br><br>They're offering ${usd(buy.amt)}.`,
    choices: [
      [`Sell it (${usd(buy.amt)})`, () => sold(buy.amt)],
      [
        "Ask for more",
        () => {
          const offer = Math.round((buy.amt * (1.3 + Math.random() * 0.4)) / 50) * 50;
          if (chance(buy.kind === "collector" ? 0.5 : buy.kind === "reseller" ? 0.25 : 0.4)) {
            return sold(offer);
          }
          buy.done = true;
          say(
            `I asked ${buy.who} for more money for my ${siteName} username @${buy.h}, and they stopped replying.`,
          );
          notice("No reply", `${buy.who} wouldn't go higher and stopped replying.`, done, true);
        },
      ],
      [
        "Not for sale",
        () => {
          buy.done = true;
          say(
            `${buy.who} emailed me offering ${usd(buy.amt)} for my ${siteName} username @${buy.h}. I said no.`,
          );
          notice("Not for sale", `You told ${buy.who} that @${buy.h} isn't for sale.`, done, true);
        },
      ],
    ],
  });
}
function buyerPays(mail, buy, amount, done) {
  const acct = state.social[buy.k];
  const [, siteName] = socOf(buy.k);
  const handle = loseHandle(buy.k);
  (state.socialNPC ||= {})[`${socBase(buy.k)}:${String(handle).toLowerCase()}`] = {
    name: buy.who,
    g: "m",
    celeb: false,
    subs: rint(0, 500),
    posts: 0,
    since: socYear(),
    greed: 3,
    mood: 0,
    blocked: false,
  };
  if (
    chance(
      {
        person: 0.15,
        collector: 0.08,
        reseller: 0.22,
      }[buy.kind] ?? 0.15,
    )
  ) {
    say(
      `I sold my ${siteName} username @${handle} to ${buy.who} for ${usd(amount)}, but they never paid. I got scammed.`,
    );
    return notice(
      "Scammed",
      `You gave @${handle} to ${buy.who}, but the payment never came. They blocked you everywhere.<br><br>Your account is now @${acct.handle}.`,
      done,
      true,
    );
  }
  const coin = socYear() >= MARKET_OPENS && window.INVEST ? marketCoins().filter((row) => row.live)[0] : null;
  const sent = coin ? window.INVEST.receiveCoin(coin.id, amount) : 0;
  if (sent) {
    mailTo(
      mail.addr,
      `${coin.name} Wallet`,
      `🪙 You received ${coinAmt(coin, amount)}`,
      `${buy.who} sent you ${coinAmt(coin, amount)} (${usd(amount)}) for @${handle}. It's in your crypto (Assets → Investments).`,
      null,
      true,
    );
  } else {
    saleTransfer(buy.k, buy.who);
    state.money += amount;
    renderStats();
  }
  mailTo(
    mail.addr,
    buy.who,
    `Re: Interested in @${handle}`,
    "Got the name, thanks! " +
      (sent ? `Sent you ${coinAmt(coin, amount)}.` : `I sent ${usd(amount)} to your bank account.`),
    null,
    true,
  );
  crimeSnd("ChaChing");
  say(
    `I sold my ${siteName} username @${handle} to ${buy.who} for ${usd(amount)}${sent ? ` in ${coin.tick}` : ""}.`,
  );
  notice(
    "Paid",
    `${buy.who} paid you ${sent ? `${coinAmt(coin, amount)} (${usd(amount)}). It's in your crypto now.` : `${usd(amount)} by bank transfer.`} Check your email.<br><br>Your account is now @${acct.handle}.`,
    done,
    true,
  );
}
// =================================================================================================
// 17. HACKS AND SWAT CALLS
// =================================================================================================
function hackCard(siteKey) {
  const [, siteName] = socOf(siteKey);
  const acct = state.social[siteKey];
  const handle = acct.handle;
  if (chance(acct.twofa ? 0.08 : 0.4)) {
    const lost = loseHandle(siteKey);
    jCard({
      tag: "Social",
      iconSrc: `${socIcon(socBase(siteKey))}`,
      title: "Hacked",
      surprise: true,
      lead: `Someone hacked into your ${siteName} account and swapped your username. They took @${lost} for themselves and left you with @${acct.handle}.<br><br>What will you do?`,
      choices: [
        [
          `Report it to ${siteName}`,
          () => {
            if (chance(0.3)) {
              acct.handle = lost;
              say(`${siteName} gave me back my username @${lost} after I was hacked.`);
              return notice(
                "Recovered",
                `${siteName} support restored @${lost} to your account.`,
                null,
                true,
              );
            }
            say(`My ${siteName} account was hacked and @${lost} was stolen. Support couldn't help.`);
            notice(
              "No luck",
              `${siteName} support said they couldn't do anything. @${lost} is gone.`,
              null,
              true,
            );
          },
        ],
        [
          "Let it go",
          () => {
            say(`My ${siteName} account was hacked and someone stole my username @${lost}.`);
            notice("Gone", `@${lost} is gone.`, null, true);
          },
        ],
      ],
    });
  } else {
    jCard({
      tag: "Social",
      iconSrc: `${socIcon(socBase(siteKey))}`,
      title: "Login Alert",
      surprise: true,
      lead: `Someone tried to log into your ${siteName} account (@${handle}) from a device you don't recognize. They didn't get in.<br><br>What will you do?`,
      choices: [
        [
          acct.twofa ? "Change your password" : "Turn on two-factor login",
          () => {
            acct.twofa = true;
            say(`Someone tried to hack my ${siteName} account, so I locked it down.`);
            notice("Locked down", `Your ${siteName} account is much harder to break into now.`, null, true);
          },
        ],
        [
          "Ignore it",
          () => {
            say(`Someone tried to hack my ${siteName} account.`);
            notice("Ignored", "You ignored the alert.", null, true);
          },
        ],
      ],
    });
  }
}
function swatCard(siteKey) {
  const [, siteName] = socOf(siteKey);
  const acct = state.social[siteKey];
  const handle = acct.handle;
  crimeSnd("Cops");
  jCard({
    tag: "Police",
    iconSrc: "emoji/1f6a8.png",
    title: "Swatted",
    surprise: true,
    lead: `A SWAT team kicked in your door with guns drawn after someone made a fake 911 call about your home. Once the police left, you got a message: "Give us @${handle} on ${siteName} or we do it again."<br><br>What will you do?`,
    choices: [
      [
        `Give up @${handle}`,
        () => {
          const lost = loseHandle(siteKey);
          state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 12));
          renderStats();
          say(`I was swatted by hackers who wanted my ${siteName} username. I gave them @${lost}.`);
          notice("Gave it up", `You handed over @${lost}. Your account is now @${acct.handle}.`, null, true);
        },
      ],
      [
        "Refuse",
        () => {
          const hit = chance(0.2) ? rint(10, 30) : rint(0, 6);
          state.stats.Health = clamp(state.stats.Health - hit);
          state.stats.Happiness = clamp(state.stats.Happiness - rint(10, 20));
          acct.swats = (acct.swats || 0) + 1;
          renderStats();
          say(
            `I was swatted by hackers who wanted my ${siteName} username @${handle}, but I refused to give it up.`,
          );
          notice(
            "Refused",
            `You kept @${handle}.${hit >= 10 ? " You got hurt in the raid." : ""} The hackers might try again.`,
            null,
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 18. NPC OWNERS AND FRIEND REQUESTS
// =================================================================================================
const earlyJoinBy = (base, handle, subs) => {
  const launch = SOC_LAUNCH[base] || 2004;
  const boost = subs >= 100000 ? 0 : subs >= 10000 || handle.length <= 3 ? 1 : subs >= 1000 ? 3 : null;
  if (boost == null) {
    return null;
  } else {
    return Math.min(socYear(), launch + boost);
  }
};
function npcOwner(base, handle) {
  const npcs = (state.socialNPC ||= {});
  const id = `${base}:${handle}`;
  const freeYears = (state.npcFreeY ||= {});
  if (npcs[id] === null && freeYears[id] !== socYear()) {
    delete npcs[id];
  }
  if (npcs[id] !== undefined) {
    const npc = npcs[id];
    const reuse =
      !npc || npc.celeb || npc.earlyFix || base === "roblox"
        ? null
        : earlyJoinBy(base, handle, nameValue(handle, base));
    if (npc && !npc.celeb) {
      npc.earlyFix = true;
    }
    if (reuse != null && npc.since > reuse) {
      const sinceYear = npc.since;
      npc.since = rint(SOC_LAUNCH[base] || 2004, reuse);
      npc.posts = Math.round(
        ((npc.posts || 0) * (socYear() - npc.since + 1)) / Math.max(1, socYear() - sinceYear + 1),
      );
    }
    return npc;
  }
  const celeb = celebOf(handle);
  const nameVal = nameValue(handle, base);
  if (!celeb && !chance(nameTaken(handle, base))) {
    freeYears[id] = socYear();
    return (npcs[id] = null);
  }
  const gender = chance(0.5) ? "m" : "f";
  const age = Math.max(0, Math.min(socYear() - (SOC_LAUNCH[base] || 2004), rint(0, 12)));
  const subs = celeb
    ? rint(2000000, 90000000)
    : Math.round(
        (nameVal >= 1000 ? rint(500, 20000) : rint(0, 900)) * (1 + Math.random() * 3) +
          (nameVal / 10) * Math.random(),
      );
  let since = socYear() - age;
  if (base === "roblox" && !celeb && (handle.length <= 3 || nameVal >= 1000)) {
    since = rint(2006, Math.min(handle.length <= 3 ? 2010 : 2009, socYear()));
  } else if (!celeb) {
    const early = earlyJoinBy(base, handle, nameVal);
    if (early != null) {
      since = rint(SOC_LAUNCH[base] || 2004, early);
    }
  }
  return (npcs[id] = {
    name: celeb ? celeb.name : `${uname(gender)} ${ulast(state.country)}`,
    g: gender,
    celeb: !!celeb,
    subs: subs,
    posts: rint(0, 40) * (socYear() - since + 1),
    since: since,
    greed: 0.8 + Math.random() * 2.2,
    mood: 0,
    blocked: false,
    earlyFix: true,
  });
}
function rbxInactive(base, npc) {
  return (
    base === "roblox" &&
    !npc.celeb &&
    !(npc.since > 2010) &&
    (npc.inactive === undefined &&
      socYear() - npc.since >= 4 &&
      ((npc.inactive = chance(0.6)),
      npc.inactive && (npc.lastOn = rint(npc.since, Math.min(socYear() - 3, npc.since + 3)))),
    !!npc.inactive && !npc.revealed)
  );
}
function friendRequest(siteKey, handle) {
  const base = socBase(siteKey);
  const [, siteName] = socOf(siteKey);
  const npc = npcOwner(base, handle);
  if (npc.reqYear === socYear()) {
    return notice(
      "Pending",
      `Your friend request to @${handle} is still pending. Nobody has replied.`,
      null,
      true,
    );
  } else {
    npc.reqYear = socYear();
    if (chance(Math.max(0.04, 0.2 - (socYear() - npc.lastOn) * 0.01))) {
      npc.revealed = true;
      say(`${npc.name} accepted my friend request on ${siteName}. They own @${handle}.`);
      jCard({
        tag: "Social",
        iconSrc: `${socIcon(base)}`,
        title: "Request accepted",
        surprise: true,
        lead: `${npc.name} logged back into ${siteName} for the first time since ${npc.lastOn} and accepted your friend request. They own @${handle}.<br><br>What will you do?`,
        choices: [
          ["Offer to buy the account", () => setTimeout(() => buyOfferCard(siteKey, handle), 50)],
          [
            "Just say hi",
            () => notice("Friends", `You and ${npc.name} are friends on ${siteName} now.`, null, true),
          ],
        ],
      });
      return;
    } else {
      say(`I sent a friend request to @${handle} on ${siteName} hoping to buy the name, but nobody replied.`);
      return notice(
        "No reply",
        `You sent @${handle} a friend request. The account hasn't been online since ${npc.lastOn}, and nobody replied.`,
        null,
        true,
      );
    }
  }
}
// =================================================================================================
// 19. SEARCHING AND DIGGING FOR OWNERS
// =================================================================================================
function searchCard(siteKey) {
  const base = socBase(siteKey);
  const [, siteName] = socOf(siteKey);
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Social</div>\n      <h4><img src="${socIcon(base)}" alt=""><span>Search ${siteName}</span></h4><div class="lead">Look up any ${siteName} username.</div>\n      <label class="hr-lab">Username:</label><div class="hr-sel txt"><input id="socFind" maxlength="15" autocomplete="off" spellcheck="false"\n        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px" placeholder="username"></div>\n      <button class="jm-apply ev-btn" id="socGo">Search</button>`;
  ev.style.overflow = "visible";
  const closeCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("socGo").onclick = () => {
    const handle = cleanHandle(document.getElementById("socFind").value);
    closeCard();
    if (!handle) {
      return;
    }
    if (dcTagged(siteKey)) {
      return setTimeout(
        () =>
          notice(
            "Name#1234",
            `Discord names aren't unique yet. Lots of people are ${handle}#something. Unique usernames arrive in 2023.`,
            null,
            true,
          ),
        50,
      );
    }
    if (
      Object.keys(state.social).find(
        (candidate) =>
          socBase(candidate) === base && (state.social[candidate].handle || "").toLowerCase() === handle,
      )
    ) {
      return setTimeout(
        () => notice("That's you", `@${handle} is one of your own ${siteName} accounts.`, null, true),
        50,
      );
    }
    const sold = npcOwner(base, handle);
    if (!sold || sold.sold) {
      return setTimeout(
        () =>
          notice(
            "Available",
            `Nobody on ${siteName} has @${handle}. Change one of your usernames to claim it.`,
            null,
            true,
          ),
        50,
      );
    }
    setTimeout(() => ownerCard(siteKey, handle), 50);
  };
  evWrap.classList.add("open");
  setTimeout(() => document.getElementById("socFind")?.focus(), 60);
}
function ownerCard(siteKey, handle) {
  const base = socBase(siteKey);
  const [, siteName, siteWord] = socOf(siteKey);
  const npc = npcOwner(base, handle);
  const valueNum = nameValue(handle, base);
  const capName = siteWord[0].toUpperCase() + siteWord.slice(1);
  const valueText =
    valueNum >= 1000
      ? `${valueWord(valueNum)[0].toUpperCase() + valueWord(valueNum).slice(1)} (~${usd(localPrice(valueNum))})`
      : "Common";
  if (rbxInactive(base, npc)) {
    return jCard({
      tag: "Social",
      iconSrc: `${socIcon(base)}`,
      title: `@${handle}`,
      close: true,
      lead: `@${handle} has been on ${siteName} since ${npc.since}. Its owner hasn't been online since ${npc.lastOn}.`,
      rows: [
        ["Owner", "Hidden"],
        ["Joined", npc.since],
        ["Last online", npc.lastOn],
        [capName, fmtN(npc.subs)],
        ["Username", valueText],
      ],
      choices: [
        ["Send a friend request", () => setTimeout(() => friendRequest(siteKey, handle), 50)],
        [
          `Follow @${handle}`,
          () => {
            say(`I followed @${handle} on ${siteName}.`);
            notice("Following", `You followed @${handle}.`, null, true);
          },
        ],
      ],
    });
  } else if (npc.found || npc.revealed || npc.celeb) {
    jCard({
      tag: "Social",
      iconSrc: `${socIcon(base)}`,
      title: `@${handle}`,
      close: true,
      lead: `${npc.name} has had @${handle} on ${siteName} since ${npc.since}.${npc.email ? `<br><br>Their email: ${npc.email}` : ""}`,
      rows: [
        ["Owner", npc.name],
        [siteWord[0].toUpperCase() + siteWord.slice(1), fmtN(npc.subs)],
        ["Posts", fmtN(npc.posts)],
        ["Username", valueText],
      ],
      choices: [
        [
          npc.email ? "Email them an offer" : "Offer to buy the account",
          () => setTimeout(() => buyOfferCard(siteKey, handle), 50),
        ],
        [
          `Follow @${handle}`,
          () => {
            say(`I followed @${handle} on ${siteName}.`);
            notice("Following", `You followed ${npc.name} (@${handle}).`, null, true);
          },
        ],
      ],
    });
    return;
  } else {
    return jCard({
      tag: "Social",
      iconSrc: `${socIcon(base)}`,
      title: `@${handle}`,
      close: true,
      lead: `@${handle} has been on ${siteName} since ${npc.since}. You don't know who owns it.`,
      rows: [
        ["Owner", "Unknown"],
        [capName, fmtN(npc.subs)],
        ["Posts", fmtN(npc.posts)],
        ["Username", valueText],
      ],
      choices: [
        ["Try to find information", () => setTimeout(() => digOwner(siteKey, handle), 50)],
        [
          `Follow @${handle}`,
          () => {
            say(`I followed @${handle} on ${siteName}.`);
            notice("Following", `You followed @${handle}.`, null, true);
          },
        ],
      ],
    });
  }
}
function digOwner(siteKey, handle) {
  const base = socBase(siteKey);
  const [, siteName] = socOf(siteKey);
  const npc = npcOwner(base, handle);
  if (!npc) {
    return;
  }
  if (npc.digY === socYear()) {
    return notice(
      "Nothing new",
      `You already dug into @${handle} this year. Try again next year.`,
      null,
      true,
    );
  }
  npc.digY = socYear();
  const odds = Math.min(
    0.7,
    0.3 +
      Math.min(0.2, (socYear() - npc.since) * 0.02) +
      (npc.subs > 1000 ? 0.1 : 0) +
      (npc.posts > 100 ? 0.1 : 0),
  );
  if (!chance(odds)) {
    say(`I tried to find out who owns @${handle} on ${siteName}, but came up empty.`);
    return notice(
      "Dead end",
      `You searched old posts and linked sites but couldn't find anything about whoever owns @${handle}. Try again next year.`,
      null,
      true,
    );
  }
  npc.found = true;
  npc.email = personAddr(npc.name, "rand");
  const clue = pickR([
    "an old forum signature",
    "a linked YouTube channel",
    "a reused username on another site",
    "a leaked database from an old breach",
    "a tagged photo",
  ]);
  say(`I found out ${npc.name} owns @${handle} on ${siteName}, and got their email.`);
  notice(
    "Found them",
    `Through ${clue}, you found out @${handle} belongs to ${npc.name}.<br><br>Their email: ${npc.email}`,
    () => ownerCard(siteKey, handle),
    true,
  );
}
// =================================================================================================
// 20. BUYING AND HAGGLING
// =================================================================================================
const askOf = (npc, handle, base) =>
  Math.max(
    localPrice(150),
    Math.round(localPrice((nameValue(handle, base) + npc.subs * 0.4) * npc.greed) / 50) * 50,
  );
function buyOfferCard(siteKey, handle) {
  const base = socBase(siteKey);
  const [, siteName] = socOf(siteKey);
  const npc = npcOwner(base, handle);
  if (npc.celeb) {
    return notice(
      "Not for sale",
      `@${handle} belongs to ${npc.name}. Their team won't even reply.`,
      null,
      true,
    );
  }
  if (npc.blocked) {
    return notice("Blocked", `${npc.name} blocked you after you kept asking about @${handle}.`, null, true);
  }
  const asking = Math.max(localPrice(100), localPrice(nameValue(handle, base) + npc.subs * 0.4));
  const mults = [0.25, 0.5, 0.75, 1, 1.5, 2, 3];
  socSelCard({
    icon: `${socIcon(base)}`,
    title: "Buy Account",
    lead: `Make ${npc.name} an offer for their ${siteName} account @${handle}.`,
    label: "Pick your offer:",
    opts: mults.map((mult) => usd(Math.round((asking * mult) / 50) * 50)),
    btn: "Send offer",
    onGo: (index) => {
      const price = Math.round((asking * mults[index]) / 50) * 50;
      if (state.money < price) {
        return notice("Not enough", `You don't have ${usd(price)}.`, null, true);
      }
      haggle(siteKey, handle, price);
    },
  });
}
function haggle(siteKey, handle, offer) {
  const base = socBase(siteKey);
  const [, siteName] = socOf(siteKey);
  const npc = npcOwner(base, handle);
  const ask = askOf(npc, handle, base);
  const ratio = offer / ask;
  npc.mood++;
  const fromAddr = (state.emails || []).find((mail) => !mail.hacked);
  const reply = (subj, body) => {
    if (fromAddr && npc.email) {
      mailTo(fromAddr.addr, npc.name, subj, body, npc.email, true);
    }
  };
  if (npc.email) {
    if (chance(0.3 + Math.min(0.25, (npc.mood - 1) * 0.1))) {
      say(
        `I emailed ${npc.name} an offer of ${usd(offer)} for @${handle} on ${siteName}. They never replied.`,
      );
      return notice("No reply", `${npc.name} never answered your email about @${handle}.`, null, true);
    }
    if (ratio < 1 && ratio >= 0.25 && chance(0.12)) {
      reply(`Re: @${handle}`, `Honestly I could use the money right now. ${usd(offer)} works, deal.`);
      return buyAccount(siteKey, handle, offer);
    }
    if (chance(0.25)) {
      const counter = Math.round((ask * (1.6 + Math.random() * 1.6)) / 50) * 50;
      reply(
        `Re: @${handle}`,
        `@${handle} is worth way more than that. I'd let it go for ${usd(counter)}, not a cent less.`,
      );
      return jCard({
        tag: "Social",
        iconSrc: `${socIcon(base)}`,
        title: "Reply",
        surprise: true,
        lead: `${npc.name} emailed back: "@${handle} is worth way more than that. I'd let it go for ${usd(counter)}, not a cent less."<br><br>That's far more than it's worth this year. What will you do?`,
        choices: [
          [
            `Pay ${usd(counter)}`,
            () => {
              if (state.money < counter) {
                return notice("Not enough", `You don't have ${usd(counter)}.`, null, true);
              }
              buyAccount(siteKey, handle, counter);
            },
          ],
          [
            "Ignore them",
            () => {
              say(`${npc.name} wanted ${usd(counter)} for @${handle} on ${siteName}. I ignored them.`);
            },
          ],
        ],
      });
    }
  }
  if (ratio < 0.6 && (npc.mood >= 3 || chance(0.35))) {
    npc.blocked = npc.mood >= 3;
    say(
      `I offered ${npc.name} ${usd(offer)} for @${handle} on ${siteName}. They told me to stop contacting them.`,
    );
    return notice(
      "Stop messaging me",
      `${npc.name} isn't selling @${handle} and told you to stop contacting them.${npc.blocked ? " They blocked you." : ""}`,
      null,
      true,
    );
  }
  if (ratio >= 1 || chance(Math.max(0, (ratio - 0.7) * 1.2))) {
    return buyAccount(siteKey, handle, offer);
  }
  if (ratio >= 0.35 && chance(0.65)) {
    const fairPrice = Math.round((ask * (1 + Math.random() * 0.6)) / 50) * 50;
    return jCard({
      tag: "Social",
      iconSrc: `${socIcon(base)}`,
      title: "Counteroffer",
      surprise: true,
      lead: `${npc.name} won't take ${usd(offer)} for @${handle}, but says they'd let it go for ${usd(fairPrice)}.<br><br>What will you do?`,
      choices: [
        [
          `Pay ${usd(fairPrice)}`,
          () => {
            if (state.money < fairPrice) {
              return notice("Not enough", `You don't have ${usd(fairPrice)}.`, null, true);
            }
            buyAccount(siteKey, handle, fairPrice);
          },
        ],
        [
          "Walk away",
          () => {
            say(`${npc.name} wanted ${usd(fairPrice)} for @${handle} on ${siteName}. I walked away.`);
            notice("Walked away", "You passed on their counteroffer.", null, true);
          },
        ],
      ],
    });
  }
  say(`I offered ${npc.name} ${usd(offer)} for @${handle} on ${siteName}, but they said no.`);
  notice("No deal", `${npc.name} doesn't want to sell @${handle}.`, null, true);
}
function buyAccount(siteKey, handle, price) {
  const base = socBase(siteKey);
  const [, siteName, label] = socOf(siteKey);
  const npc = npcOwner(base, handle);
  state.money -= price;
  renderStats();
  let suffix = 2;
  let storeKey = base;
  if (state.social[base]) {
    while (state.social[`${base}~${suffix}`]) {
      suffix++;
    }
    storeKey = `${base}~${suffix}`;
  }
  state.social[storeKey] = {
    subs: npc.subs,
    fake: 0,
    posts: npc.posts,
    views: npc.subs * rint(5, 30),
    years: socYear() - npc.since,
    momentum: 1,
    postsYear: 0,
    viewsYear: 0,
    monet: false,
    verified: false,
    banned: false,
    appealAt: 0,
    buysYear: 0,
    botYears: [],
    handle: handle,
    bought: state.age,
    pw: uniquePw(),
    pwY: socYear(),
  };
  npc.sold = true;
  socialStarCheck();
  say(`I bought the ${siteName} account @${handle} from ${npc.name} for ${usd(price)}.`);
  openSocialAccount(storeKey);
  screen.classList.add("open");
  notice(
    "Sold!",
    `${npc.name} sold you @${handle} for ${usd(price)}. It's in your accounts now, with its ${fmtN(npc.subs)} ${label}.`,
    null,
    true,
  );
}
// =================================================================================================
// 21. THE ACCOUNT MARKET
// =================================================================================================
const MARKET_COINS = ["CRNG", "CTETA"];
// Market inflation: 0 before the market opens, 1 by 2020, then up 25% a year (capped at 3).
const MARKET_OPENS = 2013;
const marketInflation = (year) =>
  year < MARKET_OPENS
    ? 0
    : year <= 2020
      ? 0.15 + (0.85 / (2020 - MARKET_OPENS)) * (year - MARKET_OPENS)
      : Math.min(3, 1 + (year - 2020) * 0.25);
// Price multiplier per platform.
const MARKET_DEMAND = {
  discord: 2.6,
  instagram: 1.7,
  tiktok: 1.2,
  twitter: 1.1,
  snapchat: 1,
  telegram: 1,
};
const MARKET_WEIGHT = {
  discord: 4,
  instagram: 4,
  tiktok: 2,
  twitter: 2,
};
// Quality of a listed account (0 to 1): about 20% are top quality (0.9 to 1).
function marketQuality(base) {
  const roll = Math.random();
  if (roll < 0.2) {
    return 0.9 + Math.random() * 0.1;
  } else if (roll < 0.55) {
    return 0.45 + Math.random() * 0.35;
  } else {
    return Math.random() * 0.4;
  }
}
const qualityWord = (score) =>
  score >= 0.85 ? "Great year" : score >= 0.6 ? "Good year" : score >= 0.35 ? "Average year" : "Slow year";
function marketListings() {
  const year = socYear();
  const market = state.nameMarket;
  if (market && market.year === year && market.plats && market.v === 2) {
    return market.plats;
  }
  const prices = {};
  const qualities = {};
  const words = [...WORD_RANK.keys()].filter((word) => word.length >= 3 && word.length <= 9);
  const brands = [...BRANDS];
  const randStr = (len, chars = "abcdefghijklmnopqrstuvwxyz") =>
    Array.from(
      {
        length: len,
      },
      () => chars[rint(0, chars.length - 1)],
    ).join("");
  for (const base of SOCIALS.map((pair) => pair[0]).filter(
    (site) => socLive(site) && !SOCIAL_OFF.has(site) && !NON_SOCIAL.has(site),
  )) {
    const quality = (qualities[base] = marketQuality(base));
    const list = [];
    const seen = new Set();
    const target = rint(50, 60);
    const ceiling = Math.round(250 + (1 - quality) * 12000);
    for (let tries = 0; list.length < target && tries < 900; tries++) {
      const dice = Math.random();
      const handle =
        dice < 0.04 + quality * 0.12
          ? randStr(rint(2, 3))
          : dice < 0.08 + quality * 0.16
            ? randStr(3, "0123456789")
            : dice < 0.1 + quality * 0.2
              ? pickR(brands)
              : words[rint(0, Math.min(words.length - 1, ceiling))];
      if (seen.has(handle) || handle.length < (SOC_MINLEN[base] || 1) || CELEBS.has(handle)) {
        continue;
      }
      if (
        Object.keys(state.social).some(
          (site) => socBase(site) === base && (state.social[site].handle || "").toLowerCase() === handle,
        )
      ) {
        continue;
      }
      const nameVal = nameValue(handle, base);
      if (nameVal < 40) {
        continue;
      }
      const cost = Math.min(
        220000,
        Math.max(
          25,
          nameVal * (1.2 + Math.random() * 0.8) * (MARKET_DEMAND[base] || 0.8) * marketInflation(year),
        ),
      );
      seen.add(handle);
      list.push({
        base: base,
        h: handle,
        price: Math.max(5, Math.round(localPrice(cost) / 5) * 5),
      });
    }
    prices[base] = list.sort((x, y) => y.price - x.price);
    if (BIG_PLATS.has(base)) {
      const rows = [];
      for (let count = rint(2, 4); count > 0; count--) {
        const listName = words[rint(0, Math.min(words.length - 1, 4000))] + (chance(0.4) ? rint(1, 99) : "");
        if (!seen.has(listName)) {
          seen.add(listName);
          rows.push({
            base: base,
            h: listName,
            verified: true,
            subs: rint(5000, 250000),
            price: Math.max(5, Math.round(localPrice(rint(1000, 2500)) / 5) * 5),
          });
        }
      }
      const artists = window.ARTISTS || {};
      const celebs = [
        ...[...CELEBS]
          .filter(([, item]) => year >= item.year)
          .map(([entry, info]) => ({
            h: entry,
            name: info.name,
            big: info.big,
          })),
        ...Object.entries(artists)
          .filter(([, item]) => item.year <= year && item.tier <= 2)
          .map(([entry, info]) => ({
            h: entry,
            name: info.name,
            big: info.tier === 1,
          })),
      ];
      const taken = new Set(Object.values(state.social).map((rec) => (rec.handle || "").toLowerCase()));
      for (const row of [...celebs]
        .sort(() => Math.random() - 0.5)
        .filter((it) => !seen.has(it.h) && !taken.has(it.h))
        .slice(0, rint(1, 3))) {
        seen.add(row.h);
        rows.push({
          base: base,
          h: row.h,
          verified: true,
          celeb: {
            name: row.name,
            big: row.big,
          },
          subs: row.big ? rint(50, 300) * 1000000 : rint(4, 60) * 1000000,
          price: Math.max(
            5,
            Math.round(localPrice(row.big ? rint(200, 300) * 1000 : rint(100, 200) * 1000) / 5) * 5,
          ),
        });
      }
      prices[base] = [...rows.sort((x, y) => y.price - x.price), ...prices[base]];
    }
  }
  state.nameMarket = {
    v: 2,
    year: year,
    plats: prices,
    quality: qualities,
  };
  return prices;
}
const coinAmt = (coin, amount) => {
  const units = amount / coin.price;
  return `${units >= 100 ? fmtN(units) : +units.toPrecision(3)} ${coin.tick}`;
};
const marketCoins = () => (window.INVEST ? MARKET_COINS.map((id) => window.INVEST.coinInfo(id)) : []);
