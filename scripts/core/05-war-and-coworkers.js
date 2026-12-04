// War screens and campaigns, military events and medals, the military rank and retirement flow,
// coworkers and their screens, the job screen, work events, and the screen navigation helpers.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. WAR SCREEN AND CAMPAIGNS (line 23)
//  2. MILITARY EVENTS (line 89)
//  3. MEDALS: SELLING AND MEDAL EVENTS (line 268)
//  4. ENEMY ATTACKS (line 474)
//  5. RANK, RETIREMENT AND DISCHARGE (line 691)
//  6. COWORKERS: GENERATION (line 754)
//  7. FIRING (line 1027)
//  8. JOB SCREEN (line 1081)
//  9. COWORKER SCREENS (line 1154)
//  10. WORK EVENTS (line 1585)
//  11. PLACEHOLDER SCREEN AND AGE-UP HOOKS (line 1939)
//  12. PLAYER NAME AND FAMILY START (line 2085)
//  13. ROW HELPERS (line 2146)
//  14. NAVIGATION HELPERS (line 2202)

// =================================================================================================
// 1. WAR SCREEN AND CAMPAIGNS
// =================================================================================================
function openWar() {
  const job = state.job;
  const year = warYearOf();
  const country = (COUNTRIES[state.country] || ["your country"])[0];
  if (job.warYear === state.age) {
    return notice("War", "You've already served a combat tour this year.", null, true);
  }
  const wars = activeWars();
  if (!wars.length) {
    return notice(
      "No active wars",
      `${country} isn't fighting any wars or sending troops anywhere in ${year}.<br><br>Check back in another year. Things can change fast.`,
      null,
      true,
    );
  }
  jCard({
    tag: "Military",
    iconSrc: "mil/x-fire.png",
    title: `Active Conflicts · ${year}`,
    close: true,
    lead: `These are the conflicts ${country} is involved in right now. Which one will you volunteer for?`,
    choices: wars
      .slice(0, 6)
      .map((war) => [`${warOp(war)} (${war.place})`, () => setTimeout(() => warBrief(war), 60)]),
  });
}
function warBrief(war) {
  const job = state.job;
  const year = warYearOf();
  const range = (war.years && war.years[state.country]) || [war.from, war.to];
  const elapsed = year - range[0];
  const ongoing = range[1] >= 2026;
  jCard({
    tag: "Military",
    iconSrc: warIcon(war),
    title: warOp(war),
    close: () => openWar(),
    lead: `${war.desc}${war.volunteer ? "" : "<br><br>" + (elapsed === 0 ? "This conflict started this year." : `This has been going on for ${elapsed} year${elapsed > 1 ? "s" : ""}.`)}`,
    rows: [
      ["Conflict", war.name],
      ["Where", war.place],
      ["Fighting", warFoe(war)],
      ["Your role", war.peace ? "UN peacekeeper" : war.role],
      ["Years", `${range[0]}–${ongoing ? "ongoing" : range[1]}`],
      ["Danger", warDanger(war.risk)],
    ],
    choices: [
      [
        war.peace ? "Deploy as a peacekeeper" : war.volunteer ? "Volunteer to fight" : "Deploy",
        () => {
          job.warYear = state.age;
          screen.classList.remove("open");
          warCampaign([warOp(war), war.place, war.flag || "x", war.risk, war]);
        },
      ],
      ["Back", () => setTimeout(openWar, 60)],
    ],
  });
}
// Campaign arguments: warName, year, flag (an image name, or "x" for the generic icon), a scale on the
// odds, and foe (passed to warFoe for the enemy name, or null).

function warCampaign([warName, year, flag, scale = 1, foe = null]) {
  const job = state.job;
  const stats = state.stats;
  const special = !!job.sf;
  const mos = mosOf(job);
  const battles = BATTLES[mos ? mos[0] : "generic"] || BATTLES.generic;
  const fight = {
    battles: 4,
    k: 0,
    won: 0,
    valor: 0,
    wounded: false,
  };
  const used = new Set();
  crimeSnd("BugleCharge");
  say(`I volunteered for a combat tour in ${year} for ${warName}.`);
  const nextBattle = () => {
    if (fight.k >= fight.battles) {
      return finish();
    }
    let event;
    if (mos && chance(0.25)) {
      const [title, text, options] = pickR(battles);
      event = {
        t: title,
        d: text,
        c: options.map((option, index) => ({
          l: option,
          b: [1, 0.55, 0.2][index],
          w: pickR([
            "Your actions turned the fight.",
            "The enemy retreated.",
            "You completed the objective.",
          ]),
          f: pickR(["The enemy held their ground.", "Your unit had to fall back.", "The mission failed."]),
        })),
      };
    } else {
      const pool = WAR_EVENTS.concat(window.WAR_EVENTS_EXTRA || []);
      const fresh = pool.filter((ev) => !used.has(ev.t));
      event = pickR(fresh.length ? fresh : pool);
      used.add(event.t);
    }
    fight.k++;
    const fill = (text) => text.replace(/\{country\}/g, year).replace(/\{op\}/g, warName);
    const playSound = (sound) => {
      if (sound === "shot") {
        [0, 140, 330, 520].forEach((delay) => setTimeout(() => crimeSnd("Gunshot"), delay));
      } else if (sound === "boom") {
        crimeSnd("MineExplosion");
      }
    };
    playSound(event.snd);
    jCard({
      tag: "Military",
      iconSrc: flag === "x" ? "mil/x-fire.png" : `flags/${flag}.png`,
      title: `${event.t} (${fight.k}/${fight.battles})`,
      surprise: true,
      lead: `${warName} · ${year}${foe ? ` · vs ${warFoe(foe)}` : ""}<br><br>${fill(event.d)}<br><br>What will you do?`,
      choices: event.c.map((choice) => [
        choice.l,
        () => {
          const risk = choice.b;
          const hit = chance(
            0.4 + (special ? 0.15 : 0) + (mos ? job.mos.step * 0.03 : 0) + (1 - risk) * 0.15,
          );
          const damage = risk * (hit ? 0.1 : 0.32) + 0.03;
          if (hit) {
            fight.won++;
            fight.valor += 1 + risk * 2;
            job.perf = clamp(job.perf + rint(2, 5));
          }
          if (event.snd === "shot") {
            setTimeout(() => playSound("shot"), 150);
          }
          if (
            choice.k &&
            event.cause &&
            chance(Math.min(0.5, choice.k * scale * (special ? 0.7 : 1) * (hit ? 0.5 : 1.5)))
          ) {
            say(`I was killed in ${year}: ${event.cause}.`);
            return setTimeout(() => die(`${event.cause} in ${year}`), 300);
          } else if (chance(Math.min(0.9, damage * scale))) {
            if (chance(special ? 0.12 : 0.18)) {
              say(`I was killed in action in ${year}.`);
              return setTimeout(() => die(`being killed in action in ${year}`), 300);
            } else {
              fight.wounded = true;
              hurt();
              stats.Health = clamp(stats.Health - rint(15, 40));
              stats.Happiness = clamp(stats.Happiness - rint(5, 15));
              renderStats();
              say(`I was wounded in action in ${year}.`);
              return notice(
                "Wounded in action",
                `${fill(hit ? choice.w : choice.f)}<br><br>You were wounded in the fighting.`,
                () => setTimeout(nextBattle, 250),
              );
            }
          } else {
            say(
              fill(hit ? choice.w : choice.f)
                .replace(/\bYou\b/g, "I")
                .replace(/\byour\b/g, "my")
                .replace(/\bYour\b/g, "My")
                .replace(/\byou\b/g, "me"),
            );
            notice(hit ? "Survived" : "Setback", fill(hit ? choice.w : choice.f), () =>
              setTimeout(nextBattle, 250),
            );
            return;
          }
        },
      ]),
    });
  };
  const finish = () => {
    const lines = [];
    const valor = fight.valor / fight.battles;
    if (fight.wounded) {
      lines.push("Purple Heart");
    }
    if (fight.won === fight.battles && valor >= 2.7 && fight.wounded && chance(0.08)) {
      lines.push("Medal of Honor");
    } else if (fight.won === fight.battles && valor >= 2.4 && chance(0.35)) {
      lines.push(chance(0.3) ? "Distinguished Service Cross" : "Silver Star");
    } else if (valor >= 1.8 && fight.won >= 2 && chance(0.6)) {
      lines.push("Bronze Star");
    } else if (fight.won) {
      lines.push(branchMedal("Achievement Medal", job.c));
    }
    lines.forEach((medal) =>
      awardMedal(medal, {
        where: year,
        why: medal === "Purple Heart" ? "wounds received in action" : "valor in combat",
        op: warName,
      }),
    );
    job.perf = clamp(job.perf + fight.won * 3);
    job.tours = (job.tours || 0) + 1;
    crimeSnd("BugleSuccess");
    say(`I came home from ${warName}${lines.length ? ` with the ${lines.join(" and the ")}` : ""}.`);
    const nextAward = (index) => {
      if (index >= lines.length) {
        return;
      }
      const medalName = lines[index];
      setTimeout(
        () =>
          jCard({
            tag: "Award",
            iconSrc: "mil/x-flag-us.png",
            title: medalName,
            lead: `${medalName === "Purple Heart" ? `For wounds received in action in ${year}` : `For ${medalName === "Medal of Honor" ? "conspicuous gallantry above and beyond the call of duty" : "heroism"} during ${warName}`}, you have been awarded the ${medalName}.<div class="award-img"><img src="mil/${MEDALS[medalName][0]}.png" alt=""></div>`,
            ok: () => nextAward(index + 1),
          }),
        300,
      );
    };
    jCard({
      tag: "Military",
      iconSrc: `flags/${flag}.png`,
      title: "Tour Complete",
      lead: `Your tour in ${year} for ${warName} is over. Welcome home!${lines.length ? `<div class="award-row">${lines.map((medal) => `<img src="mil/${MEDALS[medal][0]}.png" alt="" title="${medal}">`).join("")}</div>` : ""}`,
      rows: [
        ["Battles Survived", `${fight.k}/${fight.battles}`],
        ["Battles Won", `${fight.won}/${fight.battles}`],
        ["Wounded", fight.wounded ? "Yes" : "No"],
        ["Awards", lines.length ? lines.join(", ") : "None"],
      ],
      ok: () => nextAward(0),
    });
  };
  nextBattle();
}
// =================================================================================================
// 2. MILITARY EVENTS
// =================================================================================================

