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
    ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MONEY_AND_SOCIAL")}</div>
        <h4><img src="emoji/1f512.png" alt=""><span>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</span></h4>
        <div class="lead">${curPw ? L("ACCOUNT_SECURITY_CHANGE_THE_PASSWORD_FOR_YOUR", { SITE_NAME: siteName }) : L("ACCOUNT_SECURITY_PICK_A_PASSWORD_FOR_YOUR", { SITE_NAME: siteName })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_USING_THE_SAME_PASSWORD_EVERYWHERE")}</div>
        <label class="hr-lab">${FL_I18N.L("BANKING_AND_PASSWORD")}</label><div class="hr-sel txt"><input id="pwIn" maxlength="24" autocomplete="off" spellcheck="false"
          style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px" value="${escAttr(curPw || usualPw())}"></div>
        <div class="lead" id="pwHint" style="font-size:14px;margin:10px 0 18px"></div>
        <button class="jm-apply ev-btn" id="pwGen">${FL_I18N.L("BANKING_AND_MAKE_A_STRONG_PASSWORD")}</button><button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("ACCOUNT_SECURITY_USE_THIS_PASSWORD")}</button>`;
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
        ? L("BANKING_AND_YOU_ALREADY_USE_THIS_PASSWORD", { REUSED: reused, VALUE: reused > 1 ? "s" : "" })
        : L("BANKING_AND_YOU_DON_T_USE_THIS");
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
        return notice(L("BANKING_AND_TOO_SHORT"), L("BANKING_AND_PASSWORDS_NEED_AT_LEAST_6"), null, true);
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
    L("ACCOUNT_SECURITY_AN_OLD_2007_BACKUP_OF"),
  ],
  [
    "myspace",
    2008,
    2016,
    1,
    L("ACCOUNT_SECURITY_USERNAMES_EMAIL_ADDRESSES_AND_PASSWORDS"),
  ],
  [
    "psn",
    2011,
    2011,
    1,
    L("ACCOUNT_SECURITY_AN_ATTACKER_BROKE_INTO_THE"),
  ],
  [
    "steam",
    2011,
    2011,
    1,
    L("ACCOUNT_SECURITY_INTRUDERS_GOT_INTO_A_STEAM"),
  ],
  ["linkedin", 2012, 2012, 1, L("ACCOUNT_SECURITY_MILLIONS_OF_LINKEDIN_PASSWORDS_WERE")],
  [
    "leagueoflegends",
    2012,
    2012,
    1,
    L("ACCOUNT_SECURITY_ATTACKERS_TOOK_USERNAMES_EMAIL_ADDRESSES"),
  ],
  [
    "battlenet",
    2012,
    2012,
    1,
    L("ACCOUNT_SECURITY_ATTACKERS_GOT_INTO_OUR_NETWORK"),
  ],
  ["tumblr", 2013, 2016, 1, L("ACCOUNT_SECURITY_A_SET_OF_EMAIL_ADDRESSES")],
  ["neopets", 2013, 2016, 1, L("ACCOUNT_SECURITY_USERNAMES_EMAIL_ADDRESSES_AND_PASSWORDS_2")],
  [
    "twitter",
    2018,
    2018,
    0,
    L("ACCOUNT_SECURITY_A_BUG_STORED_PASSWORDS_UNMASKED"),
  ],
  [
    "instagram",
    2019,
    2019,
    0,
    L("ACCOUNT_SECURITY_SOME_PASSWORDS_WERE_STORED_IN"),
  ],
  [
    "webkinz",
    2019,
    2019,
    1,
    L("ACCOUNT_SECURITY_THE_WEBKINZ_WORLD_FORUMS_WERE"),
  ],
  [
    "animaljam",
    2020,
    2020,
    1,
    L("ACCOUNT_SECURITY_A_DATABASE_WITH_USERNAMES_EMAIL"),
  ],
  [
    "neopets",
    2022,
    2022,
    1,
    L("ACCOUNT_SECURITY_A_DATABASE_WITH_ACCOUNT_DETAILS"),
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
            ? L("ACCOUNT_SECURITY_IMPORTANT_SECURITY_INCIDENT", { SITE_NAME: siteName })
            : L("ACCOUNT_SECURITY_IMPORTANT_INFORMATION_ABOUT_YOUR_ACCOUNT", { SITE_NAME: siteName }),
          `${pwYear === leakYear ? L("ACCOUNT_SECURITY_WE_RECENTLY_DISCOVERED_THAT") : L("ACCOUNT_SECURITY_WE_RECENTLY_LEARNED_THAT_IN", { PW_YEAR: pwYear })} ${note}.${samePw ? FL_I18N.L("ACCOUNT_SECURITY_AS_A_PRECAUTION_WE_VE") : ""}${active ? FL_I18N.L("ACCOUNT_SECURITY_IF_YOU_USED_THE_SAME") : ""}`,
        );
      }
      say(
        L("ACCOUNT_SECURITY_TOLD_ME_MY_ACCOUNT_DATA", { SITE_NAME: siteName, VALUE: active ? "stolen" : "exposed", VALUE_2: pwYear === leakYear ? "" : `${pwYear} ` }),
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
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: socIcon(socBase(siteKey)),
      title: L("ACCOUNT_SECURITY_DATA_BREACH"),
      surprise: false,
      lead: `${FL_I18N.L("ACCOUNT_SECURITY_WAS_HACKED_AND_YOUR_PASSWORD", { SITE_NAME: siteName, VALUE: year < socYear() - 1 ? FL_I18N.L("ACCOUNT_SECURITY_BACK_IN", { YEAR: year }) : "" })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_USE_THE_SAME_PASSWORD", { JOIN: mailAccts.map((acct) => acct.addr).join(", "), VALUE: names.length ? ` and ${names.join(", ")}` : "" })}`,
      choices: [
        [
          L("ACCOUNT_SECURITY_CHANGE_IT_EVERYWHERE"),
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
            say(L("ACCOUNT_SECURITY_MY_PASSWORD_LEAKED_SO_I", { SITE_NAME: siteName }));
            notice(
              L("ACCOUNT_SECURITY_LOCKED_DOWN"),
              L("ACCOUNT_SECURITY_YOU_CHANGED_YOUR_PASSWORD_ON", { TOTAL: total, VALUE: total > 1 ? "s" : "" }),
              null,
              true,
            );
          },
        ],
        [
          L("MILEV_GENERAL_IGNORE_IT"),
          () => {
            say(
              L("ACCOUNT_SECURITY_MY_PASSWORD_LEAKED_IN_A", { SITE_NAME: siteName }),
            );
          },
        ],
      ],
    });
  }
  if (!otherSites.length) {
    return notice(
      L("ACCOUNT_SECURITY_DATA_BREACH"),
      L("ACCOUNT_SECURITY_WAS_AND_YOUR_ACCOUNT_WAS", { SITE_NAME: siteName, VALUE: leaks ? "hacked" : L("ACCOUNT_SECURITY_CAUGHT_STORING_PASSWORDS_BADLY"), VALUE_2: year < socYear() - 1 ? FL_I18N.L("ACCOUNT_SECURITY_BACK_IN", { YEAR: year }) : "", VALUE_3: leaks ? FL_I18N.L("ACCOUNT_SECURITY_YOUR_PASSWORD_THERE_WAS_RESET") : FL_I18N.L("ACCOUNT_SECURITY_CHANGING_YOUR_PASSWORD_IS_A") }),
      null,
      true,
    );
  }
  jCard({
    tag: FL_I18N.L("MONEY_AND_SOCIAL"),
    iconSrc: socIcon(socBase(siteKey)),
    title: L("ACCOUNT_SECURITY_DATA_BREACH"),
    surprise: false,
    lead: `${FL_I18N.L("ACCOUNT_SECURITY_WAS_HACKED_AND_YOUR_PASSWORD", { SITE_NAME: siteName, VALUE: year < socYear() - 1 ? FL_I18N.L("ACCOUNT_SECURITY_BACK_IN", { YEAR: year }) : "" })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_USE_THE_SAME_PASSWORD_2", { LENGTH: otherSites.length, VALUE: otherSites.length > 1 ? "s" : "", JOIN: [...new Set(otherSites.map((key) => socOf(key)[1]))].slice(0, 4).join(", ") })}`,
    choices: [
      [
        L("ACCOUNT_SECURITY_CHANGE_IT_EVERYWHERE"),
        () => {
          otherSites.forEach((site) => setPw(site, uniquePw()));
          if (bankPwOf() === pw) {
            state.bankPw = uniquePw();
            state.bankPwY = socYear();
          }
          say(L("ACCOUNT_SECURITY_MY_PASSWORD_LEAKED_SO_I_2", { SITE_NAME: siteName }));
          notice(
            L("ACCOUNT_SECURITY_LOCKED_DOWN"),
            L("ACCOUNT_SECURITY_YOU_CHANGED_YOUR_PASSWORD_ON_2", { LENGTH: otherSites.length, VALUE: otherSites.length > 1 ? "s" : "" }),
            null,
            true,
          );
        },
      ],
      [
        L("MILEV_GENERAL_IGNORE_IT"),
        () => {
          say(L("ACCOUNT_SECURITY_MY_PASSWORD_LEAKED_IN_A_2", { SITE_NAME: siteName }));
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
    FL_I18N.L("MY_JOB_RUSSIA"),
    FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"),
    FL_I18N.L("MY_JOB_VIETNAM"),
    FL_I18N.L("BANKING_AND_NIGERIA"),
    FL_I18N.L("BANKING_AND_ROMANIA"),
    FL_I18N.L("ACCOUNT_SECURITY_INDONESIA"),
    L("BANKING_AND_AN_UNKNOWN_DEVICE"),
  ]);
  setPw(siteKey, uniquePw());
  if (notSocial(siteKey)) {
    say(L("ACCOUNT_SECURITY_SOMEONE_GOT_INTO_MY_ACCOUNT", { SITE_NAME: siteName, SITE: leak.site }));
    return notice(
      L("ACCOUNT_SECURITY_ACCOUNT_HACKED"),
      L("ACCOUNT_SECURITY_SOMEONE_IN_LOGGED_INTO_YOUR", { PLACE: place, SITE_NAME: siteName, SITE: leak.site, Y: leak.y }),
      null,
      true,
    );
  }
  if (value >= 1000) {
    const handle = loseHandle(siteKey);
    return jCard({
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: socIcon(base),
      title: L("ACCOUNT_SECURITY_ACCOUNT_STOLEN"),
      surprise: true,
      lead: `${FL_I18N.L("ACCOUNT_SECURITY_HACKERS_LOGGED_INTO_YOUR_ACCOUNT", { SITE_NAME: siteName, HANDLE: handle, SITE: leak.site, Y: leak.y, HANDLE_2: handle, HANDLE_3: acct.handle })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("ACCOUNT_SECURITY_REPORT_IT_TO", { SITE_NAME: siteName }),
          () => {
            if (chance(0.25)) {
              acct.handle = handle;
              say(L("ACCOUNT_SECURITY_GAVE_ME_BACK_AFTER_HACKERS", { SITE_NAME: siteName, HANDLE: handle }));
              return notice(
                FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"),
                L("ACCOUNT_SECURITY_SUPPORT_RESTORED_TO_YOUR_ACCOUNT", { SITE_NAME: siteName, HANDLE: handle }),
                null,
                true,
              );
            }
            say(
              L("ACCOUNT_SECURITY_HACKERS_STOLE_MY_USERNAME_WITH", { SITE_NAME: siteName, HANDLE: handle, SITE: leak.site }),
            );
            notice(L("RELATIONSHIPS_AND_NO_LUCK"), L("ACCOUNT_SECURITY_SUPPORT_COULDN_T_DO_ANYTHING", { SITE_NAME: siteName, HANDLE: handle }), null, true);
          },
        ],
        [
          L("MILEV_GENERAL_LET_IT_GO"),
          () => {
            say(
              L("ACCOUNT_SECURITY_HACKERS_STOLE_MY_USERNAME_WITH_2", { SITE_NAME: siteName, HANDLE: handle, SITE: leak.site }),
            );
            notice(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("ACCOUNT_SECURITY_IS_GONE", { HANDLE: handle }), null, true);
          },
        ],
      ],
    });
  }
  const mischief = hackMischief(siteKey, 0.05, 0.2);
  say(
    L("ACCOUNT_SECURITY_HACKERS_GOT_INTO_MY_ACCOUNT", { SITE_NAME: siteName, SITE: leak.site, LOG: mischief.log }),
  );
  notice(
    L("ACCOUNT_SECURITY_ACCOUNT_HACKED"),
    `${FL_I18N.L("ACCOUNT_SECURITY_SOMEONE_IN_LOGGED_INTO_YOUR_2", { PLACE: place, SITE_NAME: siteName, SITE: leak.site, Y: leak.y, TEXT: mischief.text })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_RESET_YOUR_PASSWORD", { AFTER: mischief.after })}`,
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
    ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_LOST", { FMT_N: fmtN(lost), REPLACE: lost === 1 ? label.replace(/s$/, "") : label })}`
    : "";
  const insult = pickR([
    L("ACCOUNT_SECURITY_YOU_ALL_SUCK_LOL"),
    L("ACCOUNT_SECURITY_THIS_GAME_IS_TRASH_AND"),
    L("ACCOUNT_SECURITY_HACKED_LMAO_GET_REKT"),
    L("ACCOUNT_SECURITY_L_RATIO_YOU_GOT_HACKED"),
  ]);
  const actions = gaming
    ? [
        () => {
          acct.about = base === "roblox" && year >= 2009 ? rbxFilter(FL_I18N.L("ACCOUNT_SECURITY_SHIT", { INSULT: insult })) : FL_I18N.L("ACCOUNT_SECURITY_SHIT", { INSULT: insult });
          return {
            text: L("ACCOUNT_SECURITY_CHANGED_YOUR_ABOUT_ME_TO"),
            log: L("ACCOUNT_SECURITY_CHANGED_MY_ABOUT_ME_TO"),
            after:
              base === "roblox" && year >= 2009
                ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_ROBLOX_S_FILTER_TURNED_MOST")}`
                : `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_CHANGE_IT_BEFORE_A_MODERATOR")}`,
          };
        },
        ...(base === "roblox" && (rbxOf(siteKey).robux || 0) > 0
          ? [
              () => {
                const robloxAcct = rbxOf(siteKey);
                const robux = robloxAcct.robux;
                robloxAcct.robux = 0;
                return {
                  text: L("ACCOUNT_SECURITY_SPENT_ALL_YOUR_ROBUX_R", { FMT_N: fmtN(robux) }),
                  log: L("ACCOUNT_SECURITY_SPENT_ALL_MY_ROBUX"),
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
                  text: L("ACCOUNT_SECURITY_TRADED_AWAY_YOUR_TO_THEIR", { NAME: robloxAcct.name || "item" }),
                  log: L("ACCOUNT_SECURITY_TRADED_AWAY_MY", { NAME: robloxAcct.name || "item" }),
                  after: "",
                };
              },
            ]
          : []),
        () => {
          run();
          return {
            text: L("ACCOUNT_SECURITY_SENT_RUDE_MESSAGES_TO_EVERYONE"),
            log: L("ACCOUNT_SECURITY_SENT_RUDE_MESSAGES_TO_MY"),
            after: lostText,
          };
        },
        () => ({
          text: L("ACCOUNT_SECURITY_CHANGED_YOUR_AVATAR_TO_SOMETHING"),
          log: L("ACCOUNT_SECURITY_MESSED_WITH_MY_AVATAR"),
          after: "",
        }),
      ]
    : [
        () => {
          run();
          return {
            text: L("ACCOUNT_SECURITY_POSTED_A_BUNCH_OF_EMBARRASSING"),
            log: L("ACCOUNT_SECURITY_POSTED_EMBARRASSING_STUFF_FROM_MY"),
            after: lostText,
          };
        },
        () => {
          run();
          return {
            text: L("ACCOUNT_SECURITY_MESSAGED_ALL_YOUR_WEIRD_LINKS", { LABEL: label }),
            log: L("ACCOUNT_SECURITY_MESSAGED_MY_WEIRD_LINKS", { LABEL: label }),
            after: lostText,
          };
        },
        () => {
          acct.about = FL_I18N.L("ACCOUNT_SECURITY_SHIT", { INSULT: insult });
          return {
            text: L("ACCOUNT_SECURITY_CHANGED_YOUR_BIO_TO_SWEAR"),
            log: L("ACCOUNT_SECURITY_CHANGED_MY_BIO_TO_SWEAR"),
            after: `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_CHANGE_IT_BACK_BEFORE_PEOPLE")}`,
          };
        },
        () => {
          run();
          return {
            text: L("ACCOUNT_SECURITY_STARTED_FIGHTS_IN_THE_COMMENTS"),
            log: L("ACCOUNT_SECURITY_STARTED_FIGHTS_IN_COMMENTS_AS"),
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
        L("ACCOUNT_SECURITY_NEW_SIGN_IN_TO_YOUR"),
        L("ACCOUNT_SECURITY_SOMEONE_SIGNED_IN_TO_YOUR", { SITE_NAME: siteName }),
        null,
        true,
      );
    }
    say(L("ACCOUNT_SECURITY_SOMEONE_GUESSED_MY_PASSWORD_AND", { SITE_NAME: siteName }));
    return notice(
      L("ACCOUNT_SECURITY_ACCOUNT_HACKED"),
      L("ACCOUNT_SECURITY_SOMEONE_GUESSED_YOUR_PASSWORD_AND", { SITE_NAME: siteName, SITE_NAME_2: siteName }),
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
        L("ACCOUNT_SECURITY_NEW_SIGN_IN_TO_YOUR"),
        L("ACCOUNT_SECURITY_THERE_WAS_A_SIGN_IN", { SHOW_HANDLE: showHandle(siteKey) }),
        null,
        true,
      );
    }
    say(L("ACCOUNT_SECURITY_SOMEONE_GOT_INTO_MY_ACCOUNT_2", { SITE_NAME: siteName }));
    return notice(
      L("ACCOUNT_SECURITY_HACKER_KICKED_OUT"),
      L("ACCOUNT_SECURITY_SOMEONE_GUESSED_YOUR_PASSWORD_AND_2", { SITE_NAME: siteName }),
      null,
      true,
    );
  }
  if (outcome === "spam") {
    setPw(siteKey, uniquePw());
    const mischief = hackMischief(siteKey);
    say(L("ACCOUNT_SECURITY_HACKERS_GOT_INTO_MY_ACCOUNT_2", { SITE_NAME: siteName, LOG: mischief.log }));
    return notice(
      L("ACCOUNT_SECURITY_ACCOUNT_HACKED"),
      L("ACCOUNT_SECURITY_SOMEONE_GUESSED_YOUR_PASSWORD_AND_3", { SITE_NAME: siteName, TEXT: mischief.text, AFTER: mischief.after }),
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
        ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_INFORMATION_WAS_CHANGED")
        : L("ACCOUNT_SECURITY_WE_LOCKED_YOUR_ACCOUNT_TO"),
      outcome === "changed"
        ? L("ACCOUNT_SECURITY_THE_EMAIL_ADDRESS_ON_YOUR", { SITE_NAME: siteName, MAIL: mail, VALUE: handle ? FL_I18N.L("ACCOUNT_SECURITY_YOUR_USERNAME_WAS_ALSO_CHANGED", { HANDLE: handle }) : "" })
        : L("ACCOUNT_SECURITY_WE_NOTICED_SIGN_INS_TO", { SITE_NAME: siteName }),
      null,
      true,
    );
  }
  say(
    outcome === "changed"
      ? L("ACCOUNT_SECURITY_SOMEONE_GUESSED_MY_PASSWORD_AND_2", { SITE_NAME: siteName, MAIL: mail })
      : L("ACCOUNT_SECURITY_LOCKED_MY_ACCOUNT_AFTER_SOMEONE", { SITE_NAME: siteName }),
  );
  notice(
    outcome === "changed" ? L("ACCOUNT_SECURITY_ACCOUNT_HIJACKED") : L("MONEY_AND_ACCOUNT_LOCKED"),
    outcome === "changed"
      ? `${FL_I18N.L("ACCOUNT_SECURITY_SOMEONE_GUESSED_YOUR_PASSWORD_AND_4", { SITE_NAME: siteName, MAIL: mail, VALUE: handle ? FL_I18N.L("ACCOUNT_SECURITY_THEY_ALSO_TOOK", { HANDLE: handle }) : "" })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THE_ACCOUNT_IS_DISABLED_UNTIL")}`
      : `${FL_I18N.L("ACCOUNT_SECURITY_DEACTIVATED_YOUR_ACCOUNT_FOR_YOUR_2", { SITE_NAME: siteName })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_APPEAL_TO_GET_IT_BACK")}`,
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
const waitNote = (acct) => (banWait(acct) >= 5 ? FL_I18N.L("ACCOUNT_SECURITY_AFTER_WAITING_YEARS", { BAN_WAIT: banWait(acct) }) : "");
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
    title: FL_I18N.L("SOCIAL_ACCOUNTS_APPEAL"),
    lead:
      acct.hackWhy === "changed"
        ? L("ACCOUNT_SECURITY_SOMEONE_CHANGED_THE_EMAIL_ON", { SITE_NAME: siteName, HACK_MAIL: acct.hackMail })
        : L("ACCOUNT_SECURITY_DEACTIVATED_YOUR_ACCOUNT_FOR_YOUR", { SITE_NAME: siteName }),
    label: L("SOCIAL_ACCOUNTS_PICK_YOUR_APPEAL"),
    opts: [L("ACCOUNT_SECURITY_SEND_PROOF_OF_ID"), L("ACCOUNT_SECURITY_ANSWER_MY_SECURITY_QUESTIONS"), L("ACCOUNT_SECURITY_SEND_AN_ANGRY_MESSAGE")],
    btn: L("SOCIAL_ACCOUNTS_SUBMIT_APPEAL"),
    onGo: (choice) => {
      if (state.age < acct.appealAt) {
        return notice(
          L("SOCIAL_ACCOUNTS_TOO_SOON"),
          L("ACCOUNT_SECURITY_WON_T_LOOK_AT_ANOTHER", { SITE_NAME: siteName, APPEAL_AT: acct.appealAt }),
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
        say(L("ACCOUNT_SECURITY_GAVE_MY_ACCOUNT_BACK_AFTER", { SITE_NAME: siteName, NOTE: note, VALUE: handle ? `, with @${handle}` : "" }));
        if (acct.email) {
          mailTo(
            acct.email,
            siteName,
            L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_RESTORED"),
            L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_YOURS_AGAIN", { SITE_NAME: siteName, VALUE: handle ? FL_I18N.L("ACCOUNT_SECURITY_YOUR_USERNAME_WAS_RESTORED", { HANDLE: handle }) : "" }),
            null,
            true,
          );
        }
        notice(
          FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"),
          L("ACCOUNT_SECURITY_RESTORED_YOUR_ACCOUNT_YOU_HAVE", { SITE_NAME: siteName, VALUE: handle ? FL_I18N.L("ACCOUNT_SECURITY_AND_GAVE_YOU_BACK", { HANDLE: handle }) : "" }),
          () => showAcct(siteKey),
          true,
        );
        return;
      }
      const pick = rint(1, 2);
      acct.appealAt = state.age + pick;
      say(L("ACCOUNT_SECURITY_DENIED_MY_APPEAL_TO_GET", { SITE_NAME: siteName }));
      notice(
        L("SOCIAL_ACCOUNTS_APPEAL_DENIED"),
        L("ACCOUNT_SECURITY_COULDN_T_CONFIRM_THE_ACCOUNT", { SITE_NAME: siteName, PICK: pick, VALUE: pick > 1 ? "s" : "" }),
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
    pickR([FL_I18N.L("MY_JOB_RUSSIA"), FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"), FL_I18N.L("MY_JOB_VIETNAM"), FL_I18N.L("BANKING_AND_NIGERIA"), FL_I18N.L("BANKING_AND_ROMANIA"), FL_I18N.L("ACCOUNT_SECURITY_INDONESIA"), L("BANKING_AND_AN_UNKNOWN_DEVICE")]);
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
      ? L("ACCOUNT_SECURITY_HACKERS_WHO_GOT_INTO_MY", { ADDR: hacker.addr, ADDR_2: mail.addr })
      : leak
        ? L("ACCOUNT_SECURITY_SOMEONE_GOT_INTO_MY_EMAIL", { ADDR: mail.addr, SITE: leak.site })
        : L("ACCOUNT_SECURITY_SOMEONE_GUESSED_THE_PASSWORD_TO", { ADDR: mail.addr }),
  );
  notice(
    L("ACCOUNT_SECURITY_EMAIL_HACKED"),
    (hacker
      ? L("ACCOUNT_SECURITY_THE_HACKERS_WHO_TOOK_OVER", { ADDR: hacker.addr, ADDR_2: mail.addr, ADDR_3: mail.addr })
      : leak
        ? L("ACCOUNT_SECURITY_SOMEONE_IN_SIGNED_IN_TO", { WHERE: where, ADDR: mail.addr, SITE: leak.site, Y: leak.y })
        : L("ACCOUNT_SECURITY_SOMEONE_IN_GUESSED_THE_PASSWORD", { WHERE: where, ADDR: mail.addr })) +
      ` ${FL_I18N.L("ACCOUNT_SECURITY_THEY_CHANGED_THE_PASSWORD_SO")}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_TRY_RECOVERING_IT_IN_THE")}`,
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
      type: L("ACCOUNT_SECURITY_OUTGOING_WIRE"),
      desc: L("ACCOUNT_SECURITY_WIRE_TRANSFER_TO_EXT_ACCT", { ACCT_NO: acctNo }),
    };
    state.money = 0;
  }
  funded.forEach((acct) => {
    sideTx(acct.num, -acct.bal, L("ACCOUNT_SECURITY_OUTGOING_WIRE"), L("ACCOUNT_SECURITY_WIRE_TRANSFER_TO_EXT_ACCT", { ACCT_NO: acctNo }));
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
    L("ACCOUNT_SECURITY_UNUSUAL_ACTIVITY_ON_YOUR_ACCOUNT"),
    L("ACCOUNT_SECURITY_WE_DETECTED_TRANSFERS_OF_OUT", { USD: usd(total), SLICE: acctNo.slice(4) }),
    bankAddr(),
    true,
  );
  say(
    leak
      ? L("ACCOUNT_SECURITY_HACKERS_BROKE_INTO_MY_ACCOUNT", { BANK: bank, SITE: leak.site, USD: usd(total) })
      : L("ACCOUNT_SECURITY_HACKERS_GUESSED_MY_PASSWORD_AND", { BANK: bank, USD: usd(total) }),
  );
  notice(
    L("ACCOUNT_SECURITY_BANK_ACCOUNT_HACKED"),
    `${FL_I18N.L("ACCOUNT_SECURITY_THEY_WIRED_OUT_ALL_OF", { L: leak ? L("ACCOUNT_SECURITY_SOMEONE_LOGGED_INTO_YOUR_ACCOUNT", { BANK: bank, SITE: leak.site, Y: leak.y }) : L("ACCOUNT_SECURITY_SOMEONE_GUESSED_YOUR_ONLINE_BANKING", { BANK: bank }), USD: usd(total) })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_CAN_DISPUTE_THE_TRANSFERS")}`,
    null,
    true,
  );
  const spouse = (state.lovers || []).find((lover) => lover.married && !lover.dead && !lover.ex);
  if (spouse) {
    queueRoll(() => spouseBankFight(spouse, total));
  }
}
const BANK_FIGHT = [
  L("ACCOUNT_SECURITY_YOU_USED_THE_SAME_PASSWORD"),
  L("ACCOUNT_SECURITY_HOW_COULD_YOU_LET_SOMEONE"),
  L("ACCOUNT_SECURITY_THAT_WAS_OUR_MONEY_OUR"),
  L("ACCOUNT_SECURITY_I_TOLD_YOU_TO_CHANGE"),
  L("ACCOUNT_SECURITY_WE_SHARE_THAT_ACCOUNT_YOU"),
  L("ACCOUNT_SECURITY_DO_YOU_EVEN_KNOW_HOW"),
  L("ACCOUNT_SECURITY_I_CAN_T_BELIEVE_I"),
  L("ACCOUNT_SECURITY_WHAT_ARE_WE_SUPPOSED_TO"),
  L("ACCOUNT_SECURITY_YOUR_PASSWORD_WAS_PROBABLY_PASSWORD123"),
  L("ACCOUNT_SECURITY_DON_T_YOU_DARE_TELL"),
  L("ACCOUNT_SECURITY_I_M_SO_ANGRY_I"),
  L("ACCOUNT_SECURITY_EVERY_CENT_WE_HAD_IS"),
  L("ACCOUNT_SECURITY_OUR_KIDS_COULD_HAVE_GONE"),
  L("ACCOUNT_SECURITY_I_AM_NEVER_LETTING_YOU"),
];
function spouseBankFight(lover, amount) {
  if (lover.dead || !lover.married) {
    return;
  }
  const title = loverTitle(lover);
  const female = lover.g === "f";
  const pronoun = female ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const objPronoun = female ? "her" : "him";
  const options = [...BANK_FIGHT]
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map((text) => `"${text}"`)
    .join("<br><br>");
  const answer = (done) => {
    lover.rel = 0;
    say(L("ACCOUNT_SECURITY_MY_WAS_FURIOUS_THAT_OUR", { TITLE: title, FIRST: lover.first, DONE: done }));
    renderStats();
    notice(
      L("ACCOUNT_SECURITY_RELATIONSHIP_RUINED"),
      L("ACCOUNT_SECURITY_IS_LIVID_YOUR_RELATIONSHIP_HAS", { FIRST: lover.first }),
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
    title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
    lead: `${FL_I18N.L("ACCOUNT_SECURITY_YOUR_FOUND_OUT_HACKERS_EMPTIED", { TITLE: title, FIRST: lover.first, USD: usd(amount) })}<br><br>${options}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    surprise: true,
    bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), lover.rel]],
    choices: [
      [L("ACCOUNT_SECURITY_APOLOGIZE_TO", { OBJ_PRONOUN: objPronoun }), () => answer(L("ACCOUNT_SECURITY_I_APOLOGIZED_BUT_IT_DIDN"))],
      [L("ACCOUNT_SECURITY_BLAME_THE_HACKERS"), () => answer(L("ACCOUNT_SECURITY_SAID_IT_WAS_STILL_MY", { PRONOUN: pronoun }))],
      [L("MILEV_PARARESCUE_ARGUE_BACK"), () => answer(L("ACCOUNT_SECURITY_WE_HAD_A_HUGE_FIGHT"))],
      [L("ACCOUNT_SECURITY_PROMISE_TO_GET_IT_BACK"), () => answer(L("ACCOUNT_SECURITY_DIDN_T_BELIEVE_ME", { PRONOUN: pronoun }))],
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
      L("ACCOUNT_SECURITY_UNDER_REVIEW"),
      L("ACCOUNT_SECURITY_IS_STILL_LOOKING_AT_YOUR", { BANK: bank }),
      null,
      true,
    );
  }
  const choices = [
    [L("ACCOUNT_SECURITY_FILE_A_FRAUD_CLAIM_ONLINE"), 0.5],
    [L("ACCOUNT_SECURITY_CALL_THE_FRAUD_DEPARTMENT"), 0.4],
    [L("ACCOUNT_SECURITY_GO_TO_A_BRANCH_IN"), 0.6],
  ];
  socSelCard({
    icon: "emoji/1f3e6.png",
    title: L("ACCOUNT_SECURITY_DISPUTE_TRANSFERS"),
    tag: FL_I18N.L("JOBS_BANK"),
    lead: L("ACCOUNT_SECURITY_HACKERS_WIRED_OUT_OF_YOUR", { USD: usd(claim.amt), BANK: bank }),
    label: FL_I18N.L("ACCOUNT_SECURITY_HOW"),
    opts: choices.map((opt) => opt[0]),
    btn: FL_I18N.L("ACCOUNT_SECURITY_DISPUTE"),
    onGo: (index) => {
      claim.tries++;
      claim.appealAt = state.age + 1;
      if (chance(choices[index][1])) {
        claim.done = true;
        if (chance(0.6)) {
          txNote = {
            memo: "refund",
            type: L("ACCOUNT_SECURITY_FRAUD_CREDIT"),
            desc: L("ACCOUNT_SECURITY_FRAUD_CLAIM_CREDIT"),
          };
          state.money += claim.amt;
          renderStats();
          bankSound();
          bankMailTo(
            bank,
            L("ACCOUNT_SECURITY_YOUR_DISPUTE_WAS_RESOLVED"),
            L("ACCOUNT_SECURITY_WE_VE_FINISHED_INVESTIGATING_AND", { USD: usd(claim.amt) }),
            bankAddr(),
            true,
          );
          say(L("ACCOUNT_SECURITY_INVESTIGATED_AND_GAVE_ME_BACK", { BANK: bank, USD: usd(claim.amt) }));
          return notice(
            L("ACCOUNT_SECURITY_MONEY_RETURNED"),
            L("ACCOUNT_SECURITY_INVESTIGATED_AND_RETURNED_ALL_TO", { BANK: bank, USD: usd(claim.amt) }),
            openBank,
            true,
          );
        } else {
          say(L("ACCOUNT_SECURITY_INVESTIGATED_THE_STOLEN_BUT_REFUSED", { BANK: bank, USD: usd(claim.amt) }));
          notice(
            L("ACCOUNT_SECURITY_CLAIM_DENIED"),
            L("ACCOUNT_SECURITY_INVESTIGATED_BUT_BECAUSE_YOUR_CORRECT", { BANK: bank }),
            openBank,
            true,
          );
          return;
        }
      } else {
        if (claim.tries >= 3) {
          claim.done = true;
        }
        say(L("ACCOUNT_SECURITY_WOULDN_T_LOOK_INTO_THE", { BANK: bank }));
        return notice(
          L("ACCOUNT_SECURITY_NOT_REVIEWED"),
          L("ACCOUNT_SECURITY_DECLINED_TO_INVESTIGATE", { BANK: bank, VALUE: claim.done ? FL_I18N.L("ACCOUNT_SECURITY_YOUR_CASE_IS_CLOSED") : FL_I18N.L("ACCOUNT_SECURITY_YOU_CAN_TRY_AGAIN_NEXT") }),
          openBank,
          true,
        );
      }
    },
  });
}
function emailLoginCard(mail, prov) {
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("BANKING_AND_EMAIL_2")}</div>
      <h4><img src="${socIcon(prov)}" alt=""><span>${FL_I18N.L("WEB_AND_SIGN_IN_3")}</span></h4>
      <div class="lead">${mail.addr}</div>
      <label class="hr-lab">${FL_I18N.L("BANKING_AND_PASSWORD")}</label><div class="hr-sel txt"><input id="pwIn" type="password" maxlength="24" autocomplete="off" spellcheck="false"
        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px"></div>
      <div class="lead" id="pwHint" style="font-size:14px;margin:10px 0 18px;color:#e2401f"></div>
      <button class="jm-apply ev-btn" id="emForgot">${FL_I18N.L("WEB_AND_FORGOT_PASSWORD_2")}</button><button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</button>`;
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
      ? L("ACCOUNT_SECURITY_WRONG_PASSWORD_TRY_AGAIN_OR")
      : L("WEB_AND_ENTER_YOUR_PASSWORD");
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
    ...(had.phone ? [[L("ACCOUNT_SECURITY_SEND_A_CODE_TO_MY"), changed.has("phone") ? 0.05 : 0.78]] : []),
    ...(had.q ? [[L("ACCOUNT_SECURITY_ANSWER_MY_SECURITY_QUESTION"), changed.has("q") ? 0.1 : 0.82]] : []),
    ...(had.backup
      ? [
          [
            L("ACCOUNT_SECURITY_SEND_A_LINK_TO_MY"),
            changed.has("backup") || !backupMail || backupMail.hacked ? 0.05 : 0.72,
          ],
        ]
      : []),
    [L("ACCOUNT_SECURITY_FILL_OUT_THE_RECOVERY_FORM"), had.phone || had.q || had.backup ? 0.2 : 0.3],
  ].map(([label, base]) => [label, base * factor]);
  socSelCard({
    icon: socIcon(prov),
    tag: FL_I18N.L("BANKING_AND_EMAIL_2"),
    title: L("ACCOUNT_SECURITY_ACCOUNT_RECOVERY"),
    lead: L("ACCOUNT_SECURITY_SOMEONE_CHANGED_THE_PASSWORD_ON", { ADDR: mail.addr, VALUE: options.length === 1 ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_NEVER_SET_UP_A")}` : "" }),
    label: L("ACCOUNT_SECURITY_RECOVER_WITH"),
    opts: options.map((label) => label[0]),
    btn: L("ACCOUNT_SECURITY_RECOVER_ACCOUNT"),
    onGo: (index) => {
      if (state.age < hacked.recAt) {
        return notice(
          L("SOCIAL_ACCOUNTS_TOO_SOON"),
          L("ACCOUNT_SECURITY_WON_T_TAKE_ANOTHER_RECOVERY", { PROVIDER_NAME: providerName, REC_AT: hacked.recAt }),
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
              L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_RECOVERED"),
              L("ACCOUNT_SECURITY_YOU_RE_SIGNED_BACK_IN", { ADDR: mail.addr }),
              null,
              true,
            );
            say(L("ACCOUNT_SECURITY_I_GOT_MY_HACKED_EMAIL", { ADDR: mail.addr }));
            notice(
              FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"),
              L("ACCOUNT_SECURITY_IS_YOURS_AGAIN_WITH_A", { ADDR: mail.addr, VALUE: changed.size ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THE_HACKER_CHANGED_YOUR_RECOVERY")}` : `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_CHECK_YOUR_INBOX_TO_SEE")}` }),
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
      say(L("ACCOUNT_SECURITY_I_COULDN_T_GET_MY", { ADDR: mail.addr }));
      return notice(
        L("ACCOUNT_SECURITY_RECOVERY_FAILED"),
        L("ACCOUNT_SECURITY_COULDN_T_CONFIRM_IS_YOURS", { VALUE: options[index][0].startsWith("Send a code") && changed.has("phone") ? FL_I18N.L("ACCOUNT_SECURITY_THE_CODE_WENT_TO_A") : options[index][0].startsWith("Answer") && changed.has("q") ? FL_I18N.L("ACCOUNT_SECURITY_YOUR_ANSWER_DIDN_T_MATCH") : options[index][0].startsWith("Send a link") && (changed.has("backup") || !backupMail || backupMail.hacked) ? FL_I18N.L("ACCOUNT_SECURITY_THE_LINK_WENT_TO_AN") : "", PROVIDER_NAME: providerName, ADDR: mail.addr }),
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
      L("ACCOUNT_SECURITY_NEW_SIGN_IN_TO_YOUR"),
      L("ACCOUNT_SECURITY_SOMEONE_SIGNED_IN_TO_FROM", { ADDR: mail.addr, WHERE: hacked.where || L("BANKING_AND_AN_UNKNOWN_DEVICE") }),
    ],
    [
      L("ACCOUNT_SECURITY_YOUR_PASSWORD_WAS_CHANGED"),
      L("ACCOUNT_SECURITY_THE_PASSWORD_FOR_WAS_JUST", { ADDR: mail.addr }),
    ],
  ];
  const changed = hacked.changed || [];
  if (changed.includes("phone")) {
    alerts.push([
      L("ACCOUNT_SECURITY_YOUR_RECOVERY_PHONE_NUMBER_WAS"),
      L("ACCOUNT_SECURITY_THE_RECOVERY_PHONE_ON_WAS", { ADDR: mail.addr, MASK_PHONE: maskPhone(phone) }),
    ]);
  }
  if (changed.includes("backup")) {
    alerts.push([
      L("ACCOUNT_SECURITY_YOUR_BACKUP_EMAIL_WAS_CHANGED"),
      L("ACCOUNT_SECURITY_THE_BACKUP_EMAIL_FOR_WAS", { ADDR: mail.addr, SUBJECT: subject }),
    ]);
  }
  if (changed.includes("q")) {
    alerts.push([
      L("ACCOUNT_SECURITY_YOUR_SECURITY_QUESTION_WAS_CHANGED"),
      L("ACCOUNT_SECURITY_THE_SECURITY_QUESTION_AND_ANSWER", { ADDR: mail.addr }),
    ]);
  }
  const forwards = [
    [L("ACCOUNT_SECURITY_MAIL_FORWARDING_TURNED_ON"), L("ACCOUNT_SECURITY_ALL_NEW_MAIL_TO_IS", { ADDR: mail.addr, SUBJECT: subject })],
    [L("ACCOUNT_SECURITY_YOUR_CONTACTS_WERE_EXPORTED"), L("ACCOUNT_SECURITY_YOUR_CONTACT_LIST_WAS_DOWNLOADED", { ADDR: mail.addr })],
    [L("ACCOUNT_SECURITY_MESSAGES_DELETED"), L("ACCOUNT_SECURITY_MESSAGES_WERE_MOVED_TO_THE", { RINT: rint(20, 300), ADDR: mail.addr })],
    [L("ACCOUNT_SECURITY_NEW_RECOVERY_PHONE_ADDED"), L("ACCOUNT_SECURITY_A_RECOVERY_PHONE_ENDING_IN", { SLICE: phone.slice(-4), ADDR: mail.addr })],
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MONEY_AND_SOCIAL")}</div>
      <h4><img src="${socIcon(socBase(siteKey))}" alt=""><span>${FL_I18N.L("SOCIAL_ACCOUNTS_ABOUT_ME")}</span></h4>
      <div class="lead">${FL_I18N.L("ACCOUNT_SECURITY_WHAT_SHOULD_YOUR_ABOUT_ME", { SITE_NAME: siteName })}</div>
      <label class="hr-lab">${FL_I18N.L("ACCOUNT_SECURITY_ABOUT_ME")}</label><div class="hr-sel txt"><input id="abIn" maxlength="120" autocomplete="off" spellcheck="false"
        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:16px;padding:0 10px" value="${escAttr(acct.about || "")}" placeholder="Say something about yourself"></div>
      <button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("BANKING_AND_SAVE")}</button>`;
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
        ? L("ACCOUNT_SECURITY_I_UPDATED_MY_ABOUT_ME", { SITE_NAME: siteName, VALUE: filtered ? L("ACCOUNT_SECURITY_BUT_THE_FILTER_TURNED_PART") : "" })
        : L("ACCOUNT_SECURITY_I_CLEARED_MY_ABOUT_ME", { SITE_NAME: siteName }),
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
          L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED"),
          L("ACCOUNT_SECURITY_YOUR_ACCOUNT_WAS_SUSPENDED_FOR", { LOST_HANDLE: acct.lostHandle }),
        );
      }
      say(L("ACCOUNT_SECURITY_SUSPENDED_MY_ACCOUNT_FOR_WHAT", { SITE_NAME: siteName }));
      return notice(
        L("ACCOUNT_SECURITY_ACCOUNT_SUSPENDED"),
        `${FL_I18N.L("ACCOUNT_SECURITY_A_MODERATOR_SAW_YOUR_ABOUT", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_CAN_APPEAL_AT_AGE", { APPEAL_AT: acct.appealAt })}`,
        done,
        true,
      );
    }
    notice(
      L("SOCIAL_ACCOUNTS_ABOUT_ME"),
      filtered
        ? `${FL_I18N.L("ACCOUNT_SECURITY_SAVED_BUT_S_FILTER_TAGGED", { SITE_NAME: siteName })}<br><br>"${escAttr(acct.about)}"`
        : about
          ? `${FL_I18N.L("ACCOUNT_SECURITY_YOUR_ABOUT_ME_NOW_SAYS")}<br><br>"${escAttr(acct.about)}"`
          : L("ACCOUNT_SECURITY_YOUR_ABOUT_ME_IS_EMPTY"),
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MONEY_AND_SOCIAL")}</div>
      <h4><img src="${socIcon(socBase(siteKey))}" alt=""><span>${FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME")}</span></h4>
      <div class="lead">${FL_I18N.L("ACCOUNT_SECURITY_YOUR_USERNAME_IS", { SITE_NAME: siteName, SHOW_HANDLE: showHandle(siteKey) })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_PICK_A_NEW_ONE_15", { MIN_LEN: minLen, VALUE: showFee ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_A_USERNAME_CHANGE_COSTS_R", { FMT_N: fmtN(RBX_RENAME), FMT_N_2: fmtN(rbxOf(siteKey).robux) })}` : "" })}</div>
      <label class="hr-lab">${FL_I18N.L("ACCOUNT_SECURITY_NEW_USERNAME")}</label><div class="hr-sel txt" style="display:flex;align-items:center"><input id="socName" maxlength="15" autocomplete="off" spellcheck="false"
        style="flex:1;min-width:0;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 4px 0 10px" value="${handleOf(siteKey)}">
        <button id="socRand" aria-label="Random username" style="flex:none;width:32px;height:32px;margin-right:6px;border:none;padding:0;cursor:pointer;background:url(newlife/randomize.png) center/contain no-repeat"></button></div>
      <button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("ACCOUNT_SECURITY_CHANGE_USERNAME")}</button>`;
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
      return notice(L("BANKING_AND_NOT_ALLOWED"), L("ACCOUNT_SECURITY_DOESN_T_ALLOW_THAT_USERNAME", { SITE_NAME: siteName }), null, true);
    }
    if (cleaned.length < minLen) {
      return notice(
        L("BANKING_AND_TOO_SHORT"),
        L("ACCOUNT_SECURITY_USERNAMES_NEED_AT_LEAST_CHARACTER", { SITE_NAME: siteName, MIN_LEN: minLen, VALUE: minLen > 1 ? "s" : "" }),
        null,
        true,
      );
    }
    if (cleaned === acct.handle) {
      return;
    }
    if (showFee && rbxOf(siteKey).robux < RBX_RENAME) {
      return notice(
        L("ACCOUNT_SECURITY_NOT_ENOUGH_ROBUX"),
        L("ACCOUNT_SECURITY_CHANGING_YOUR_USERNAME_COSTS_R", { SITE_NAME: siteName, FMT_N: fmtN(RBX_RENAME), FMT_N_2: fmtN(rbxOf(siteKey).robux) }),
        null,
        true,
      );
    }
    const owner = dcTagged(siteKey) ? null : npcOwner(socBase(siteKey), cleaned);
    if (owner && !owner.sold) {
      say(L("ACCOUNT_SECURITY_I_TRIED_TO_CHANGE_MY", { SITE_NAME: siteName, CLEANED: cleaned }));
      return notice(FL_I18N.L("BANKING_AND_TAKEN"), L("ACCOUNT_SECURITY_SOMEONE_ALREADY_HAS_ON", { CLEANED: cleaned, SITE_NAME: siteName }), null, true);
    }
    const oldHandle = acct.handle;
    acct.handle = cleaned;
    if (showFee) {
      rbxOf(siteKey).robux -= RBX_RENAME;
    }
    say(
      L("ACCOUNT_SECURITY_I_CHANGED_MY_USERNAME_FROM", { SITE_NAME: siteName, OLD_HANDLE: oldHandle, CLEANED: cleaned, VALUE: showFee ? ` for R$ ${fmtN(RBX_RENAME)}` : "" }),
    );
    notice(
      L("ACCOUNT_SECURITY_NEW_NAME"),
      L("ACCOUNT_SECURITY_YOU_RE_NOW_ON", { CLEANED: cleaned, SITE_NAME: siteName, VALUE: showFee ? FL_I18N.L("ACCOUNT_SECURITY_THAT_COST_R", { FMT_N: fmtN(RBX_RENAME) }) : "" }),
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
          L("ACCOUNT_SECURITY_SAY_IT_S_NOT_FOR"),
          () =>
            tell(
              "I told {rel} {name} that @{h} is not for sale.",
              L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
              "You told {name} that @{h} isn't for sale.",
              {
                r: 2,
              },
            ),
        ],
        [
          L("ACCOUNT_SECURITY_HEAR_THEIR_OFFER"),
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
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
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
              FL_I18N.L("ACCOUNT_SECURITY_BLOCKED"),
              "You helped {name} block them. It got quieter.",
              {
                r: 3,
              },
            ),
        ],
        [
          L("ACCOUNT_SECURITY_REPORT_THEM"),
          () =>
            tell(
              "I reported the people bothering {rel} {name} about @{h}.",
              FL_I18N.L("WAR_AND_REPORTED"),
              L("ACCOUNT_SECURITY_YOU_REPORTED_THE_ACCOUNTS_SOME"),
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
              FL_I18N.L("ACCOUNT_SECURITY_SORRY"),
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
            tell("I thanked {rel} {name} for being so proud of @{h}.", L("ACCOUNT_SECURITY_FAMILY_PRIDE"), "{name} beamed.", {
              r: 4,
              h: 3,
            }),
        ],
        [
          L("ACCOUNT_SECURITY_BRAG_A_LITTLE_TOO"),
          () =>
            tell("I bragged about @{h} with {rel} {name}.", "Show-off", L("ACCOUNT_SECURITY_YOU_BOTH_HAD_A_GOOD"), {
              r: 2,
              h: 4,
            }),
        ],
        [
          "Tell {name} to tone it down",
          () =>
            tell(
              "I asked {rel} {name} to stop bragging about @{h}.",
              L("ACCOUNT_SECURITY_TONED_DOWN"),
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
            tell("I reassured {rel} {name} that @{h} is safe.", L("ACCOUNT_SECURITY_ALL_GOOD"), "{name} feels better now.", {
              r: 3,
            }),
        ],
        [
          L("ACCOUNT_SECURITY_LOCK_THE_ACCOUNT_DOWN"),
          () => {
            acct.twofa = true;
            tell(
              "I turned on two-factor login for @{h} after {rel} {name} worried about it.",
              L("ACCOUNT_SECURITY_LOCKED_DOWN"),
              L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_MUCH_HARDER"),
              {
                r: 2,
              },
            );
          },
        ],
        [
          L("MILEV_PARARESCUE_BRUSH_IT_OFF"),
          () =>
            tell(
              "I brushed off {rel} {name}'s worries about @{h}.",
              L("ACCOUNT_SECURITY_BRUSHED_OFF"),
              "{name} still looks worried.",
              {
                r: -2,
              },
            ),
        ],
      ],
      sell: [
        [
          L("ACCOUNT_SECURITY_THINK_ABOUT_SELLING"),
          () => {
            say(fill("{Rel} {name} talked me into hearing offers for @{h}."));
            offerCard(siteKey);
          },
        ],
        [
          L("ACCOUNT_SECURITY_SAY_YOU_RE_KEEPING_IT"),
          () =>
            tell("I told {rel} {name} I'm keeping @{h}.", L("ACCOUNT_SECURITY_KEEPING_IT"), "{name} sighed but understood.", {
              r: -2,
            }),
        ],
        [
          L("ACCOUNT_SECURITY_EXPLAIN_WHAT_IT_S_WORTH"),
          () =>
            tell(
              "I explained to {rel} {name} why @{h} is worth keeping.",
              L("ACCOUNT_SECURITY_LONG_GAME"),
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
            tell("I helped {rel} {name} out with @{h}.", L("ACCOUNT_SECURITY_FAMILY_FIRST"), "{name} was thrilled.", {
              r: 5,
              h: 2,
            });
          },
        ],
        [
          L("KID_EVENTS_SAY_NO_2"),
          () =>
            tell("I told {rel} {name} no about @{h}.", L("WAR_AND_NO"), "{name} was disappointed.", {
              r: -4,
            }),
        ],
      ],
      press: [
        [
          L("ACCOUNT_SECURITY_DO_THE_INTERVIEW"),
          () => {
            const amount = rint(200, 4000);
            acct.subs += amount;
            tell(
              `I did an interview about @{h} and gained ${fmtN(amount)} followers.`,
              L("ACCOUNT_SECURITY_IN_THE_NEWS"),
              L("ACCOUNT_SECURITY_THE_STORY_RAN_AND_YOU", { FMT_N: fmtN(amount) }),
              {
                h: 4,
              },
            );
          },
        ],
        [
          FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
          () => tell("I declined an interview about @{h}.", L("MILEV_PARARESCUE_NO_COMMENT"), L("ACCOUNT_SECURITY_YOU_KEPT_A_LOW_PROFILE")),
        ],
      ],
    }[texts] || [];
  jCard({
    tag: FL_I18N.L("KID_EVENTS_FAMILY"),
    iconSrc: `${socIcon(socBase(siteKey))}`,
    title: title,
    lead: `${fill(line)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
        ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED_2", { HANDLE: handle })
        : why === "edgy"
          ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED_3", { HANDLE: handle })
          : why === "evasion"
            ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_DEACTIVATED", { HANDLE: handle, EMAIL: acct.email })
            : why === "trademark"
              ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED_4", { HANDLE: handle, HANDLE_2: handle, LABEL: label })
              : why === "about"
                ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED_5", { HANDLE: handle })
                : why === "oldname"
                  ? L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED_6", { HANDLE: handle })
                  : L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED_7", { HANDLE: handle });
    if (acct.email) {
      mailTo(
        acct.email,
        siteName,
        L("ACCOUNT_SECURITY_YOUR_ACCOUNT_HAS_BEEN_SUSPENDED"),
        L("ACCOUNT_SECURITY_YOU_MAY_SUBMIT_AN_APPEAL", { INTRO: intro }),
      );
    }
    say(
      why === "inactive"
        ? L("ACCOUNT_SECURITY_SUSPENDED_MY_RARE_USERNAME_BECAUSE", { SITE_NAME: siteName, HANDLE: handle, IDLE: acct.idle })
        : why === "edgy"
          ? L("ACCOUNT_SECURITY_SUSPENDED_MY_ACCOUNT_FOR_HAVING", { SITE_NAME: siteName, HANDLE: handle })
          : why === "evasion"
            ? L("ACCOUNT_SECURITY_DEACTIVATED_MY_ACCOUNT_FOR_BAN", { SITE_NAME: siteName, HANDLE: handle })
            : why === "about"
              ? L("ACCOUNT_SECURITY_SUSPENDED_MY_ACCOUNT_FOR_WHAT_2", { SITE_NAME: siteName, HANDLE: handle })
              : why === "oldname"
                ? L("ACCOUNT_SECURITY_ROBLOX_SUSPENDED_MY_ACCOUNT_BECAUSE", { HANDLE: handle })
                : why === "trademark"
                  ? L("ACCOUNT_SECURITY_SUSPENDED_MY_ACCOUNT_AND_GAVE", { SITE_NAME: siteName, HANDLE: handle, LABEL: label })
                  : L("ACCOUNT_SECURITY_SUSPENDED_MY_ACCOUNT_FOR_AN", { SITE_NAME: siteName, HANDLE: handle }),
    );
    queueRoll(() =>
      notice(
        L("ACCOUNT_SECURITY_ACCOUNT_SUSPENDED"),
        `${intro}${acct.email ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEY_EMAILED_WITH_THE_DETAILS", { EMAIL: acct.email })}` : ""}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOU_CAN_APPEAL_AT_AGE", { APPEAL_AT: acct.appealAt })}`,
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
    title: FL_I18N.L("SOCIAL_ACCOUNTS_APPEAL"),
    lead:
      acct.banWhy === "trademark"
        ? L("ACCOUNT_SECURITY_SUSPENDED_YOU_AND_GAVE_TO", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })
        : acct.banWhy === "about"
          ? L("ACCOUNT_SECURITY_SUSPENDED_OVER_WHAT_YOUR_ABOUT", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })
          : acct.banWhy === "oldname"
            ? L("ACCOUNT_SECURITY_SUSPENDED_BECAUSE_OLD_NAMES_WITH", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })
            : acct.banWhy === "inactive"
              ? L("ACCOUNT_SECURITY_SUSPENDED_FOR_BEING_INACTIVE_APPEAL", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })
              : acct.banWhy === "edgy"
                ? L("ACCOUNT_SECURITY_SUSPENDED_BECAUSE_EDGY_USERNAMES_AREN", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })
                : acct.banWhy === "evasion"
                  ? L("ACCOUNT_SECURITY_DEACTIVATED_FOR_BAN_EVASION_BECAUSE", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle })
                  : L("ACCOUNT_SECURITY_SUSPENDED_YOU_OVER_YOUR_USERNAME", { SITE_NAME: siteName, LOST_HANDLE: acct.lostHandle }),
    label: L("SOCIAL_ACCOUNTS_PICK_YOUR_APPEAL"),
    opts: [L("ACCOUNT_SECURITY_EXPLAIN_I_HAD_IT_FIRST"), L("ACCOUNT_SECURITY_PROMISE_TO_CHANGE_THE_NAME"), L("ACCOUNT_SECURITY_WRITE_A_LONG_ANGRY_EMAIL")],
    btn: L("SOCIAL_ACCOUNTS_SUBMIT_APPEAL"),
    onGo: (choice) => {
      if (state.age < acct.appealAt) {
        return notice(
          L("ACCOUNT_SECURITY_UNDER_REVIEW"),
          L("ACCOUNT_SECURITY_IS_STILL_REVIEWING_YOUR_CASE", { SITE_NAME: siteName, APPEAL_AT: acct.appealAt }),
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
            L("ACCOUNT_SECURITY_YOUR_APPEAL_WAS_APPROVED"),
            L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_ACTIVE_AGAIN", { VALUE: restored ? FL_I18N.L("ACCOUNT_SECURITY_AND_IS_YOURS_AGAIN", { HANDLE: acct.handle }) : "" }),
          );
        }
        say(L("ACCOUNT_SECURITY_RESTORED_MY_ACCOUNT_AFTER_MY", { SITE_NAME: siteName, NOTE: note }));
        notice(
          L("ACCOUNT_SECURITY_APPEAL_APPROVED"),
          L("ACCOUNT_SECURITY_RESTORED_YOUR_ACCOUNT", { SITE_NAME: siteName, VALUE: restored ? FL_I18N.L("ACCOUNT_SECURITY_AND_GAVE_YOU_BACK_2", { HANDLE: acct.handle }) : L("ACCOUNT_SECURITY_IT_S_NOW", { SHOW_HANDLE: showHandle(siteKey) }) }),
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
          L("ACCOUNT_SECURITY_YOUR_APPEAL_WAS_DENIED"),
          L("ACCOUNT_SECURITY_AFTER_REVIEW_THE_SUSPENSION_WILL"),
        );
      }
      say(L("ACCOUNT_SECURITY_DENIED_MY_APPEAL", { SITE_NAME: siteName }));
      notice(
        L("SOCIAL_ACCOUNTS_APPEAL_DENIED"),
        L("ACCOUNT_SECURITY_DENIED_YOUR_APPEAL_YOU_CAN", { SITE_NAME: siteName, APPEAL_AT: acct.appealAt }),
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
    ? L("ACCOUNT_SECURITY_S_MANAGEMENT_TEAM", { NAME: famous.name })
    : brand
      ? L("ACCOUNT_SECURITY_A_LAWYER_FOR", { VALUE: handle[0].toUpperCase() + handle.slice(1) })
      : pickR([FL_I18N.L("ACCOUNT_SECURITY_SOMEONE"), L("ACCOUNT_SECURITY_A_STRANGER"), L("ACCOUNT_SECURITY_AN_ANONYMOUS_BUYER"), L("ACCOUNT_SECURITY_A_USERNAME_COLLECTOR")]);
  (acct.offers ||= []).push({
    y: socYear(),
    amt: amount,
    h: handle,
  });
  acct.offers = acct.offers.slice(-5);
  jCard({
    tag: FL_I18N.L("MONEY_AND_SOCIAL"),
    iconSrc: `${socIcon(socBase(siteKey))}`,
    title: L("ACCOUNT_SECURITY_USERNAME_OFFER"),
    surprise: true,
    lead: `${FL_I18N.L("ACCOUNT_SECURITY_CONTACTED_YOU_FROM_YOUR_PHONE", { FROM: from, SITE_NAME: siteName, HANDLE: handle, VALUE: famous ? FL_I18N.L("ACCOUNT_SECURITY_YOU_CLAIMED_IT_BEFORE_GOT", { NAME: famous.name }) : "" })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEY_MADE_AN_OFFER_OF", { USD: usd(amount) })}`,
    choices: [
      [
        L("ACCOUNT_SECURITY_SELL_IT", { USD: usd(amount) }),
        () => {
          saleTransfer(
            siteKey,
            famous ? famous.name : brand ? handle[0].toUpperCase() + handle.slice(1) : null,
          );
          state.money += amount;
          const soldHandle = loseHandle(siteKey);
          renderStats();
          say(L("ACCOUNT_SECURITY_I_SOLD_MY_USERNAME_FOR", { SITE_NAME: siteName, SOLD_HANDLE: soldHandle, USD: usd(amount) }));
          notice(
            FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
            L("ACCOUNT_SECURITY_YOU_SOLD_FOR_YOUR_ACCOUNT", { SOLD_HANDLE: soldHandle, USD: usd(amount), HANDLE: acct.handle }),
            null,
            true,
          );
        },
      ],
      [
        L("FAMILY_EVENTS_ASK_FOR_MORE"),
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
            say(L("ACCOUNT_SECURITY_I_HAGGLED_AND_SOLD_MY", { SITE_NAME: siteName, SOLD_HANDLE: soldHandle, USD: usd(take) }));
            return notice(
              FL_I18N.L("WAR_AND_DEAL"),
              L("ACCOUNT_SECURITY_THEY_AGREED_TO_FOR_YOUR", { USD: usd(take), SOLD_HANDLE: soldHandle, HANDLE: acct.handle }),
              null,
              true,
            );
          }
          say(L("ACCOUNT_SECURITY_I_ASKED_FOR_MORE_MONEY", { SITE_NAME: siteName, HANDLE: handle }));
          notice(L("ACCOUNT_SECURITY_WALKED_AWAY"), L("ACCOUNT_SECURITY_THE_BUYER_WOULDN_T_GO"), null, true);
        },
      ],
      [
        L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
        () => {
          say(L("ACCOUNT_SECURITY_SOMEONE_OFFERED_ME_FOR_MY", { USD: usd(amount), SITE_NAME: siteName, HANDLE: handle }));
          notice(L("ACCOUNT_SECURITY_NOT_FOR_SALE"), L("ACCOUNT_SECURITY_YOU_TOLD_THEM_ISN_T", { HANDLE: handle }), null, true);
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
  L("ACCOUNT_SECURITY_INTERSCOPE_RECORDS"),
  L("ACCOUNT_SECURITY_DEF_JAM_RECORDINGS"),
  L("ACCOUNT_SECURITY_ATLANTIC_RECORDS"),
  L("ACCOUNT_SECURITY_COLUMBIA_RECORDS"),
  L("ACCOUNT_SECURITY_REPUBLIC_RECORDS"),
  L("ACCOUNT_SECURITY_CAPITOL_RECORDS"),
  L("ACCOUNT_SECURITY_RCA_RECORDS"),
  L("ACCOUNT_SECURITY_ISLAND_RECORDS"),
  L("ACCOUNT_SECURITY_EPIC_RECORDS"),
  L("ACCOUNT_SECURITY_WARNER_RECORDS"),
  L("ACCOUNT_SECURITY_UNIVERSAL_MUSIC_GROUP"),
  L("ACCOUNT_SECURITY_SONY_MUSIC"),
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
      FL_I18N.L("ACCOUNT_SECURITY_OFFICIAL", { WORD: word }),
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
      L("ACCOUNT_SECURITY_FANS_FOUND_MY_ACCOUNT_BECAUSE", { SOC_OF: socOf(who)[1], SHOW_HANDLE: showHandle(who), FMT_N: fmtN(gain), SOC_OF_2: socOf(who)[2] }),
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
    L("ACCOUNT_SECURITY_MY_FANS_FOUND_MY_ACCOUNT", { SITE_NAME: siteName, SHOW_HANDLE: showHandle(siteKey), FMT_N: fmtN(gain), INFO: info }),
  );
  jCard({
    tag: FL_I18N.L("SETUP_AND_FAME"),
    iconSrc: socIcon(socBase(siteKey)),
    title: L("ACCOUNT_SECURITY_ACCOUNT_FOUND"),
    surprise: false,
    lead: `${FL_I18N.L("ACCOUNT_SECURITY_YOUR_FANS_FOUND_YOUR_ACCOUNT", { SITE_NAME: siteName, SHOW_HANDLE: showHandle(siteKey) })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_SCREENSHOTS_OF_IT_ARE_EVERYWHERE", { FMT_N: fmtN(gain), INFO: info })}`,
    choices: [
      [
        L("MILEV_PARARESCUE_EMBRACE_IT"),
        () => {
          state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6));
          renderStats();
          notice(
            FL_I18N.L("ACCOUNT_SECURITY_EMBRACED"),
            L("ACCOUNT_SECURITY_YOU_POSTED_A_HELLO_TO", { SHOW_HANDLE: showHandle(siteKey) }),
            null,
            true,
          );
        },
      ],
      [
        L("ACCOUNT_SECURITY_MAKE_IT_PRIVATE"),
        () => {
          const cut = Math.round(gain * (0.3 + Math.random() * 0.3));
          acct.subs = Math.max(0, acct.subs - cut);
          acct.fansFound = "private";
          say(L("ACCOUNT_SECURITY_I_MADE_MY_ACCOUNT_PRIVATE", { SITE_NAME: siteName }));
          notice(
            FL_I18N.L("JOBS_PRIVATE"),
            L("ACCOUNT_SECURITY_YOU_LOCKED_DOWN_LOST_INTEREST", { SHOW_HANDLE: showHandle(siteKey), FMT_N: fmtN(cut), INFO: info }),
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
  const intro = hasLabel ? L("ACCOUNT_SECURITY_S_RECORD_LABEL", { LABEL_NAME: labelName, NAME: artist.name }) : FL_I18N.L("ACCOUNT_SECURITY_PERSONALLY", { NAME: artist.name });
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
        L("ACCOUNT_SECURITY_PAYMENT_FOR", { SOLD_HANDLE: soldHandle }),
        L("ACCOUNT_SECURITY_THANKS_FOR_THE_TRANSFER_OF", { SOLD_HANDLE: soldHandle, USD: usd(amount) }),
        null,
        true,
      );
    }
    say(
      L("ACCOUNT_SECURITY_I_SOLD_MY_USERNAME_TO", { SITE_NAME: siteName, SOLD_HANDLE: soldHandle, NAME: artist.name, VALUE: labelName ? `'s label, ${labelName},` : "", USD: usd(amount) }),
    );
    notice(
      FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
      L("ACCOUNT_SECURITY_YOU_SOLD_TO_FOR_YOUR", { SOLD_HANDLE: soldHandle, NAME: artist.name, USD: usd(amount), HANDLE: acct.handle }),
      null,
      true,
    );
  };
  jCard({
    tag: FL_I18N.L("MONEY_AND_SOCIAL"),
    iconSrc: socIcon(socBase(siteKey)),
    title: better ? L("ACCOUNT_SECURITY_A_BETTER_OFFER") : L("ACCOUNT_SECURITY_ARTIST_OFFER"),
    surprise: true,
    lead: `${FL_I18N.L("ACCOUNT_SECURITY_REACHED_OUT_ABOUT_YOUR_USERNAME", { INTRO: intro, SITE_NAME: siteName, HANDLE: handle, VALUE: better ? FL_I18N.L("ACCOUNT_SECURITY_THEY_CAME_BACK_AFTER_YOU") : FL_I18N.L("ACCOUNT_SECURITY_JUST_BLEW_UP_AND_THEY", { NAME: artist.name }) })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEY_RE_OFFERING", { USD: usd(cash) })}`,
    choices: [
      [L("ACCOUNT_SECURITY_SELL_IT", { USD: usd(cash) }), () => pay(cash)],
      [
        L("FAMILY_EVENTS_ASK_FOR_MORE"),
        () => {
          const amt = Math.round((cash * (1.25 + Math.random() * 0.5)) / price) * price;
          if (chance(artist.tier <= 2 ? 0.5 : 0.4)) {
            return pay(amt);
          }
          say(L("ACCOUNT_SECURITY_I_ASKED_S_TEAM_FOR", { NAME: artist.name, HANDLE: handle }));
          notice(L("ACCOUNT_SECURITY_WALKED_AWAY"), L("ACCOUNT_SECURITY_S_TEAM_WOULDN_T_GO", { NAME: artist.name }), null, true);
        },
      ],
      [
        L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
        () => {
          say(
            L("ACCOUNT_SECURITY_OFFERED_ME_FOR_MY_USERNAME", { NAME: artist.name, VALUE: labelName ? "'s label" : "", USD: usd(cash), SITE_NAME: siteName, HANDLE: handle }),
          );
          notice(L("ACCOUNT_SECURITY_NOT_FOR_SALE"), L("ACCOUNT_SECURITY_YOU_TOLD_S_TEAM_ISN", { NAME: artist.name, HANDLE: handle }), null, true);
        },
      ],
    ],
  });
}
// =================================================================================================
// 16. BUYERS AND SALES
// =================================================================================================
const BUYER_WORD = {
  person: L("ACCOUNT_SECURITY_A_RANDOM_PERSON"),
  collector: L("ACCOUNT_SECURITY_A_USERNAME_COLLECTOR"),
  reseller: L("ACCOUNT_SECURITY_A_USERNAME_RESELLER"),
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
    return notice(thread.subj, L("ACCOUNT_SECURITY_YOU_DON_T_HAVE_ANYMORE", { H: buy.h }), done, true);
  }
  const [, siteName] = socOf(buy.k);
  const shut = () => done && done();
  const sold = (price) => {
    buy.done = true;
    notice(
      FL_I18N.L("WAR_AND_DEAL"),
      L("ACCOUNT_SECURITY_AGREED_TO_BUY_FOR_YOU", { WHO: buy.who, H: buy.h, USD: usd(price) }),
      () => buyerPays(mail, buy, price, done),
      true,
    );
  };
  if (window.mailThread) {
    return jCard({
      tag: FL_I18N.L("BANKING_AND_EMAIL_2"),
      iconSrc: socIcon(socBase(buy.k)),
      title: L("ACCOUNT_SECURITY_USERNAME_OFFER"),
      close: shut,
      lead: `<b>${FL_I18N.L("BANKING_AND_FROM")}</b> ${thread.from}<br>${FL_I18N.L("ACCOUNT_SECURITY_WANTS_TO_BUY_YOUR_USERNAME", { BUYER_WORD: BUYER_WORD[buy.kind] || "Someone", SITE_NAME: siteName, H: buy.h })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEY_RE_OFFERING_YOU_LL", { USD: usd(buy.amt), VALUE: acct.banned ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_BANNED_THEY", { H: buy.h })}` : "" })}`,
      choices: [
        [L("ACCOUNT_SECURITY_REPLY_TO_NEGOTIATE"), () => setTimeout(() => mailThread(mail, thread, done), 60)],
        [
          L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
          () => {
            buy.done = true;
            say(
              L("ACCOUNT_SECURITY_EMAILED_ME_OFFERING_FOR_MY", { WHO: buy.who, USD: usd(buy.amt), SITE_NAME: siteName, H: buy.h }),
            );
            notice(L("ACCOUNT_SECURITY_NOT_FOR_SALE"), L("ACCOUNT_SECURITY_YOU_TOLD_THAT_ISN_T", { WHO: buy.who, H: buy.h }), done, true);
          },
        ],
      ],
    });
  }
  jCard({
    tag: FL_I18N.L("BANKING_AND_EMAIL_2"),
    iconSrc: socIcon(socBase(buy.k)),
    title: L("ACCOUNT_SECURITY_USERNAME_OFFER"),
    close: shut,
    lead: `<b>${FL_I18N.L("BANKING_AND_FROM")}</b> ${thread.from}<br>${FL_I18N.L("ACCOUNT_SECURITY_WANTS_TO_BUY_YOUR_USERNAME", { BUYER_WORD: BUYER_WORD[buy.kind] || "Someone", SITE_NAME: siteName, H: buy.h })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEY_RE_OFFERING", { USD: usd(buy.amt) })}`,
    choices: [
      [L("ACCOUNT_SECURITY_SELL_IT", { USD: usd(buy.amt) }), () => sold(buy.amt)],
      [
        L("FAMILY_EVENTS_ASK_FOR_MORE"),
        () => {
          const offer = Math.round((buy.amt * (1.3 + Math.random() * 0.4)) / 50) * 50;
          if (chance(buy.kind === "collector" ? 0.5 : buy.kind === "reseller" ? 0.25 : 0.4)) {
            return sold(offer);
          }
          buy.done = true;
          say(
            L("ACCOUNT_SECURITY_I_ASKED_FOR_MORE_MONEY_2", { WHO: buy.who, SITE_NAME: siteName, H: buy.h }),
          );
          notice(L("ACCOUNT_SECURITY_NO_REPLY"), L("ACCOUNT_SECURITY_WOULDN_T_GO_HIGHER_AND", { WHO: buy.who }), done, true);
        },
      ],
      [
        L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
        () => {
          buy.done = true;
          say(
            L("ACCOUNT_SECURITY_EMAILED_ME_OFFERING_FOR_MY", { WHO: buy.who, USD: usd(buy.amt), SITE_NAME: siteName, H: buy.h }),
          );
          notice(L("ACCOUNT_SECURITY_NOT_FOR_SALE"), L("ACCOUNT_SECURITY_YOU_TOLD_THAT_ISN_T", { WHO: buy.who, H: buy.h }), done, true);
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
      L("ACCOUNT_SECURITY_I_SOLD_MY_USERNAME_TO_2", { SITE_NAME: siteName, HANDLE: handle, WHO: buy.who, USD: usd(amount) }),
    );
    return notice(
      FL_I18N.L("SOCIAL_ACCOUNTS_SCAMMED"),
      `${FL_I18N.L("ACCOUNT_SECURITY_YOU_GAVE_TO_BUT_THE", { HANDLE: handle, WHO: buy.who })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_NOW", { HANDLE: acct.handle })}`,
      done,
      true,
    );
  }
  const coin = socYear() >= MARKET_OPENS && window.INVEST ? marketCoins().filter((row) => row.live)[0] : null;
  const sent = coin ? window.INVEST.receiveCoin(coin.id, amount) : 0;
  if (sent) {
    mailTo(
      mail.addr,
      FL_I18N.L("ACCOUNT_SECURITY_WALLET", { NAME: coin.name }),
      L("ACCOUNT_SECURITY_YOU_RECEIVED", { COIN_AMT: coinAmt(coin, amount) }),
      L("ACCOUNT_SECURITY_SENT_YOU_FOR_IT_S", { WHO: buy.who, COIN_AMT: coinAmt(coin, amount), USD: usd(amount), HANDLE: handle }),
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
    L("ACCOUNT_SECURITY_RE_INTERESTED_IN", { HANDLE: handle }),
    FL_I18N.L("ACCOUNT_SECURITY_GOT_THE_NAME_THANKS") +
      (sent ? L("ACCOUNT_SECURITY_SENT_YOU", { COIN_AMT: coinAmt(coin, amount) }) : L("ACCOUNT_SECURITY_I_SENT_TO_YOUR_BANK", { USD: usd(amount) })),
    null,
    true,
  );
  crimeSnd("ChaChing");
  say(
    L("ACCOUNT_SECURITY_I_SOLD_MY_USERNAME_TO_3", { SITE_NAME: siteName, HANDLE: handle, WHO: buy.who, USD: usd(amount), VALUE: sent ? ` in ${coin.tick}` : "" }),
  );
  notice(
    FL_I18N.L("ACCOUNT_SECURITY_PAID"),
    `${FL_I18N.L("ACCOUNT_SECURITY_PAID_YOU_CHECK_YOUR_EMAIL", { WHO: buy.who, L: sent ? L("ACCOUNT_SECURITY_IT_S_IN_YOUR_CRYPTO", { COIN_AMT: coinAmt(coin, amount), USD: usd(amount) }) : L("ACCOUNT_SECURITY_BY_BANK_TRANSFER", { USD: usd(amount) }) })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_NOW", { HANDLE: acct.handle })}`,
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
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: `${socIcon(socBase(siteKey))}`,
      title: FL_I18N.L("ACCOUNT_SECURITY_HACKED"),
      surprise: true,
      lead: `${FL_I18N.L("ACCOUNT_SECURITY_SOMEONE_HACKED_INTO_YOUR_ACCOUNT", { SITE_NAME: siteName, LOST: lost, HANDLE: acct.handle })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("ACCOUNT_SECURITY_REPORT_IT_TO", { SITE_NAME: siteName }),
          () => {
            if (chance(0.3)) {
              acct.handle = lost;
              say(L("ACCOUNT_SECURITY_GAVE_ME_BACK_MY_USERNAME", { SITE_NAME: siteName, LOST: lost }));
              return notice(
                FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"),
                L("ACCOUNT_SECURITY_SUPPORT_RESTORED_TO_YOUR_ACCOUNT_2", { SITE_NAME: siteName, LOST: lost }),
                null,
                true,
              );
            }
            say(L("ACCOUNT_SECURITY_MY_ACCOUNT_WAS_HACKED_AND", { SITE_NAME: siteName, LOST: lost }));
            notice(
              L("RELATIONSHIPS_AND_NO_LUCK"),
              L("ACCOUNT_SECURITY_SUPPORT_SAID_THEY_COULDN_T", { SITE_NAME: siteName, LOST: lost }),
              null,
              true,
            );
          },
        ],
        [
          L("MILEV_GENERAL_LET_IT_GO"),
          () => {
            say(L("ACCOUNT_SECURITY_MY_ACCOUNT_WAS_HACKED_AND_2", { SITE_NAME: siteName, LOST: lost }));
            notice(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("ACCOUNT_SECURITY_IS_GONE_2", { LOST: lost }), null, true);
          },
        ],
      ],
    });
  } else {
    jCard({
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: `${socIcon(socBase(siteKey))}`,
      title: L("ACCOUNT_SECURITY_LOGIN_ALERT"),
      surprise: true,
      lead: `${FL_I18N.L("ACCOUNT_SECURITY_SOMEONE_TRIED_TO_LOG_INTO", { SITE_NAME: siteName, HANDLE: handle })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          acct.twofa ? L("SOCIAL_ACCOUNTS_CHANGE_YOUR_PASSWORD") : L("ACCOUNT_SECURITY_TURN_ON_TWO_FACTOR_LOGIN"),
          () => {
            acct.twofa = true;
            say(L("ACCOUNT_SECURITY_SOMEONE_TRIED_TO_HACK_MY", { SITE_NAME: siteName }));
            notice(L("ACCOUNT_SECURITY_LOCKED_DOWN"), L("ACCOUNT_SECURITY_YOUR_ACCOUNT_IS_MUCH_HARDER_2", { SITE_NAME: siteName }), null, true);
          },
        ],
        [
          L("MILEV_GENERAL_IGNORE_IT"),
          () => {
            say(L("ACCOUNT_SECURITY_SOMEONE_TRIED_TO_HACK_MY_2", { SITE_NAME: siteName }));
            notice(FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), L("ACCOUNT_SECURITY_YOU_IGNORED_THE_ALERT"), null, true);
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
  crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
  jCard({
    tag: FL_I18N.L("ACCOUNT_SECURITY_POLICE"),
    iconSrc: "emoji/1f6a8.png",
    title: FL_I18N.L("ACCOUNT_SECURITY_SWATTED"),
    surprise: true,
    lead: `${FL_I18N.L("ACCOUNT_SECURITY_A_SWAT_TEAM_KICKED_IN", { HANDLE: handle, SITE_NAME: siteName })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("ACCOUNT_SECURITY_GIVE_UP", { HANDLE: handle }),
        () => {
          const lost = loseHandle(siteKey);
          state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 12));
          renderStats();
          say(L("ACCOUNT_SECURITY_I_WAS_SWATTED_BY_HACKERS", { SITE_NAME: siteName, LOST: lost }));
          notice(L("ACCOUNT_SECURITY_GAVE_IT_UP"), L("ACCOUNT_SECURITY_YOU_HANDED_OVER_YOUR_ACCOUNT", { LOST: lost, HANDLE: acct.handle }), null, true);
        },
      ],
      [
        FL_I18N.L("MILEV_GENERAL_REFUSE"),
        () => {
          const hit = chance(0.2) ? rint(10, 30) : rint(0, 6);
          state.stats.Health = clamp(state.stats.Health - hit);
          state.stats.Happiness = clamp(state.stats.Happiness - rint(10, 20));
          acct.swats = (acct.swats || 0) + 1;
          renderStats();
          say(
            L("ACCOUNT_SECURITY_I_WAS_SWATTED_BY_HACKERS_2", { SITE_NAME: siteName, HANDLE: handle }),
          );
          notice(
            FL_I18N.L("ACCOUNT_SECURITY_REFUSED"),
            L("ACCOUNT_SECURITY_YOU_KEPT_THE_HACKERS_MIGHT", { HANDLE: handle, VALUE: hit >= 10 ? FL_I18N.L("ACCOUNT_SECURITY_YOU_GOT_HURT_IN_THE") : "" }),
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
      FL_I18N.L("MONEY_AND_PENDING"),
      L("ACCOUNT_SECURITY_YOUR_FRIEND_REQUEST_TO_IS", { HANDLE: handle }),
      null,
      true,
    );
  } else {
    npc.reqYear = socYear();
    if (chance(Math.max(0.04, 0.2 - (socYear() - npc.lastOn) * 0.01))) {
      npc.revealed = true;
      say(L("ACCOUNT_SECURITY_ACCEPTED_MY_FRIEND_REQUEST_ON", { NAME: npc.name, SITE_NAME: siteName, HANDLE: handle }));
      jCard({
        tag: FL_I18N.L("MONEY_AND_SOCIAL"),
        iconSrc: `${socIcon(base)}`,
        title: L("ACCOUNT_SECURITY_REQUEST_ACCEPTED"),
        surprise: true,
        lead: `${FL_I18N.L("ACCOUNT_SECURITY_LOGGED_BACK_INTO_FOR_THE", { NAME: npc.name, SITE_NAME: siteName, LAST_ON: npc.lastOn, HANDLE: handle })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [L("ACCOUNT_SECURITY_OFFER_TO_BUY_THE_ACCOUNT"), () => setTimeout(() => buyOfferCard(siteKey, handle), 50)],
          [
            L("ACCOUNT_SECURITY_JUST_SAY_HI"),
            () => notice(FL_I18N.L("KID_EVENTS_FRIENDS"), L("ACCOUNT_SECURITY_YOU_AND_ARE_FRIENDS_ON", { NAME: npc.name, SITE_NAME: siteName }), null, true),
          ],
        ],
      });
      return;
    } else {
      say(L("ACCOUNT_SECURITY_I_SENT_A_FRIEND_REQUEST", { HANDLE: handle, SITE_NAME: siteName }));
      return notice(
        L("ACCOUNT_SECURITY_NO_REPLY"),
        L("ACCOUNT_SECURITY_YOU_SENT_A_FRIEND_REQUEST", { HANDLE: handle, LAST_ON: npc.lastOn }),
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MONEY_AND_SOCIAL")}</div>
      <h4><img src="${socIcon(base)}" alt=""><span>${FL_I18N.L("ACCOUNT_SECURITY_SEARCH", { SITE_NAME: siteName })}</span></h4><div class="lead">${FL_I18N.L("ACCOUNT_SECURITY_LOOK_UP_ANY_USERNAME", { SITE_NAME: siteName })}</div>
      <label class="hr-lab">${FL_I18N.L("WEB_AND_USERNAME")}</label><div class="hr-sel txt"><input id="socFind" maxlength="15" autocomplete="off" spellcheck="false"
        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px" placeholder="username"></div>
      <button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("SOCIAL_ACCOUNTS_SEARCH")}</button>`;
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
            L("ACCOUNT_SECURITY_DISCORD_NAMES_AREN_T_UNIQUE", { HANDLE: handle }),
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
        () => notice(L("ACCOUNT_SECURITY_THAT_S_YOU"), L("ACCOUNT_SECURITY_IS_ONE_OF_YOUR_OWN", { HANDLE: handle, SITE_NAME: siteName }), null, true),
        50,
      );
    }
    const sold = npcOwner(base, handle);
    if (!sold || sold.sold) {
      return setTimeout(
        () =>
          notice(
            FL_I18N.L("MONEY_AND_AVAILABLE"),
            L("ACCOUNT_SECURITY_NOBODY_ON_HAS_CHANGE_ONE", { SITE_NAME: siteName, HANDLE: handle }),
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
      : FL_I18N.L("ACCOUNT_SECURITY_COMMON");
  if (rbxInactive(base, npc)) {
    return jCard({
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: `${socIcon(base)}`,
      title: `@${handle}`,
      close: true,
      lead: L("ACCOUNT_SECURITY_HAS_BEEN_ON_SINCE_ITS", { HANDLE: handle, SITE_NAME: siteName, SINCE: npc.since, LAST_ON: npc.lastOn }),
      rows: [
        [FL_I18N.L("ACCOUNT_SECURITY_OWNER"), FL_I18N.L("ACCOUNT_SECURITY_HIDDEN")],
        [FL_I18N.L("ACCOUNT_SECURITY_JOINED"), npc.since],
        [L("ACCOUNT_SECURITY_LAST_ONLINE"), npc.lastOn],
        [capName, fmtN(npc.subs)],
        [FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME"), valueText],
      ],
      choices: [
        [L("ACCOUNT_SECURITY_SEND_A_FRIEND_REQUEST"), () => setTimeout(() => friendRequest(siteKey, handle), 50)],
        [
          FL_I18N.L("ACCOUNT_SECURITY_FOLLOW", { HANDLE: handle }),
          () => {
            say(L("ACCOUNT_SECURITY_I_FOLLOWED_ON", { HANDLE: handle, SITE_NAME: siteName }));
            notice(FL_I18N.L("ACCOUNT_SECURITY_FOLLOWING"), L("ACCOUNT_SECURITY_YOU_FOLLOWED", { HANDLE: handle }), null, true);
          },
        ],
      ],
    });
  } else if (npc.found || npc.revealed || npc.celeb) {
    jCard({
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: `${socIcon(base)}`,
      title: `@${handle}`,
      close: true,
      lead: L("ACCOUNT_SECURITY_HAS_HAD_ON_SINCE", { NAME: npc.name, HANDLE: handle, SITE_NAME: siteName, SINCE: npc.since, VALUE: npc.email ? `<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEIR_EMAIL", { EMAIL: npc.email })}` : "" }),
      rows: [
        [FL_I18N.L("ACCOUNT_SECURITY_OWNER"), npc.name],
        [siteWord[0].toUpperCase() + siteWord.slice(1), fmtN(npc.subs)],
        [FL_I18N.L("ACCOUNT_SECURITY_POSTS"), fmtN(npc.posts)],
        [FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME"), valueText],
      ],
      choices: [
        [
          npc.email ? L("ACCOUNT_SECURITY_EMAIL_THEM_AN_OFFER") : L("ACCOUNT_SECURITY_OFFER_TO_BUY_THE_ACCOUNT"),
          () => setTimeout(() => buyOfferCard(siteKey, handle), 50),
        ],
        [
          FL_I18N.L("ACCOUNT_SECURITY_FOLLOW", { HANDLE: handle }),
          () => {
            say(L("ACCOUNT_SECURITY_I_FOLLOWED_ON", { HANDLE: handle, SITE_NAME: siteName }));
            notice(FL_I18N.L("ACCOUNT_SECURITY_FOLLOWING"), L("ACCOUNT_SECURITY_YOU_FOLLOWED_2", { NAME: npc.name, HANDLE: handle }), null, true);
          },
        ],
      ],
    });
    return;
  } else {
    return jCard({
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: `${socIcon(base)}`,
      title: `@${handle}`,
      close: true,
      lead: L("ACCOUNT_SECURITY_HAS_BEEN_ON_SINCE_YOU", { HANDLE: handle, SITE_NAME: siteName, SINCE: npc.since }),
      rows: [
        [FL_I18N.L("ACCOUNT_SECURITY_OWNER"), FL_I18N.L("JOBS_AND_UNKNOWN")],
        [capName, fmtN(npc.subs)],
        [FL_I18N.L("ACCOUNT_SECURITY_POSTS"), fmtN(npc.posts)],
        [FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME"), valueText],
      ],
      choices: [
        [L("ACCOUNT_SECURITY_TRY_TO_FIND_INFORMATION"), () => setTimeout(() => digOwner(siteKey, handle), 50)],
        [
          FL_I18N.L("ACCOUNT_SECURITY_FOLLOW", { HANDLE: handle }),
          () => {
            say(L("ACCOUNT_SECURITY_I_FOLLOWED_ON", { HANDLE: handle, SITE_NAME: siteName }));
            notice(FL_I18N.L("ACCOUNT_SECURITY_FOLLOWING"), L("ACCOUNT_SECURITY_YOU_FOLLOWED", { HANDLE: handle }), null, true);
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
      L("ACCOUNT_SECURITY_NOTHING_NEW"),
      L("ACCOUNT_SECURITY_YOU_ALREADY_DUG_INTO_THIS", { HANDLE: handle }),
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
    say(L("ACCOUNT_SECURITY_I_TRIED_TO_FIND_OUT", { HANDLE: handle, SITE_NAME: siteName }));
    return notice(
      L("ACCOUNT_SECURITY_DEAD_END"),
      L("ACCOUNT_SECURITY_YOU_SEARCHED_OLD_POSTS_AND", { HANDLE: handle }),
      null,
      true,
    );
  }
  npc.found = true;
  npc.email = personAddr(npc.name, "rand");
  const clue = pickR([
    L("ACCOUNT_SECURITY_AN_OLD_FORUM_SIGNATURE"),
    L("ACCOUNT_SECURITY_A_LINKED_YOUTUBE_CHANNEL"),
    L("ACCOUNT_SECURITY_A_REUSED_USERNAME_ON_ANOTHER"),
    L("ACCOUNT_SECURITY_A_LEAKED_DATABASE_FROM_AN"),
    L("ACCOUNT_SECURITY_A_TAGGED_PHOTO"),
  ]);
  say(L("ACCOUNT_SECURITY_I_FOUND_OUT_OWNS_ON", { NAME: npc.name, HANDLE: handle, SITE_NAME: siteName }));
  notice(
    L("ACCOUNT_SECURITY_FOUND_THEM"),
    `${FL_I18N.L("ACCOUNT_SECURITY_THROUGH_YOU_FOUND_OUT_BELONGS", { CLUE: clue, HANDLE: handle, NAME: npc.name })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THEIR_EMAIL", { EMAIL: npc.email })}`,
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
      L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
      L("ACCOUNT_SECURITY_BELONGS_TO_THEIR_TEAM_WON", { HANDLE: handle, NAME: npc.name }),
      null,
      true,
    );
  }
  if (npc.blocked) {
    return notice(FL_I18N.L("ACCOUNT_SECURITY_BLOCKED"), L("ACCOUNT_SECURITY_BLOCKED_YOU_AFTER_YOU_KEPT", { NAME: npc.name, HANDLE: handle }), null, true);
  }
  const asking = Math.max(localPrice(100), localPrice(nameValue(handle, base) + npc.subs * 0.4));
  const mults = [0.25, 0.5, 0.75, 1, 1.5, 2, 3];
  socSelCard({
    icon: `${socIcon(base)}`,
    title: L("ACCOUNT_SECURITY_BUY_ACCOUNT"),
    lead: L("ACCOUNT_SECURITY_MAKE_AN_OFFER_FOR_THEIR", { NAME: npc.name, SITE_NAME: siteName, HANDLE: handle }),
    label: L("ACCOUNT_SECURITY_PICK_YOUR_OFFER"),
    opts: mults.map((mult) => usd(Math.round((asking * mult) / 50) * 50)),
    btn: L("ACCOUNT_SECURITY_SEND_OFFER"),
    onGo: (index) => {
      const price = Math.round((asking * mults[index]) / 50) * 50;
      if (state.money < price) {
        return notice(L("JOBS_AND_NOT_ENOUGH"), L("MY_JOB_YOU_DON_T_HAVE", { USD: usd(price) }), null, true);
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
        L("ACCOUNT_SECURITY_I_EMAILED_AN_OFFER_OF", { NAME: npc.name, USD: usd(offer), HANDLE: handle, SITE_NAME: siteName }),
      );
      return notice(L("ACCOUNT_SECURITY_NO_REPLY"), L("ACCOUNT_SECURITY_NEVER_ANSWERED_YOUR_EMAIL_ABOUT", { NAME: npc.name, HANDLE: handle }), null, true);
    }
    if (ratio < 1 && ratio >= 0.25 && chance(0.12)) {
      reply(`Re: @${handle}`, L("ACCOUNT_SECURITY_HONESTLY_I_COULD_USE_THE", { USD: usd(offer) }));
      return buyAccount(siteKey, handle, offer);
    }
    if (chance(0.25)) {
      const counter = Math.round((ask * (1.6 + Math.random() * 1.6)) / 50) * 50;
      reply(
        `Re: @${handle}`,
        L("ACCOUNT_SECURITY_IS_WORTH_WAY_MORE_THAN", { HANDLE: handle, USD: usd(counter) }),
      );
      return jCard({
        tag: FL_I18N.L("MONEY_AND_SOCIAL"),
        iconSrc: `${socIcon(base)}`,
        title: FL_I18N.L("ACCOUNT_SECURITY_REPLY"),
        surprise: true,
        lead: `${FL_I18N.L("ACCOUNT_SECURITY_EMAILED_BACK_IS_WORTH_WAY", { NAME: npc.name, HANDLE: handle, USD: usd(counter) })}<br><br>${FL_I18N.L("ACCOUNT_SECURITY_THAT_S_FAR_MORE_THAN")}`,
        choices: [
          [
            FL_I18N.L("ACCOUNT_SECURITY_PAY", { USD: usd(counter) }),
            () => {
              if (state.money < counter) {
                return notice(L("JOBS_AND_NOT_ENOUGH"), L("MY_JOB_YOU_DON_T_HAVE", { USD: usd(counter) }), null, true);
              }
              buyAccount(siteKey, handle, counter);
            },
          ],
          [
            L("KID_EVENTS_IGNORE_THEM"),
            () => {
              say(L("ACCOUNT_SECURITY_WANTED_FOR_ON_I_IGNORED", { NAME: npc.name, USD: usd(counter), HANDLE: handle, SITE_NAME: siteName }));
            },
          ],
        ],
      });
    }
  }
  if (ratio < 0.6 && (npc.mood >= 3 || chance(0.35))) {
    npc.blocked = npc.mood >= 3;
    say(
      L("ACCOUNT_SECURITY_I_OFFERED_FOR_ON_THEY", { NAME: npc.name, USD: usd(offer), HANDLE: handle, SITE_NAME: siteName }),
    );
    return notice(
      L("ACCOUNT_SECURITY_STOP_MESSAGING_ME"),
      L("ACCOUNT_SECURITY_ISN_T_SELLING_AND_TOLD", { NAME: npc.name, HANDLE: handle, VALUE: npc.blocked ? FL_I18N.L("ACCOUNT_SECURITY_THEY_BLOCKED_YOU") : "" }),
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
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: `${socIcon(base)}`,
      title: FL_I18N.L("ACCOUNT_SECURITY_COUNTEROFFER"),
      surprise: true,
      lead: `${FL_I18N.L("ACCOUNT_SECURITY_WON_T_TAKE_FOR_BUT", { NAME: npc.name, USD: usd(offer), HANDLE: handle, USD_2: usd(fairPrice) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("ACCOUNT_SECURITY_PAY", { USD: usd(fairPrice) }),
          () => {
            if (state.money < fairPrice) {
              return notice(L("JOBS_AND_NOT_ENOUGH"), L("MY_JOB_YOU_DON_T_HAVE", { USD: usd(fairPrice) }), null, true);
            }
            buyAccount(siteKey, handle, fairPrice);
          },
        ],
        [
          L("MILEV_GREENBERETS_WALK_AWAY"),
          () => {
            say(L("ACCOUNT_SECURITY_WANTED_FOR_ON_I_WALKED", { NAME: npc.name, USD: usd(fairPrice), HANDLE: handle, SITE_NAME: siteName }));
            notice(L("ACCOUNT_SECURITY_WALKED_AWAY"), L("ACCOUNT_SECURITY_YOU_PASSED_ON_THEIR_COUNTEROFFER"), null, true);
          },
        ],
      ],
    });
  }
  say(L("ACCOUNT_SECURITY_I_OFFERED_FOR_ON_BUT", { NAME: npc.name, USD: usd(offer), HANDLE: handle, SITE_NAME: siteName }));
  notice(L("KID_SOCIAL_NO_DEAL"), L("ACCOUNT_SECURITY_DOESN_T_WANT_TO_SELL", { NAME: npc.name, HANDLE: handle }), null, true);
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
  say(L("ACCOUNT_SECURITY_I_BOUGHT_THE_ACCOUNT_FROM", { SITE_NAME: siteName, HANDLE: handle, NAME: npc.name, USD: usd(price) }));
  openSocialAccount(storeKey);
  screen.classList.add("open");
  notice(
    L("ACCOUNT_SECURITY_SOLD"),
    L("ACCOUNT_SECURITY_SOLD_YOU_FOR_IT_S", { NAME: npc.name, HANDLE: handle, USD: usd(price), FMT_N: fmtN(npc.subs), LABEL: label }),
    null,
    true,
  );
}
// =================================================================================================
// 21. THE ACCOUNT MARKET
// =================================================================================================
const MARKET_COINS = [FL_I18N.L("ACCOUNT_SECURITY_CRNG"), FL_I18N.L("ACCOUNT_SECURITY_CTETA")];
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
  score >= 0.85 ? L("ACCOUNT_SECURITY_GREAT_YEAR") : score >= 0.6 ? L("ACCOUNT_SECURITY_GOOD_YEAR") : score >= 0.35 ? L("ACCOUNT_SECURITY_AVERAGE_YEAR") : L("ACCOUNT_SECURITY_SLOW_YEAR");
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