const MEV_ICON = {
  fire: "x-fire",
  gun: "x-gun",
  bomb: "x-bomb",
  radio: "x-radio",
  helicopter: "x-helicopter",
  jet: "x-jet",
  satellite: "x-satellite",
  laptop: "x-laptop",
  stethoscope: "x-stethoscope",
  policeman: "x-policeman",
  map: "x-map",
  compass: "x-compass",
  tent: "x-tent",
  skull: "x-skull-and-bones",
  star: "x-star",
  flag: "x-flag-us",
  medal: "medal-silverstar",
  helmet: "x-combat-helmet",
  trident: "x-trident",
  dagger: "x-dagger",
  eagle: "x-eagle",
  swords: "crossed-swords",
  bullseye: "x-bullseye",
  ambulance: "x-ambulance",
  recycle: "x-recycle",
};
const milTier = (job) =>
  milOfficer(job) ? (job.rank >= 4 ? "senior" : "officer") : job.rank >= 4 ? "nco" : "junior";
const branchMedal = (medalName, branch) =>
  /Achievement|Commendation/.test(medalName)
    ? branch === "Army"
      ? "Army Commendation Medal"
      : branch === "Air Force"
        ? "Air Force Achievement Medal"
        : "Navy & Marine Achievement Medal"
    : medalName;
function milEventRoll() {
  const job = state.job;
  const events = window.MIL_EVENTS || {};
  const tier = milTier(job);
  const pool = (job.sf && events[job.sf] && chance(0.7) ? events[job.sf] : events.general || []).filter(
    (entry) => (entry.tier === tier || entry.tier === "any") && !(job.seenEv || []).includes(entry.t),
  );
  if (!pool.length) {
    return false;
  }
  const event = pickR(pool);
  (job.seenEv ||= []).push(event.t);
  setTimeout(() => whenClear(() => runMilEvent(event)), 500);
  return true;
}
function runMilEvent(event) {
  const job = state.job;
  if (!job || !isMil()) {
    return;
  }
  const buddy = job.coworkers && job.coworkers.length ? pickR(job.coworkers) : null;
  const boss = job.boss ? job.boss.title || `${job.boss.first} ${job.boss.last}` : "your commanding officer";
  const fill = (text) =>
    (text || "")
      .replace(/\{name\}/g, document.getElementById("pname").textContent)
      .replace(/\{rank\}/g, job.t)
      .replace(/\{unit\}/g, job.sf || `the ${job.c}`)
      .replace(/\{branch\}/g, job.c)
      .replace(/\{country\}/g, pickR(MIL_COUNTRIES)[0])
      .replace(/\{buddy\}/g, buddy ? buddy.title || buddy.first : "your buddy")
      .replace(/\{co\}/g, boss);
  const show = (fx, text, title) => {
    fx = fx || {};
    const stats = state.stats;
    for (const [key, label] of [
      ["h", "Happiness"],
      ["he", "Health"],
      ["sm", "Smarts"],
      ["lk", "Looks"],
    ]) {
      if (fx[key]) {
        stats[label] = clamp(stats[label] + fx[key]);
      }
    }
    if (fx.perf) {
      job.perf = clamp(job.perf + fx.perf);
    }
    if (fx.money) {
      state.money = Math.max(0, state.money + fx.money);
    }
    if (fx.rel && buddy) {
      buddy.rel = clamp(buddy.rel + fx.rel);
    }
    const notes = [];
    const changes = [];
    if (fx.wound) {
      hurt();
      stats.Health = clamp(stats.Health - rint(20, 45));
      awardMedal("Purple Heart", {
        why: "wounds received in action",
      });
      notes.push("You were awarded the Purple Heart.");
      changes.push(MEDALS["Purple Heart"][0]);
    }
    if (fx.medal) {
      const medal = branchMedal(fx.medal, job.c);
      awardMedal(medal, {
        why: event.t.toLowerCase(),
      });
      notes.push(`You were awarded the ${medal}.`);
      changes.push(MEDALS[medal][0]);
    }
    if (fx.njp) {
      job.perf = clamp(job.perf - 10);
      state.money = Math.max(0, state.money - Math.round(job.pay / 24));
      notes.push("You received an Article 15 and forfeited half a month's pay.");
    }
    renderStats();
    const body = fill(text);
    say(
      body
        .replace(/\bYou\b/g, "I")
        .replace(/\byou\b/g, "me")
        .replace(/\bYour\b/g, "My")
        .replace(/\byour\b/g, "my")
        .replace(/\bI were\b/g, "I was")
        .replace(/\bI are\b/g, "I am")
        .replace(/\bme (were|are)\b/g, "I was"),
    );
    if (fx.die && chance(fx.die)) {
      return setTimeout(() => die(fx.cause || "combat injuries"), 300);
    }
    notice(
      title,
      body + (notes.length ? "<br><br>" + notes.join("<br>") : ""),
      () => {
        if (fx.court) {
          state.job = null;
          renderAvatar();
          return arrest(fx.court);
        }
        if (fx.discharge === "honorable" && job.sf && /bell|quit|drop|wash/i.test(text + " " + event.t)) {
          const unit = job.sf;
          job.sf = null;
          job.pay = Math.round(job.pay / 1.25);
          renderStats();
          say(`I was dropped from the ${unit}.`);
          return notice(
            "Dropped",
            `You are no longer part of the ${unit}. You've been sent back to the regular ${job.c}.`,
          );
        }
        if (fx.discharge) {
          const branch = job.c;
          state.job = null;
          state.veteran = {
            ...(state.veteran || {}),
            branch: branch,
            end: state.age,
            dishonorable: fx.discharge === "dishonorable",
          };
          renderAvatar();
          return notice(
            `${fx.discharge[0].toUpperCase() + fx.discharge.slice(1)} discharge`,
            `You received ${fx.discharge === "honorable" ? "an" : "a"} ${fx.discharge} discharge from the ${branch}.`,
          );
        }
        if (fx.promote && job.ladder[job.rank + 1]) {
          return milRankUp();
        } else if (fx.demote && job.rank > 0) {
          job.rank--;
          job.t = job.ladder[job.rank].t;
          job.pay = wage(job.ladder[job.rank].pay);
          renderAvatar();
          renderStats();
          say(`I was demoted to ${job.t}.`);
          return notice("Demoted", `You were reduced in rank to ${job.t}.`);
        } else {
          return undefined;
        }
      },
      false,
      changes.length
        ? `<div class="award-row">${changes.map((icon) => `<img src="mil/${icon}.png" alt="">`).join("")}</div>`
        : "",
    );
  };
  jCard({
    tag: job.sf || "Military",
    iconSrc: `mil/${MEV_ICON[event.i] || "x-combat-helmet"}.png`,
    title: fill(event.t),
    surprise: true,
    lead: fill(event.d),
    choices: event.c.map((choice) => [
      fill(choice.l),
      () => {
        if (choice.p == null || chance(choice.p)) {
          show(choice.w, choice.wt || "You made it through.", fill(event.t));
        } else {
          show(choice.f, choice.ft || "It went badly.", fill(event.t));
        }
      },
    ]),
  });
}
// =================================================================================================
// 3. MEDALS: SELLING AND MEDAL EVENTS
// =================================================================================================

function medalCard(medal) {
  medal.value ??= medalValue(medal.name);
  medal.year ??= state.birthYear + medal.age;
  if (medal.vet) {
    return jCard({
      tag: "Medal",
      iconSrc: `mil/${medal.ico}.png`,
      title: "Veteran",
      close: true,
      lead: `You served your country in the ${medal.branch} and left with honor in ${medal.year}. Thank you for your service.`,
      rows: [
        ["Branch", medal.branch],
        ["Earned", `${medal.year} (age ${medal.age})`],
      ],
      choices: [["Wear it with pride", () => {}]],
    });
  }
  if (medal.name === "Medal of Honor") {
    return jCard({
      tag: "Medal",
      iconSrc: `mil/${medal.ico}.png`,
      title: medal.name,
      close: true,
      lead: `You earned the nation's highest military honor in ${medal.year}${medal.where ? ` in ${medal.where}` : ""}. It is a federal crime to sell or buy a Medal of Honor.`,
      rows: [
        ["Branch", medal.branch],
        ["Earned", `${medal.year} (age ${medal.age})`],
        ["Estimated Value", `${usd(medal.value)} (illegal to sell)`],
      ],
      choices: [
        [
          "Sell it on the black market",
          () => {
            screen.classList.remove("open");
            say("I tried to sell my Medal of Honor on the black market.");
            if (chance(0.55)) {
              return arrest("selling a Medal of Honor");
            }
            const price = Math.round((medal.value * (0.25 + Math.random() * 0.2)) / 1000) * 1000;
            state.medals.splice(state.medals.indexOf(medal), 1);
            state.money += price;
            renderStats();
            chaChing();
            say(`I sold my Medal of Honor to a shady collector for ${usd(price)}.`);
            notice(
              "Done deal",
              `A shady private collector paid you ${usd(price)} for your Medal of Honor. Don't tell anyone.`,
            );
          },
        ],
      ],
    });
  }
  const lead = `You earned this ${medal.name} in ${medal.year}${medal.rank ? ` as ${/^[AEIOU]/.test(medal.rank) ? "an" : "a"} ${medal.rank}` : ""} in the ${medal.branch}${medal.where ? `, after clearing a minefield in ${medal.where}` : ""}${medal.why ? `, for your ${medal.why}` : ""}.`;
  const sell = (price, how, text) => {
    state.medals.splice(state.medals.indexOf(medal), 1);
    state.money += price;
    renderStats();
    chaChing();
    say(text);
    screen.classList.remove("open");
    notice("Done deal", `You sold your ${medal.name} ${how} for ${usd(price)}.`);
  };
  jCard({
    tag: "Medal",
    iconSrc: `mil/${medal.ico}.png`,
    title: medal.name,
    close: true,
    lead: lead,
    rows: [
      ["Branch", medal.branch],
      ["Earned", `${medal.year} (age ${medal.age})`],
      ...(medal.where ? [["Deployment", medal.where]] : []),
      ["Estimated Value", usd(medal.value)],
    ],
    choices: [
      [
        "Sell it to a pawn broker",
        () => {
          const price = Math.round((medal.value * (0.3 + Math.random() * 0.3)) / 10) * 10;
          sell(price, "to a pawn broker", `I sold my ${medal.name} to a pawn broker for ${usd(price)}.`);
        },
      ],
      ["Sell it on eBay", () => setTimeout(() => ebayMedal(medal, sell), 50)],
    ],
  });
}
function ebayMedal(medal, sell) {
  const options = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5].map(
    (mult) => Math.round((medal.value * mult) / 10) * 10,
  );
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="jm-tag" style="margin-top:12px">Medal</div>\n      <h4><img src="mil/${medal.ico}.png" alt=""><span>${medal.name}</span></h4>\n      <div class="lead">List your ${medal.name} on eBay today!</div>\n      <table class="jc"><tbody><tr><td><b>Earned:</b> ${medal.year}</td></tr><tr><td><b>Estimated Value:</b> ${usd(medal.value)}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your list price:</label>\n      <div class="hr-sel"><select id="mdList">${options.map((price) => `<option value="${price}"${price === options[3] ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="mdGo">Post it on eBay</button></div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("mdGo").onclick = () => {
    const offer = +document.getElementById("mdList").value;
    const ratio = offer / medal.value;
    const buyer = pickR([
      "a military collector",
      "a history teacher",
      "a war museum curator",
      "a fellow veteran",
      "an antiques dealer",
      "a movie prop buyer",
    ]);
    close();
    screen.classList.remove("open");
    say(`I listed my ${medal.name} on eBay for ${usd(offer)}.`);
    if (!chance(Math.max(0.08, Math.min(0.95, 1.45 - ratio)))) {
      return notice(
        "No bids",
        `Nobody bid on your ${medal.name}${ratio > 1.15 ? `. ${usd(offer)} might be too much` : ""}.`,
      );
    }
    if (chance(0.3 / Math.max(0.6, ratio))) {
      return sell(
        offer,
        `on eBay to ${buyer}`,
        `I sold my ${medal.name} on eBay to ${buyer} for ${usd(offer)}.`,
      );
    }
    const sold = Math.round((offer * (0.7 + Math.random() * 0.2)) / 10) * 10;
    jCard({
      tag: "Medal",
      iconSrc: `mil/${medal.ico}.png`,
      title: "Offer",
      surprise: true,
      lead: `${buyer[0].toUpperCase() + buyer.slice(1)} on eBay has offered you ${usd(sold)} for your ${medal.name}.<br><br>What will you do?`,
      rows: [
        ["Offer", usd(sold)],
        ["List Price", usd(offer)],
      ],
      choices: [
        [
          "Take the offer",
          () =>
            sell(
              sold,
              `on eBay to ${buyer}`,
              `I sold my ${medal.name} on eBay to ${buyer} for ${usd(sold)}.`,
            ),
        ],
        [
          `Insist on ${usd(offer)}`,
          () => {
            if (chance(Math.max(0.15, 0.65 - (ratio - 1) * 1.2))) {
              return sell(
                offer,
                `on eBay to ${buyer}`,
                `I insisted on ${usd(offer)} and sold my ${medal.name} on eBay.`,
              );
            }
            say(`I insisted on ${usd(offer)} for my ${medal.name}, but the buyer backed out.`);
            return notice("No deal", `You insisted on ${usd(offer)}, but ${buyer} backed out.`);
          },
        ],
        ["Never mind, keep it", () => say(`I decided to keep my ${medal.name}.`)],
      ],
    });
  };
  evWrap.classList.add("open");
}
function stateMedalEvent(reason = pickR(["valor", "heroism", "bravery", "spunk"]), where = null) {
  whenClear(() =>
    jCard({
      tag: "Military",
      iconSrc: "mil/sports-medal.png",
      title: "State Medal",
      surprise: true,
      lead: "After returning home, you were nominated for the state award for courage and the president wants to reward you!<br><br>What will you do?",
      choices: [
        [
          "Wear it with pride",
          () => {
            awardMedal("State Medal", {
              why: reason,
              where: where,
            });
            state.stats.Happiness = clamp(state.stats.Happiness + 8);
            renderStats();
            say(`I earned a medal for my ${reason} and wore it with pride.`);
            notice("Honored", "You wore your State Medal with pride.");
          },
        ],
        [
          "Refuse the award",
          () => {
            say("I refused the State Medal.");
            notice(
              "Humble",
              "You refused the award. Some people thought it was noble; others thought it was rude.",
            );
          },
        ],
        [
          "Pawn it",
          () => {
            const bonus = rint(8, 30) * 100;
            state.money += bonus;
            renderStats();
            chaChing();
            say(`I pawned my State Medal for ${usd(bonus)}.`);
            notice("Pawned", `You pawned your State Medal for ${usd(bonus)}.`);
          },
        ],
      ],
    }),
  );
}
// =================================================================================================
// 4. ENEMY ATTACKS
// =================================================================================================

function enemyAttack() {
  const stats = state.stats;
  const job = state.job;
  crimeSnd("Gunshot");
  jCard({
    tag: "Military",
    iconSrc: "mil/crossed-swords.png",
    title: "They are coming!",
    surprise: true,
    lead: "The enemy is attacking your positions! Intelligence reports on the numerical superiority of the enemy.<br><br>What will you do?",
    choices: [
      [
        "Return attack!",
        () => {
          if (chance(0.5)) {
            job.perf = clamp(job.perf + 15);
            const valor = chance(0.35);
            say("I led a counterattack against the enemy!");
            notice(
              "Victory",
              "Your counterattack drove the enemy back!",
              valor ? () => stateMedalEvent("valor") : null,
            );
            return;
          }
          hurt();
          stats.Health = clamp(stats.Health - rint(20, 45));
          renderStats();
          if (stats.Health <= 0) {
            return setTimeout(() => die("wounds sustained in combat"), 300);
          }
          say("I was wounded in a counterattack.");
          notice("Wounded", "You were shot during the counterattack.");
        },
      ],
      [
        "Hold positions!",
        () => {
          job.perf = clamp(job.perf + 6);
          if (chance(0.25)) {
            hurt();
            stats.Health = clamp(stats.Health - rint(5, 20));
            renderStats();
          }
          say("I held my position against an enemy attack.");
          notice("Held the line", "Your unit held its positions until reinforcements arrived.");
        },
      ],
      [
        "Fall back!",
        () => {
          job.perf = clamp(job.perf - 10);
          say("I fell back during an enemy attack.");
          notice("Retreat", "You fell back. Your commanding officer was not impressed.");
        },
      ],
    ],
  });
}
// =================================================================================================
// 5. RANK, RETIREMENT AND DISCHARGE
// =================================================================================================

function milRankUp() {
  const job = state.job;
  const next = job.ladder[job.rank + 1];
  if (!next) {
    return;
  }
  const pay = job.pay;
  Object.assign(job, {
    t: next.t,
    pay: wage(next.pay),
    rank: job.rank + 1,
    yrs: 0,
    promos: (job.promos || 0) + 1,
    perf: Math.max(45, job.perf - 10),
    icon: jobIcon(next),
  });
  job.gap = rint(2, 3);
  say(`I was promoted to ${job.t}.`);
  renderAvatar();
  renderStats();
  whenClear(() =>
    notice(
      "Rank up",
      `You have been promoted to ${job.t}.`,
      null,
      true,
      `<table class="nt"><tr><td><b>New Rank:</b> ${job.t}</td></tr><tr><td><b>New Salary:</b> ${usd(job.pay)} (+${((job.pay / pay - 1) * 100).toFixed(1)}%)</td></tr><tr><td><b>Branch:</b> ${job.c}</td></tr></table>`,
    ),
  );
}
function milRetireCard() {
  const job = state.job;
  const branch = job.c;
  const years = job.tenure || 0;
  const pension = Math.round(years * 0.025 * job.pay);
  const boss = job.boss
    ? `${job.boss.title || job.boss.first + " " + job.boss.last}`
    : "your commanding officer";
  whenClear(() =>
    jCard({
      tag: "Military",
      iconSrc: MIL_ICON(branch),
      title: branch,
      lead: `You have reached the mandatory retirement ${state.age >= 62 ? "age" : "point"} for the ${branch}.<br><br>Your commanding officer, ${boss}, thanked you for your service.`,
      rows: [
        ["Age", state.age],
        ["Years Served", years],
        ["Rank", job.t],
        ["Promotions", job.promos || 0],
        ["Retirement Pay", `${usd(pension)}/year`],
      ],
      choices: [
        [
          `Retire from the ${branch}`,
          () => {
            state.job = null;
            state.retired = {
              pension: pension,
              emp: `the ${branch}`,
            };
            state.veteran = {
              ...(state.veteran || {}),
              branch: branch,
              end: state.age,
            };
            renderAvatar();
            crimeSnd("BugleSuccess");
            say(
              `I retired from the ${branch} as ${/^[AEIOU]/.test(job.t) ? "an" : "a"} ${job.t} after ${years} years of service.`,
            );
          },
          "green",
        ],
      ],
    }),
  );
}
function milDishonorable() {
  const job = state.job;
  if (!job || !isMil()) {
    return;
  }
  const branch = job.c;
  const years = Math.max(1, (job.tenure || 0) + 1);
  const rank = job.t;
  const boss = job.boss
    ? `${job.boss.title || job.boss.first + " " + job.boss.last}`
    : "your commanding officer";
  state.job = null;
  state.veteran = {
    ...(state.veteran || {}),
    branch: branch,
    end: state.age,
    dishonorable: true,
  };
  renderAvatar();
  say(`I was dishonorably discharged from the ${branch}.`);
  jCard({
    tag: "Military",
    iconSrc: "emoji/1f525.png",
    title: "Dishonorable Discharge",
    surprise: true,
    lead: `You have been dishonorably discharged from the ${branch}.`,
    rows: [
      ["Reason", "Performance"],
      ["Rank", rank],
      ["Years Served", years],
    ],
    choices: [
      [
        "Insult my commanding officer",
        () => {
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          say(`I insulted my commanding officer on my way out of the ${branch}.`);
          notice("Good riddance", `You told ${boss} exactly what you think of the ${branch}.`);
        },
      ],
      [
        "Wish my commanding officer well",
        () => {
          say(`I wished my commanding officer well as I left the ${branch}.`);
          notice(
            "No hard feelings",
            `You wished ${boss} well and left the ${branch} with your head held high.`,
          );
        },
      ],
    ],
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || state.prison || !isMil()) {
    return;
  }
  const job = state.job;
  const missed = !job.worked;
  job.perf = clamp((job.perf ?? 50) + (missed ? -rint(3, 7) : rint(-5, 6)));
  if (job.perf < 15 && chance(0.35 + (15 - job.perf) * 0.05)) {
    return setTimeout(() => whenClear(milDishonorable), 400);
  }
  job.tenure = (job.tenure || 0) + 1;
  job.yrs++;
  job.worked = false;
  job.asked = false;
  state.veteran = {
    ...(state.veteran || {}),
    branch: job.c,
    start: state.veteran && state.veteran.start != null ? state.veteran.start : state.age - job.tenure,
  };
  if (state.age >= 62 || (!milOfficer(job) && job.tenure >= 30)) {
    return setTimeout(milRetireCard, 400);
  }
  if (mods.militaryExpanded && job.mos) {
    const mos = mosOf(job);
    job.mos.yrs++;
    if (job.mos.step < mos[3].length - 1 && job.mos.yrs >= job.mos.gap && chance(0.6 + job.perf / 250)) {
      job.mos.step++;
      job.mos.yrs = 0;
      job.mos.gap = rint(2, 3);
      job.pay = Math.round(job.pay * 1.06);
      const role = mosRole(job);
      say(`I was promoted to ${role}.`);
      renderAvatar();
      setTimeout(
        () =>
          whenClear(() =>
            notice(
              "Promotion",
              `You are now ${/^[AEIOU]/.test(role) ? "an" : "a"} ${role}!`,
              null,
              true,
              `<table class="nt"><tr><td><b>New Role:</b> ${role}</td></tr><tr><td><b>MOS:</b> ${mos[1]} (${mosCode(job)})</td></tr><tr><td><b>New Salary:</b> ${usd(job.pay)}</td></tr></table>`,
            ),
          ),
        700,
      );
    }
  }
  job.gap ??= rint(2, 3);
  if (
    job.ladder[job.rank + 1] &&
    job.yrs >= job.gap &&
    chance(job.rank < 3 ? 0.9 : Math.max(0.15, (job.perf - 30) / 60))
  ) {
    setTimeout(milRankUp, 300);
  } else if (chance(0.2)) {
    setTimeout(() => whenClear(deployment), 500);
  } else if (!mods.militaryExpanded || !chance(0.55) || !milEventRoll()) {
    if (chance(0.12)) {
      setTimeout(() => whenClear(enemyAttack), 500);
    }
  }
});
document.getElementById("ageBtn").addEventListener("click", () => {
  const vet = state.veteran;
  if (
    state.dead ||
    state.prison ||
    !vet ||
    isMil() ||
    !mods.warReunion ||
    state.age < 55 ||
    vet.reunion === state.age ||
    !chance(0.15)
  ) {
    return;
  }
  vet.reunion = state.age;
  const years = Math.max(10, Math.round((state.age - (vet.end ?? state.age - 20)) / 10) * 10) || 30;
  setTimeout(
    () =>
      whenClear(() =>
        jCard({
          tag: "Military",
          iconSrc: "mil/medal-military.png",
          title: "War reunion",
          surprise: true,
          lead: `It has been over ${years} years since you bravely served in the ${vet.branch}. Would you like to travel to meet other vets?<br><br>What will you do?`,
          choices: [
            [
              "I'll go",
              () => {
                state.stats.Happiness = clamp(state.stats.Happiness + rint(6, 12));
                renderStats();
                say("I went to a war reunion with the vets from my unit.");
                notice("Old friends", "You shared war stories with your old unit late into the night.");
              },
            ],
            [
              "I'm too old",
              () => {
                say("I skipped the war reunion. I am too old for that.");
                notice("Maybe next time", "You stayed home. Your knees thanked you.");
              },
            ],
            [
              "I'll wear my medals there!",
              () => {
                const medals = state.medals.length;
                state.stats.Happiness = clamp(state.stats.Happiness + (medals ? rint(10, 16) : 2));
                renderStats();
                say("I wore my medals to the war reunion.");
                notice(
                  medals ? "Decorated" : "Awkward",
                  medals
                    ? `Everyone admired your ${medals} medal${medals > 1 ? "s" : ""}!`
                    : "You showed up to wear your medals… but you don't have any.",
                );
              },
            ],
            [
              "No way!",
              () => {
                say("I refused to go to the war reunion.");
                notice("No thanks", "You want nothing to do with those memories.");
              },
            ],
          ],
        }),
      ),
    500,
  );
});
// =================================================================================================
// 6. COWORKERS: GENERATION
// =================================================================================================
// Religious jobs (church, convent, monastery) have older coworkers.

const RELIGIOUS_WORK = /^(Church|Convent|Monastery|Catholic Church)$/;
function makeCoworkers(job) {
  if (MIL_RANKS[job.c]) {
    const [enlisted, officers] = MIL_RANKS[job.c];
    return Array.from(
      {
        length: rint(6, 9),
      },
      () => {
        const gender = chance(0.8) ? "m" : "f";
        const age = rint(19, 50);
        const officer = chance(0.35);
        const last = any(LAST);
        return {
          first: uname(gender),
          last: last,
          g: gender,
          age: age,
          look: randomLook(gender, age),
          rel: rint(5, 70),
          role: officer ? "Officer" : "Enlistee",
          title: `${pickR(officer ? officers.slice(0, 3) : enlisted.slice(0, 6))} ${last}`,
        };
      },
    );
  }
  const ranks = (job.ladder || [job]).map((rung) => rung.t);
  return Array.from(
    {
      length: rint(4, 8),
    },
    (unused, index) => {
      const gender = Math.random() < 0.5 ? "m" : "f";
      const age = RELIGIOUS_WORK.test(job.c || "")
        ? chance(0.8)
          ? rint(60, 88)
          : rint(40, 59)
        : rint(18, 62);
      return {
        first: uname(gender),
        last: any(LAST),
        g: gender,
        age: age,
        look: randomLook(gender, age),
        rel: rint(35, 75),
        role: index === 0 && ranks.length > 1 ? ranks[Math.min(ranks.length - 1, 1 + rint(0, 1))] : ranks[0],
      };
    },
  );
}
// =================================================================================================
// 7. FIRING
// =================================================================================================

function fireFromJob(notify = true) {
  const job = state.job;
  if (job) {
    log.lastElementChild.insertAdjacentHTML(
      "beforeend",
      `<p>I was fired from my job as ${job.t} at ${job.emp}.</p>`,
    );
    if (job.emp) {
      addSuit({
        name: job.emp,
        who: "Former Employer",
        reason: "terminating your employment",
        org: true,
        strength: notify === false ? 0.3 : 0.2,
        scale: Math.max(5000, (job.pay || 20000) * 0.5),
      });
    }
    state.job = null;
    renderAvatar();
    renderStats();
    if (notify !== false) {
      queuePopup(() =>
        jCard({
          tag: "Career",
          iconSrc: "emoji/1f525.png",
          title: "Fired",
          lead: `Your boss at ${job.emp} has fired you!`,
          rows: [
            ["Reason", "Misconduct"],
            ["Job", job.t],
            ["Years Worked", Math.max(1, job.tenure || 0)],
          ],
          bars: [["Performance", job.perf ?? 50]],
          ok: () => {},
        }),
      );
    }
  }
}
function firedForPerformance() {
  const job = state.job;
  if (!job || state.dead || isMil()) {
    return;
  }
  const jobTitle = job.t;
  const employer = job.emp;
  const perf = job.perf;
  const years = Math.max(1, job.tenure || 0);
  fireFromJob(false);
  renderStats();
  jCard({
    tag: "Career",
    iconSrc: "emoji/1f525.png",
    title: "Fired",
    lead: `Your boss at ${employer} has fired you for poor performance!`,
    rows: [
      ["Reason", "Performance"],
      ["Job", jobTitle],
      ["Years Worked", years],
    ],
    bars: [["Performance", perf]],
    ok: () => {},
  });
}
// =================================================================================================
// 8. JOB SCREEN
// =================================================================================================
const popularity = (job) =>
  job.coworkers && job.coworkers.length
    ? Math.round(job.coworkers.reduce((score, coworker) => score + coworker.rel, 0) / job.coworkers.length)
    : 50;
// Years of service before a pension is paid out.

const PENSION_YEARS = 20;
function openJobScreen() {
  const job = state.job;
  if (!job) {
    return openOccupation();
  }
  syncProfile();
  const military = isMil();
  sTitle.textContent = military ? "MILITARY" : "JOB";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const row = (key, icon, title, sub, trail = DOTS) =>
    `<div class="row" data-j="${key}"><img src="${icon}"><div class="t"><b>${title}</b>${sub}</div>${trail}</div>`;
  sList.innerHTML = military
    ? row(
        "info",
        mods.militaryExpanded ? rankInsignia(job) : MIL_ICON(job.c),
        job.t,
        sBar("Performance", job.perf ?? 50),
      ) +
      '<div class="sec">Activities</div>' +
      row("cw", "occ/job-coworkers.png", "Co-Workers", sBar("Relationship", popularity(job)), CHEV) +
      (mods.militaryExpanded
        ? row(
            "sf",
            "mil/crossed-swords.png",
            job.sf ? job.sf : "Join Special Forces",
            `<span>${job.sf ? "Your special operations unit" : "Try out for an elite unit"}</span>`,
            CHEV,
          ) +
          row(
            "war",
            "mil/x-fire.png",
            "War",
            `<span>${job.tours ? `${job.tours} combat tour${job.tours > 1 ? "s" : ""}` : "Volunteer for a combat tour"}</span>`,
          ) +
          row(
            "mos",
            "mil/x-recycle.png",
            "Change MOS",
            `<span>${job.mos ? `${mosRole(job)} (${mosCode(job)})` : "Pick your career field"}</span>`,
          )
        : "") +
      row("desert", "occ/mil-desert.png", "Desert", "<span>Desert your post</span>") +
      row("resign", "occ/job-resign.png", "Discharge", "<span>Request a discharge</span>") +
      row("taxes", "emoji/1f9fe.png", "Taxes", "<span>See your paycheck and taxes</span>") +
      row("hr", "occ/job-hr.png", "Report Misconduct", "<span>File a grievance against someone</span>") +
      row("retire", "occ/job-retire.png", "Retire", "<span>Consider retirement</span>") +
      row("work", "occ/job-work.png", "Work Harder", "<span>Put in some extra effort</span>")
    : row("info", job.icon || "emoji/1f4bc.png", job.t, sBar("Performance", job.perf ?? 50)) +
      '<div class="sec">Activities</div>' +
      (isBountyHunter()
        ? row(
            "wanted",
            "jobev/scroll.png",
            "Wanted Board",
            `<span>${state.hunt ? `Hunting ${outlawName(state.hunt.o)}` : "Pick an outlaw to hunt"}</span>`,
            CHEV,
          )
        : "") +
      (isMinerJob()
        ? row(
            "mineshift",
            job.t === "Coal Miner" ? "mining/cart-coal.png" : "mining/cart-gold.png",
            "Company Mine",
            "<span>Work a shift underground</span>",
            CHEV,
          ) +
          row(
            "mining",
            "mining/pick1.png",
            "Mining & Prospecting",
            "<span>Your own caves, claims and ore</span>",
            CHEV,
          )
        : "") +
      (job.coworkers
        ? row("cw", "occ/job-coworkers.png", "Co-Workers", sBar("Popularity", popularity(job)), CHEV)
        : "") +
      (isOldEra()
        ? ""
        : row("hours", "occ/job-hours.png", "Hours", "<span>Adjust your hours</span>") +
          row("hr", "occ/job-hr.png", "Human Resources", "<span>Report someone to HR</span>")) +
      row("taxes", "emoji/1f9fe.png", "Taxes", "<span>See your paycheck and taxes</span>") +
      row("resign", "occ/job-resign.png", "Resign", "<span>Tender your resignation</span>") +
      row("retire", "occ/job-retire.png", "Retire", "<span>Consider retirement</span>") +
      row("work", "occ/job-work.png", "Work Harder", "<span>Put in some extra effort</span>");
  sList.scrollTop = 0;
  const note = (title, body, after) => {
    if (after) {
      say(after);
    }
    screen.classList.remove("open");
    renderStats();
    notice(title, body);
  };
  sList.querySelectorAll("[data-j]").forEach(
    (el) =>
      (el.onclick = () => {
        const action = el.dataset.j;
        if (job.mil1800 && (action === "resign" || action === "retire")) {
          return mil1800Leave();
        }
        if (action === "mineshift") {
          return companyMine();
        }
        if (action === "mining") {
          return openMining();
        }
        if (action === "wanted") {
          if (state.hunt) {
            return openHuntTrack();
          } else {
            return openWantedBoard();
          }
        }
        if (action === "info") {
          return openMyJob();
        }
        if (action === "taxes") {
          return taxCard();
        }
        if (action === "cw") {
          return openCoworkers();
        }
        if (action === "hours") {
          const hours = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80];
          const current = job.hours ?? 40;
          ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n          <div class="jm-tag" style="margin-top:12px">Job</div>\n          <h4><img src="occ/job-hours.png" alt=""><span>Working Hours</span></h4>\n          <div class="lead">Adjust the amount of hours you show up at ${job.emp} today!</div>\n          <table class="jc"><tbody><tr><td><b>Salary:</b> ${usd(job.pay)}</td></tr><tr><td><b>Expected Hours:</b> 40/week</td></tr></tbody></table>\n          <label class="hr-lab">Pick your hours:</label>\n          <div class="hr-sel"><select id="jobHrs">${hours.map((hour) => `<option value="${hour}"${hour === current ? " selected" : ""}>${hour} hours</option>`).join("")}</select></div>\n          <button class="jm-apply ev-btn" id="hrsGo">Adjust my hours</button></div>`;
          ev.style.overflow = "visible";
          const close = () => {
            evWrap.classList.remove("open");
            ev.style.overflow = "";
          };
          document.getElementById("propX").onclick = close;
          document.getElementById("hrsGo").onclick = () => {
            const picked = +document.getElementById("jobHrs").value;
            close();
            job.hours = picked;
            note(
              "Working Hours",
              picked > 40
                ? `You will now work ${picked} hours a week at ${job.emp}. Your boss will notice the extra effort.`
                : picked < 40
                  ? `You will now only work ${picked} hours a week at ${job.emp}. Your boss might not be happy about it.`
                  : `You will work the normal 40 hours a week at ${job.emp}.`,
              `I decided to work ${picked} hours a week at my job.`,
            );
          };
          return evWrap.classList.add("open");
        }
        if (action === "hr" && military) {
          const people = [job.boss, ...(job.coworkers || [])].filter(Boolean).slice(0, 5);
          if (people.length) {
            return jCard({
              tag: "Military",
              iconSrc: "occ/job-hr.png",
              title: "Report Misconduct",
              close: true,
              lead: "Who would you like to file a grievance against?",
              choices: people.map((person) => [
                person.title || `${person.first} ${person.last}`,
                () => {
                  const name = person.title || `${person.first} ${person.last}`;
                  const reason = pickR([
                    "hazing new recruits",
                    "stealing rations",
                    "sleeping on watch",
                    "abusing their rank",
                    "falsifying reports",
                    "insubordination",
                  ]).replace("their", person.g === "f" ? "her" : "his");
                  person.rel = clamp(person.rel - rint(15, 30));
                  if (chance(0.35)) {
                    if (person !== job.boss) {
                      job.coworkers.splice(job.coworkers.indexOf(person), 1);
                    } else {
                      job.boss = null;
                    }
                    return note(
                      "Grievance filed",
                      `${name} was disciplined for ${reason} and transferred out of your unit.`,
                      `I filed a grievance against ${name} for ${reason}. ${person.g === "f" ? "She" : "He"} was transferred out.`,
                    );
                  } else if (chance(0.35)) {
                    job.perf = clamp(job.perf - 8);
                    return note(
                      "Backfired",
                      `The investigation cleared ${name}, and now your unit sees you as a snitch.`,
                      `I filed a grievance against ${name}, but it backfired.`,
                    );
                  } else {
                    note(
                      "Grievance filed",
                      `${name} received a formal reprimand for ${reason}.`,
                      `I filed a grievance against ${name} for ${reason}.`,
                    );
                    return;
                  }
                },
              ]),
            });
          } else {
            return notice("Report Misconduct", "There is nobody to report.", null, true);
          }
        }
        if (action === "retire" && military) {
          const years = job.tenure || 0;
          const left = Math.max(0, 20 - years);
          const pension = Math.round(years * 0.025 * job.pay);
          return jCard(
            left
              ? {
                  tag: "Military",
                  iconSrc: "occ/job-retire.png",
                  title: "Retirement",
                  close: true,
                  lead: `You are not currently eligible to retire from the ${job.c}.`,
                  rows: [
                    ["Years Served", years],
                    ["Years Until Eligible", left],
                  ],
                }
              : {
                  tag: "Military",
                  iconSrc: "occ/job-retire.png",
                  title: "Retirement",
                  close: true,
                  lead: `You are eligible to retire from the ${job.c}!`,
                  rows: [
                    ["Years Served", years],
                    ["Rank", job.t],
                    ["Retirement Pay", `${usd(pension)}/year`],
                  ],
                  choices: [
                    [
                      `Retire from the ${job.c}`,
                      () => {
                        const branch = job.c;
                        state.job = null;
                        state.retired = {
                          pension: pension,
                          emp: `the ${branch}`,
                        };
                        state.veteran = {
                          ...(state.veteran || {}),
                          branch: branch,
                          end: state.age,
                        };
                        renderAvatar();
                        note(
                          "Retired",
                          `You retired from the ${branch} after ${years} years of service. Your retirement pay is ${usd(pension)} a year.`,
                          `I retired from the ${branch} after ${years} years of service.`,
                        );
                      },
                      "green",
                    ],
                  ],
                },
          );
        }
        if (action === "hr") {
          const team = (job.coworkers || []).slice(0, 5);
          if (team.length) {
            return jCard({
              tag: "Job",
              iconSrc: "occ/job-hr.png",
              title: "Human Resources",
              close: true,
              lead: "Who would you like to report to HR?",
              choices: team.map((person) => [
                `${person.first} ${person.last}`,
                () => {
                  const reasons = [
                    "stealing office supplies",
                    `sleeping at ${person.g === "f" ? "her" : "his"} desk`,
                    "microwaving fish in the break room",
                    "harassing coworkers",
                    "taking credit for my work",
                    "showing up late every day",
                  ];
                  const reason = pickR(reasons);
                  person.rel = clamp(person.rel - rint(15, 30));
                  if (chance(0.35)) {
                    job.coworkers.splice(job.coworkers.indexOf(person), 1);
                    return note(
                      "Reported",
                      `HR investigated ${person.first} for ${reason.replace("my work", "your work")} and fired ${person.g === "f" ? "her" : "him"}!`,
                      `I reported my coworker, ${person.first}, to HR for ${reason}. ${person.g === "f" ? "She" : "He"} was fired.`,
                    );
                  } else if (chance(0.3)) {
                    job.perf = clamp(job.perf - 8);
                    return note(
                      "Backfired",
                      `HR found nothing on ${person.first}, and now your boss thinks you're a snitch.`,
                      `I reported ${person.first} to HR, but it backfired on me.`,
                    );
                  } else {
                    note(
                      "Reported",
                      `HR gave ${person.first} a written warning for ${reason.replace("my work", "your work")}.`,
                      `I reported my coworker, ${person.first}, to HR for ${reason}.`,
                    );
                    return;
                  }
                },
              ]),
            });
          } else {
            return notice("Human Resources", "There is nobody at work to report.", null, true);
          }
        }
        if (action === "sf") {
          return openSpecialForces();
        }
        if (action === "war") {
          return openWar();
        }
        if (action === "mos") {
          if (job.mosAsked === state.age && job.mos) {
            return notice("Change MOS", "You already requested an MOS change this year.", null, true);
          } else {
            return mosCard(!!job.mos);
          }
        }
        if (action === "desert") {
          return iosConfirm("Desert", `Desert the ${job.c}? Desertion is a crime.`, () => {
            screen.classList.remove("open");
            deployResult("desert", [
              job.c === "Navy" || job.c === "Coast Guard" ? "your ship" : "your base",
              "",
            ]);
          });
        }
        if (action === "resign" && military) {
          return iosConfirm("Discharge", `Request a discharge from the ${job.c}?`, () => {
            const honorable = (job.tenure || 0) >= 4;
            const branch = job.c;
            state.job = null;
            state.veteran = {
              ...(state.veteran || {}),
              branch: branch,
              end: state.age,
            };
            renderAvatar();
            note(
              honorable ? "Honorable discharge" : "Discharged",
              honorable
                ? `You were honorably discharged from the ${branch}. Thank you for your service!`
                : `You were discharged from the ${branch} before finishing 4 years of service.`,
              `I was ${honorable ? "honorably " : ""}discharged from the ${branch}.`,
            );
          });
        }
        if (action === "resign") {
          return iosConfirm(
            "Resign",
            `Are you sure you want to resign from your job as ${/^[aeiou]/i.test(job.t) ? "an" : "a"} ${job.t} at ${job.emp}?`,
            () => {
              state.job = null;
              renderAvatar();
              note(
                "Resigned",
                `You resigned from your job as ${/^[aeiou]/i.test(job.t) ? "an" : "a"} ${job.t} at ${job.emp}.`,
                `I resigned from my job as ${/^[aeiou]/i.test(job.t) ? "an" : "a"} ${job.t} at ${job.emp}.`,
              );
            },
          );
        }
        if (action === "retire") {
          const years = job.tenure || 0;
          const left = Math.max(0, PENSION_YEARS - years);
          const pension = Math.round((job.pay * Math.min(0.7, years * 0.02 + 0.2)) / 100) * 100;
          const retire = (retired) => {
            state.job = null;
            state.retired = {
              pension: retired ? pension : 0,
              emp: job.emp,
            };
            renderAvatar();
            note(
              "Retired",
              retired
                ? `You retired from ${job.emp}! You will receive a pension of ${usd(pension)} a year.`
                : `You retired from ${job.emp}. You don't get a pension, but you're free!`,
              `I retired from my job at ${job.emp}${retired ? ` with a ${usd(pension)}/year pension` : ""}.`,
            );
          };
          return jCard(
            left
              ? {
                  tag: "Job",
                  iconSrc: "occ/job-retire.png",
                  title: "Retirement",
                  close: true,
                  lead: `You are not currently eligible for a pension from your employer, ${job.emp}.`,
                  rows: [
                    ["Years at Company", years],
                    ["Years Until Eligible", left],
                  ],
                  choices: state.age >= 60 ? [["Retire without a pension", () => retire(false)]] : [],
                }
              : {
                  tag: "Job",
                  iconSrc: "occ/job-retire.png",
                  title: "Retirement",
                  close: true,
                  lead: `You are eligible for a pension from your employer, ${job.emp}!`,
                  rows: [
                    ["Years at Company", years],
                    ["Yearly Pension", usd(pension)],
                  ],
                  choices: [["Retire", () => retire(true)]],
                },
          );
        }
        if (action === "work") {
          return workHarder();
        } else {
          return undefined;
        }
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 9. COWORKER SCREENS
// =================================================================================================

function openCoworkers() {
  const job = state.job;
  if (!job) {
    return openOccupation();
  }
  const military = !!MIL_RANKS[job.c];
  if (typeof job.boss == "string") {
    job.mailBoss = job.boss;
    job.boss = null;
  }
  if (!job.boss) {
    const gender = chance(0.5) ? "m" : "f";
    const age = RELIGIOUS_WORK.test(job.c || "") ? rint(60, 85) : rint(30, 60);
    const last = any(LAST);
    job.boss = {
      first: uname(gender),
      last: last,
      g: gender,
      age: age,
      look: randomLook(gender, age),
      rel: rint(military ? 5 : 35, 70),
      role: military ? "Commanding Officer" : "Supervisor",
    };
    if (job.mailBoss) {
      const [first, ...rest] = job.mailBoss.split(" ");
      job.boss.first = first;
      if (rest.length) {
        job.boss.last = rest.join(" ");
      }
    }
    if (military) {
      job.boss.title = `${MIL_RANKS[job.c][1][Math.min(MIL_RANKS[job.c][1].length - 1, (milOfficer(job) ? job.rank : 1) + 2)]} ${last}`;
    }
  }
  sTitle.textContent = military ? job.c.toUpperCase() : job.emp.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openJobScreen;
  const row = (person, key) =>
    `<div class="row" data-cw="${key}"><i class="face" data-cwf="${key}"></i><div class="t"><b>${person.title || person.first + " " + person.last} <em>(${person.role})</em></b>${sBar("Relationship", person.rel)}</div>${military ? CHEV : ""}</div>`;
  sList.innerHTML =
    row(job.boss, "boss") +
    '<div class="sec">Team</div>' +
    job.coworkers.map((person, index) => row(person, index)).join("");
  sList.querySelectorAll("i.face").forEach((face) => {
    const person = (index = face.dataset.cwf) === "boss" ? job.boss : job.coworkers[+index];
    var index;
    face.replaceWith(
      npcFace(
        person.look,
        person.g,
        person.age,
        person.rel < 25 ? "sad" : person.rel < 40 ? "angry" : "happy",
        "face",
      ),
    );
  });
  sList.querySelectorAll("[data-cw]").forEach((el) => (el.onclick = () => openCoworkerPerson(el.dataset.cw)));
  sList.scrollTop = 0;
}
function openCoworkerPerson(key) {
  const job = state.job;
  if (!job) {
    return openOccupation();
  }
  const person = key === "boss" ? job.boss : job.coworkers[+key];
  if (!person) {
    return openCoworkers();
  }
  const female = person.g === "f";
  const pronoun = female ? "her" : "him";
  const subject = female ? "She" : "He";
  const name = person.title || `${person.first} ${person.last}`;
  const again = () => openCoworkerPerson(key);
  person.looks ??= rint(5, 100);
  person.smarts ??= rint(5, 100);
  person.sexuality ??= chance(0.85) ? "Straight" : pickR(["Gay", "Bisexual"]);
  sTitle.textContent = "CO-WORKER";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openCoworkers;
  const row = (rowKey, icon, title, sub) =>
    `<div class="row sm" data-a="${rowKey}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${DOTS}</div>`;
  sList.innerHTML = `<div class="row" data-a="prof"><i class="face" id="cwpFace"></i><div class="t"><b>${name}</b>${sBar("Relationship", person.rel)}</div>${DOTS}</div>\n       <div class="row sm" data-a="edit"><img src="school/ui-edit.png"><div class="t"><b>Edit</b><span>Edit ${pronoun}</span></div>${GOD_SEAL}</div>\n       <div class="sec">Activities</div>${row("askout", "occ/cw-askout.png", "Ask Out", `Ask ${pronoun} out`)}${row("befriend", "school/ui-befriend.png", "Befriend", `Befriend ${pronoun}`)}${row("compliment", "school/ui-compliment.png", "Compliment", `Pay ${pronoun} a compliment`)}${row("talk", "school/ui-talk.png", "Conversation", `Have a conversation with ${pronoun}`)}${row("deal", "school/ui-deal.png", "Deal", `Sell something to ${pronoun}`)}${row("gift", "school/ui-gift.png", "Gift", `Give ${pronoun} a gift`)}${row("hookup", "occ/cw-hookup.png", "Hook Up", `Hook up with ${pronoun}`)}${row("insult", "school/ui-insult.png", "Insult", `Insult ${pronoun}`)}${row("prank", "school/ui-actup.png", "Prank", `Prank ${pronoun}`)}${row("rumor", "school/ui-disrespect.png", "Rumor", `Start a rumor about ${pronoun}`)}${row("time", "rel/time.png", "Spend Time", `Spend time with ${pronoun}`)}${switchRow(pronoun)}`;
  document
    .getElementById("cwpFace")
    .replaceWith(Object.assign(npcFace(person.look, person.g, person.age, moodOf(person.rel), "face"), {}));
  sList.scrollTop = 0;
  const options = {
    role: person.role === "Supervisor" ? "Supervisor" : "Co-Worker",
    name: name,
    g: person.g,
    age: person.age,
  };
  const note = (title, body, after) => {
    if (after) {
      say(after);
    }
    screen.classList.remove("open");
    renderStats();
    notice(title, body, null, true);
  };
  sList.querySelectorAll("[data-a]").forEach(
    (el) =>
      (el.onclick = () => {
        const action = el.dataset.a;
        if (action === "edit") {
          return godEdit(
            person,
            {
              role: options.role,
              age: person.age,
              g: person.g,
            },
            again,
          );
        }
        if (action === "switch") {
          return confirmSwitch(person, person.age);
        }
        if (action === "prof") {
          const cell = (label, value) =>
            `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`;
          const bar = (label, value) =>
            `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i>`;
          ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n          <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${name}</span><span class="kind">${options.role}</span></div>\n          <h4><img src="act/profile.png"><span>Profile</span></h4>\n          <table><tbody>${cell("Name", name)}${cell("Job", person.role)}${cell("Gender", female ? "Female" : "Male")}${cell("Age", person.age)}${cell("Sexuality", person.sexuality)}</tbody></table>\n          <div class="ev-bars">${bar("Relationship", person.rel)}${bar("Looks", person.looks)}${bar("Smarts", person.smarts)}</div>`;
          ev.querySelector(".ev-av").replaceWith(
            npcFace(person.look, person.g, person.age, moodOf(person.rel), "ev-av"),
          );
          ev.style.overflow = "visible";
          document.getElementById("propX").onclick = () => {
            evWrap.classList.remove("open");
            ev.style.overflow = "";
          };
          return evWrap.classList.add("open");
        }
        if (["compliment", "talk", "deal", "gift", "insult", "time"].includes(action)) {
          return parentAction(person, action, again, options);
        }
        if (action === "befriend") {
          if ((!window.SYNDROME || !SYNDROME.shun()) && person.rel >= 40 && chance(0.45 + person.rel / 200)) {
            person.rel = clamp(person.rel + 10);
            addFriend(
              {
                first: person.first,
                last: person.last,
                g: person.g,
                look: person.look,
                age: person.age,
              },
              person.rel,
            );
            return note(
              "New Friend",
              `You are now friends with your co-worker, ${name}!`,
              `${name} agreed to be my friend!`,
            );
          } else {
            person.rel = clamp(person.rel - 5);
            return note(
              "Rejected",
              `${name} doesn't want to be your friend.`,
              `My co-worker, ${name}, didn't want to be my friend.`,
            );
          }
        }
        if (action === "askout" || action === "hookup") {
          if (!canDate(person.age)) {
            return note(
              "Not appropriate",
              `${name} is ${person.age < 18 ? "a minor" : state.age < 18 ? "an adult" : "not someone you can date"}. That's not happening.`,
            );
          }
          if (
            (person.sexuality === "Straight" && person.g !== "f") ||
            !(person.rel >= (action === "hookup" ? 30 : 45)) ||
            !chance(
              romanceOdds(person, {
                base: action === "hookup" ? 0.5 : 0.55,
                rel: person.rel,
              }),
            )
          ) {
            person.rel = clamp(person.rel - rint(5, 12));
            if (chance(0.2)) {
              job.perf = clamp(job.perf - 5);
            }
            return note(
              "Rejected",
              `${name} turned you down. Things are a little awkward at work now.`,
              `I ${action === "hookup" ? "tried to hook up with" : "asked out"} my co-worker, ${name}, but ${female ? "she" : "he"} said no.`,
            );
          }
          if (action === "hookup") {
            person.rel = clamp(person.rel + rint(3, 8));
            state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 9));
            hookupSound();
            state.notVirgin = true;
            return note(
              "Office romance",
              `You hooked up with your co-worker, ${name}. Don't let HR find out!`,
              `I hooked up with my co-worker, ${name}.`,
            );
          }
          const lover = makeLover({
            g: person.g,
            ages: [person.age, person.age],
          });
          Object.assign(lover, {
            first: person.first,
            last: person.last,
            look: person.look,
            ageOffset: person.age - state.age,
            rel: clamp(person.rel + 10),
            sexuality: person.sexuality,
          });
          const result = addLover(lover);
          state.stats.Happiness = clamp(state.stats.Happiness + rint(5, 10));
          return note(
            "Office romance",
            `${name} said yes! You are now dating your co-worker.${result}`,
            `I asked out my co-worker, ${name}, and ${female ? "she" : "he"} said yes!`,
          );
        }
        if (action === "prank") {
          const prank = pickR([
            "taped a photo of a celebrity over their family photo",
            "filled their desk drawer with packing peanuts",
            'put a "Kick Me" sign on their back',
            "swapped their sugar for salt",
            "wrapped their whole desk in tin foil",
            "set their computer language to Klingon",
          ]).replace(/their/g, female ? "her" : "his");
          if (chance(0.55)) {
            person.rel = clamp(person.rel + 3);
            state.stats.Happiness = clamp(state.stats.Happiness + 4);
            return note(
              "Gotcha",
              `You ${prank}. ${subject} thought it was hilarious!`,
              `I pranked my co-worker, ${name}. I ${prank}.`,
            );
          } else {
            person.rel = clamp(person.rel - rint(8, 15));
            return note(
              "Not funny",
              `You ${prank}. ${subject} was NOT amused.`,
              `I pranked my co-worker, ${name}, and ${female ? "she" : "he"} was not amused.`,
            );
          }
        }
        if (action === "rumor") {
          const rumor = pickR([
            "is secretly dating the boss",
            "got fired from their last job for stealing",
            "cheats at the office fantasy league",
            "eats other people's lunches",
            "has a secret second family",
          ]).replace(/their/g, female ? "her" : "his");
          if (chance(0.3)) {
            person.rel = clamp(person.rel - rint(20, 35));
            job.perf = clamp(job.perf - 6);
            return note(
              "Busted",
              `${name} found out you started the rumor that ${female ? "she" : "he"} ${rumor}!`,
              `I started a rumor that my co-worker, ${name}, ${rumor}. ${subject} found out it was me.`,
            );
          } else {
            person.rel = clamp(person.rel - rint(3, 8));
            return note(
              "Rumor mill",
              `You told everyone at ${job.emp} that ${name} ${rumor}. The whole office is talking.`,
              `I started a rumor that my co-worker, ${name}, ${rumor}.`,
            );
          }
        }
      }),
  );
}
function coworkerCard(person) {
  const pronoun = person.g === "m" ? "him" : "her";
  ev.innerHTML = `\n      <div class="jm-x" id="propX">${CARD_X}</div>\n      <div class="jm-tag">Coworker</div>\n      <div class="ev-face" id="cwFace"></div>\n      <h4><span>${person.first} ${person.last}</span></h4>\n      <table><tbody>\n        <tr><td><b>Role:</b> ${person.role}</td></tr><tr><td><b>Age:</b> ${person.age}</td></tr><tr><td><b>Gender:</b> ${person.g === "m" ? "Male" : "Female"}</td></tr>\n      </tbody></table>\n      <div class="ev-bars"><b>Relationship</b><i><u class="${person.rel < 50 ? "o" : ""}" style="width:${person.rel}%"></u></i></div>\n      <button class="jm-apply ev-btn" data-a="talk">Have a conversation</button>\n      <button class="jm-apply ev-btn" data-a="compliment">Compliment ${pronoun}</button>\n      <button class="jm-apply ev-btn" data-a="prank">Prank ${pronoun}</button>\n      <button class="jm-apply ev-btn" data-a="insult" style="background:#c62828">Insult ${pronoun}</button>`;
  document
    .getElementById("cwFace")
    .append(
      npcFace(
        person.look,
        person.g,
        person.age,
        person.rel < 25 ? "sad" : person.rel < 40 ? "angry" : "happy",
      ),
    );
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    openCoworkers();
  };
  ev.querySelectorAll("[data-a]").forEach(
    (el) =>
      (el.onclick = () => {
        const action = el.dataset.a;
        const first = person.first;
        let text;
        if (action === "talk") {
          person.rel = clamp(person.rel + rint(3, 8));
          text = `I had a nice conversation with my coworker, ${first}.`;
          chatNotice(`your coworker, ${first}`);
        }
        if (action === "compliment") {
          if (chance(0.75)) {
            person.rel = clamp(person.rel + rint(5, 10));
            text = `I complimented my coworker, ${first}. ${person.g === "m" ? "He" : "She"} loved it.`;
          } else {
            person.rel = clamp(person.rel - 3);
            text = `I complimented ${first}, but it came off as weird.`;
          }
        }
        if (action === "prank") {
          if (chance(0.55)) {
            person.rel = clamp(person.rel + 5);
            state.stats.Happiness = clamp(state.stats.Happiness + 4);
            text = `I pranked ${first}. We both laughed.`;
          } else {
            person.rel = clamp(person.rel - 10);
            text = `I pranked ${first} and ${person.g === "m" ? "he" : "she"} was NOT amused.`;
          }
        }
        if (action === "insult") {
          person.rel = clamp(person.rel - rint(10, 18));
          if (chance(0.25)) {
            state.stats.Health = clamp(state.stats.Health - 8);
            hurt();
            text = `I insulted ${first} and ${person.g === "m" ? "he" : "she"} punched me.`;
            const hit = {
              text: `You insulted your coworker, ${first}, and ${person.g === "m" ? "he" : "she"} ${any(["punched you in the face", "shoved you into the copy machine", "slapped you across the face"])}!`,
              dmg: rint(30, 60),
            };
            setTimeout(() => {
              evWrap.classList.remove("open");
              showHit(hit);
            }, 0);
          } else {
            text = `I insulted my coworker, ${first}.`;
          }
        }
        log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${text}</p>`);
        renderStats();
        coworkerCard(person);
      }),
  );
  evWrap.classList.add("open");
}
// =================================================================================================
// 10. WORK EVENTS
// =================================================================================================

const jobSlug = (job) =>
  job
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const careerKey = (job) => {
  const base = job && ((job.ladder && job.ladder[0] && job.ladder[0].t) || job.t);
  if (base && isOldEra()) {
    return `1800s:${base}`;
  } else {
    return base;
  }
};
const jobEvLoading = {};
function loadJobEvents(job) {
  const key = careerKey(job);
  if (!key || (window.JOB_EVENTS || {})[key] || jobEvLoading[key]) {
    return;
  }
  jobEvLoading[key] = true;
  const script = document.createElement("script");
  script.src = /^1800s:/.test(key)
    ? `jobevents/1800s/${jobSlug(key.slice(6))}.js?v=1`
    : `jobevents/${jobSlug(key)}.js?v=1`;
  document.head.append(script);
}
function careerEvents(job) {
  const key = careerKey(job);
  const list = (window.JOB_EVENTS || {})[key];
  if (list) {
    return list.map(
      (ev) =>
        (ev._k ||= {
          ...ev,
          key: `job:${key}:${ev.t}`,
          src: `jobev/${ev.s}.png`,
          i: "1f4bc",
        }),
    );
  } else {
    loadJobEvents(job);
    return [];
  }
}
function workEvent(event) {
  return {
    min: 0,
    max: 200,
    kind: "Work",
    make() {
      const job = state.job;
      let coworker = null;
      let other = null;
      if (event.p === "cw" && job.coworkers && job.coworkers.length) {
        coworker = any(job.coworkers);
        other = {
          first: coworker.first,
          g: coworker.g,
          age: coworker.age,
          look: coworker.look,
          full: `${coworker.first} ${coworker.last}`,
        };
      } else if (event.p) {
        const stranger = person(20, 60);
        other = {
          first: stranger.first,
          g: stranger.g,
          age: stranger.age,
          look: stranger.look,
          full: stranger.full,
        };
      }
      const pronoun = other && other.g === "f" ? "she" : "he";
      const fill = (text) =>
        text
          .replace(/\{emp\}/g, job.emp)
          .replace(/\{first\}/g, other ? other.first : "")
          .replace(/\{him\}/g, pronoun === "he" ? "him" : "her")
          .replace(/\{his\}/g, pronoun === "he" ? "his" : "her")
          .replace(/\{His\}/g, pronoun === "he" ? "His" : "Her")
          .replace(/\{himself\}/g, pronoun === "he" ? "himself" : "herself")
          .replace(/\{He\}/g, pronoun === "he" ? "He" : "She")
          .replace(/\{he\}/g, pronoun);
      this.kind = job.emp;
      const run = (fx, text) => {
        if ((fx = fx || {}).w) {
          job.perf = clamp(job.perf + fx.w);
        }
        if (fx.r && coworker) {
          coworker.rel = clamp(coworker.rel + fx.r);
        }
        if (fx.fire) {
          setTimeout(fireFromJob, 50);
        }
        return runFx(fx, fill(text));
      };
      return {
        who: other ? other.full : job.emp,
        av: event.i || "1f4bc",
        ...(event.src
          ? {
              iconSrc: event.src,
              avSrc: event.src,
            }
          : {
              icon: event.i,
            }),
        title: event.t,
        desc: fill(event.d),
        person: other
          ? {
              look: other.look,
              g: other.g,
              age: other.age,
            }
          : null,
        ...(coworker
          ? {
              bars: [["Relationship", coworker.rel]],
            }
          : {}),
        choices: event.c.map(([label, goodFx, goodText, base, badFx, badText]) => [
          fill(label),
          () =>
            afford(goodFx.m < 0 ? goodFx : badFx, () =>
              base == null ||
              chance(
                ROMANCE_ASK.test(label)
                  ? romanceOdds(coworker || {}, {
                      base: base,
                      rel: coworker ? coworker.rel : null,
                    })
                  : base,
              )
                ? run(goodFx, goodText)
                : run(badFx, badText),
            ),
        ]),
      };
    },
  };
}
// =================================================================================================
// 11. PLACEHOLDER SCREEN AND AGE-UP HOOKS
// =================================================================================================

function openPlaceholder(title) {
  syncProfile();
  sTitle.textContent = title.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  sList.innerHTML = '<div class="row"><div class="t"><b>Error</b><span>Error</span></div></div>';
  screen.classList.add("open");
}
setTimeout(() => {
  if (state.job) {
    loadJobEvents(state.job);
  }
}, 1500);
document.getElementById("ageBtn").addEventListener("click", () => {
  const job = state.job;
  if (state.dead || state.prison || !job || isMil() || !chance(0.4)) {
    return;
  }
  const available = careerEvents(job).filter((ev) => !evSeen()[ev.key]);
  if (available.length) {
    queueRoll(() => {
      if (state.job === job) {
        openEvent(workEvent(any(available)));
      }
    });
  }
});
document.getElementById("ageBtn").addEventListener("click", () => {
  const job = state.job;
  if (!job || state.dead || !job.ladder || isMil()) {
    return;
  }
  const missed = !job.worked;
  job.yrs++;
  job.tenure = (job.tenure || 0) + 1;
  job.worked = false;
  job.asked = false;
  const hours = job.hours ?? 40;
  if (hours !== 40) {
    job.perf = clamp(job.perf + Math.round((hours - 40) / 4));
    if (hours > 50) {
      state.stats.Happiness = clamp(state.stats.Happiness - rint(2, 5));
      state.stats.Health = clamp(state.stats.Health - rint(0, 3));
    }
  }
  if (hours === 0 && chance(0.6)) {
    setTimeout(fireFromJob, 50);
  } else {
    job.perf = clamp(job.perf + (missed ? -rint(4, 6) : rint(-6, 6) + (state.stats.Smarts > 60 ? 2 : 0)));
    if (job.perf < 13 && chance(0.35 + (13 - job.perf) * 0.05)) {
      setTimeout(() => whenClear(firedForPerformance), 400);
    } else if (nextRank() && job.yrs >= 2 && job.perf >= 65 && Math.random() < 0.2 + (job.perf - 65) / 100) {
      promote();
    }
  }
});
// =================================================================================================
// 12. PLAYER NAME AND FAMILY START
// =================================================================================================

let SURNAME = (PICK && PICK.last) || ulast();
state.first = (PICK && PICK.first) || uname(PG());
document.getElementById("pname").textContent = `${state.first} ${SURNAME}`;
state.parents = [
  {
    first: uname("m"),
    role: "Father",
    pron: "him",
    gender: "m",
    look: randomLook("m", 30),
    ageAtBirth: 29 + Math.floor(Math.random() * 12),
    rel: 85 + Math.floor(Math.random() * 15),
  },
  {
    first: uname("f"),
    role: "Mother",
    pron: "her",
    gender: "f",
    look: randomLook("f", 30),
    ageAtBirth: 24 + Math.floor(Math.random() * 12),
    rel: 85 + Math.floor(Math.random() * 15),
  },
];
if (isOldEra()) {
  const roll = Math.random();
  state.famClass =
    PICK && (PICK.money >= 1000000 || PICK.famous || PICK.royal)
      ? "rich"
      : roll < 0.55
        ? "poor"
        : roll < 0.9
          ? "middle"
          : "rich";
  state.respect =
    {
      poor: 20,
      middle: 40,
      rich: 60,
    }[state.famClass] + Math.floor(Math.random() * 16);
  const firstRow = log.firstElementChild;
  const news = firstRow.querySelector(".news");
  (news || firstRow).insertAdjacentHTML(
    news ? "beforebegin" : "beforeend",
    `<p>${
      {
        poor: "My family is poor. My parents work long hours for very little.",
        middle: "My family gets by on an honest trade.",
        rich: "I was born into a wealthy family.",
      }[state.famClass]
    }</p>`,
  );
}
// =================================================================================================
// 13. ROW HELPERS
// =================================================================================================

const relBar = (value) =>
  `<div class="rel">Relationship <i><u style="width:${Math.max(value, 2)}%;background:${barCol(value)}"></u></i></div>`;
const deadRow = (name, role, person) => {
  const ago = state.age - person.diedAt;
  return `<div class="row sm locked dead"><img src="ui/skull-and-bones.png" alt=""><div class="t"><b>${name} <em>(${role})</em></b><span>Died ${ago === 0 ? "this year" : ago === 1 ? "1 year ago" : `${ago} years ago`}</span></div></div>`;
};
// =================================================================================================
// 14. NAVIGATION HELPERS
// =================================================================================================
function snapNav() {
  if (!screen.classList.contains("open")) {
    return null;
  }
  const copy = sList.cloneNode(true);
  const screenBox = screen.getBoundingClientRect();
  const listBox = sList.getBoundingClientRect();
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  sList.querySelectorAll("canvas").forEach((img, index) => {
    const canvas = copy.querySelectorAll("canvas")[index];
    if (canvas) {
      canvas.getContext("2d").drawImage(img, 0, 0);
    }
  });
  return {
    ghost: copy,
    title: sTitle.textContent,
    top: listBox.top - screenBox.top,
    height: listBox.height,
    scroll: sList.scrollTop,
  };
}
function navWatch(el, dir) {
  let current = null;
  el.addEventListener(
    "click",
    () => {
      current = snapNav();
    },
    true,
  );
  el.addEventListener("click", () => {
    if (current && screen.classList.contains("open") && sTitle.textContent !== current.title) {
      playNav(current, dir);
    }
    current = null;
  });
}
function playNav(snap, delta) {
  playNav.end?.();
  const ghost = snap.ghost;
  Object.assign(ghost.style, {
    position: "absolute",
    left: 0,
    right: 0,
    top: snap.top + "px",
    height: snap.height + "px",
    pointerEvents: "none",
    zIndex: delta > 0 ? 0 : 2,
    background: getComputedStyle(screen).backgroundColor,
    boxShadow: delta > 0 ? "" : "-6px 0 14px rgba(0,0,0,.18)",
  });
  screen.appendChild(ghost);
  ghost.scrollTop = snap.scroll;
  Object.assign(sList.style, {
    position: "relative",
    zIndex: 1,
    background: getComputedStyle(screen).backgroundColor,
  });
  const timing = {
    duration: 300,
    easing: "cubic-bezier(.22,.8,.3,1)",
  };
  // the ghost (the old screen) keeps its end position: without this it snaps back over the new screen when its
  // slide ends, and stays there until done() runs, which shows as a flash of the old screen when going back
  const ghostTiming = { ...timing, fill: "forwards" };
  const frames = [];
  if (delta > 0) {
    frames.push(
      ghost.animate(
        [
          {
            transform: "translateX(0)",
          },
          {
            transform: "translateX(-30%)",
          },
        ],
        ghostTiming,
      ),
    );
    frames.push(
      sList.animate(
        [
          {
            transform: "translateX(100%)",
            boxShadow: "-6px 0 14px rgba(0,0,0,.18)",
          },
          {
            transform: "translateX(0)",
            boxShadow: "-6px 0 14px rgba(0,0,0,0)",
          },
        ],
        timing,
      ),
    );
  } else {
    frames.push(
      ghost.animate(
        [
          {
            transform: "translateX(0)",
          },
          {
            transform: "translateX(100%)",
          },
        ],
        ghostTiming,
      ),
    );
    frames.push(
      sList.animate(
        [
          {
            transform: "translateX(-30%)",
          },
          {
            transform: "translateX(0)",
          },
        ],
        timing,
      ),
    );
  }
  frames.push(
    sTitle.animate(
      [
        {
          opacity: 0,
        },
        {
          opacity: 1,
        },
      ],
      {
        duration: 250,
      },
    ),
  );
  let cleaned = false;
  const done = () => {
    if (cleaned) return; // runs once: finishing the animations below fires onfinish again
    cleaned = true;
    clearTimeout(timer);
    if (playNav.end === done) playNav.end = null;
    frames.forEach((anim) => {
      try {
        anim.finish();
      } catch {}
    });
    ghost.remove();
    sList.style.background = "";
  };
  // clean up the moment the slide ends; the timer is only a fallback if the finish event never comes
  frames[0].onfinish = done;
  const timer = setTimeout(done, 400);
  playNav.end = done;
}
