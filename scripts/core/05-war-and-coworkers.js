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
  const country = (COUNTRIES[state.country] || [L("WAR_AND_YOUR_COUNTRY")])[0];
  if (job.warYear === state.age) {
    return notice(FL_I18N.L("MY_JOB_WAR"), L("WAR_AND_YOU_VE_ALREADY_SERVED_A"), null, true);
  }
  const wars = activeWars();
  if (!wars.length) {
    return notice(
      L("WAR_AND_NO_ACTIVE_WARS"),
      `${FL_I18N.L("WAR_AND_ISN_T_FIGHTING_ANY_WARS", { COUNTRY: country, YEAR: year })}<br><br>${FL_I18N.L("WAR_AND_CHECK_BACK_IN_ANOTHER_YEAR")}`,
      null,
      true,
    );
  }
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: "mil/x-fire.png",
    title: L("WAR_AND_ACTIVE_CONFLICTS", { YEAR: year }),
    close: true,
    lead: L("WAR_AND_THESE_ARE_THE_CONFLICTS_IS", { COUNTRY: country }),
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
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: warIcon(war),
    title: warOp(war),
    close: () => openWar(),
    lead: `${war.desc}${war.volunteer ? "" : "<br><br>" + (elapsed === 0 ? L("WAR_AND_THIS_CONFLICT_STARTED_THIS_YEAR") : L("WAR_AND_THIS_HAS_BEEN_GOING_ON", { ELAPSED: elapsed, VALUE: elapsed > 1 ? "s" : "" }))}`,
    rows: [
      [FL_I18N.L("WAR_AND_CONFLICT"), war.name],
      [FL_I18N.L("WAR_AND_WHERE"), war.place],
      [FL_I18N.L("WAR_AND_FIGHTING"), warFoe(war)],
      [L("WAR_AND_YOUR_ROLE"), war.peace ? L("WAR_AND_UN_PEACEKEEPER") : war.role],
      [FL_I18N.L("WAR_AND_YEARS"), `${range[0]}–${ongoing ? "ongoing" : range[1]}`],
      [FL_I18N.L("KID_EVENTS_DANGER"), warDanger(war.risk)],
    ],
    choices: [
      [
        war.peace ? L("WAR_AND_DEPLOY_AS_A_PEACEKEEPER") : war.volunteer ? L("WAR_AND_VOLUNTEER_TO_FIGHT") : FL_I18N.L("MILEV_PARARESCUE_DEPLOY"),
        () => {
          job.warYear = state.age;
          screen.classList.remove("open");
          warCampaign([warOp(war), war.place, war.flag || "x", war.risk, war]);
        },
      ],
      [FL_I18N.L("WAR_AND_BACK"), () => setTimeout(openWar, 60)],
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
  say(L("WAR_AND_I_VOLUNTEERED_FOR_A_COMBAT", { YEAR: year, WAR_NAME: warName }));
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
            L("WAR_AND_YOUR_ACTIONS_TURNED_THE_FIGHT"),
            L("WAR_AND_THE_ENEMY_RETREATED"),
            L("WAR_AND_YOU_COMPLETED_THE_OBJECTIVE"),
          ]),
          f: pickR([L("WAR_AND_THE_ENEMY_HELD_THEIR_GROUND"), L("WAR_AND_YOUR_UNIT_HAD_TO_FALL"), L("WAR_AND_THE_MISSION_FAILED")]),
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
        [0, 140, 330, 520].forEach((delay) => setTimeout(() => crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT")), delay));
      } else if (sound === "boom") {
        crimeSnd("MineExplosion");
      }
    };
    playSound(event.snd);
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: flag === "x" ? "mil/x-fire.png" : `flags/${flag}.png`,
      title: `${event.t} (${fight.k}/${fight.battles})`,
      surprise: true,
      lead: `${warName} · ${year}${foe ? ` · vs ${warFoe(foe)}` : ""}<br><br>${fill(event.d)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
            say(L("WAR_AND_I_WAS_KILLED_IN", { YEAR: year, CAUSE: event.cause }));
            return setTimeout(() => die(`${event.cause} in ${year}`), 300);
          } else if (chance(Math.min(0.9, damage * scale))) {
            if (chance(special ? 0.12 : 0.18)) {
              say(L("WAR_AND_I_WAS_KILLED_IN_ACTION", { YEAR: year }));
              return setTimeout(() => die(L("WAR_AND_BEING_KILLED_IN_ACTION_IN", { YEAR: year })), 300);
            } else {
              fight.wounded = true;
              hurt();
              stats.Health = clamp(stats.Health - rint(15, 40));
              stats.Happiness = clamp(stats.Happiness - rint(5, 15));
              renderStats();
              say(L("WAR_AND_I_WAS_WOUNDED_IN_ACTION", { YEAR: year }));
              return notice(
                L("MY_JOB_WOUNDED_IN_ACTION"),
                `${fill(hit ? choice.w : choice.f)}<br><br>${FL_I18N.L("WAR_AND_YOU_WERE_WOUNDED_IN_THE")}`,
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
            notice(hit ? FL_I18N.L("WAR_AND_SURVIVED") : FL_I18N.L("WAR_AND_SETBACK"), fill(hit ? choice.w : choice.f), () =>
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
      lines.push(L("WAR_AND_PURPLE_HEART"));
    }
    if (fight.won === fight.battles && valor >= 2.7 && fight.wounded && chance(0.08)) {
      lines.push(L("MILEV_GENERAL_MEDAL_OF_HONOR"));
    } else if (fight.won === fight.battles && valor >= 2.4 && chance(0.35)) {
      lines.push(chance(0.3) ? L("MILEV_GREENBERETS_DISTINGUISHED_SERVICE_CROSS") : L("MILEV_GREENBERETS_SILVER_STAR"));
    } else if (valor >= 1.8 && fight.won >= 2 && chance(0.6)) {
      lines.push(L("MILEV_GENERAL_BRONZE_STAR"));
    } else if (fight.won) {
      lines.push(branchMedal(L("WAR_AND_ACHIEVEMENT_MEDAL"), job.c));
    }
    lines.forEach((medal) =>
      awardMedal(medal, {
        where: year,
        why: medal === "Purple Heart" ? L("WAR_AND_WOUNDS_RECEIVED_IN_ACTION") : L("WAR_AND_VALOR_IN_COMBAT"),
        op: warName,
      }),
    );
    job.perf = clamp(job.perf + fight.won * 3);
    job.tours = (job.tours || 0) + 1;
    crimeSnd("BugleSuccess");
    say(L("WAR_AND_I_CAME_HOME_FROM", { WAR_NAME: warName, VALUE: lines.length ? FL_I18N.L("WAR_AND_WITH_THE", { JOIN: lines.join(FL_I18N.L("WAR_AND_AND_THE")) }) : "" }));
    const nextAward = (index) => {
      if (index >= lines.length) {
        return;
      }
      const medalName = lines[index];
      setTimeout(
        () =>
          jCard({
            tag: FL_I18N.L("WAR_AND_AWARD"),
            iconSrc: "mil/x-flag-us.png",
            title: medalName,
            lead: `${FL_I18N.L("WAR_AND_YOU_HAVE_BEEN_AWARDED_THE", { L: medalName === "Purple Heart" ? L("WAR_AND_FOR_WOUNDS_RECEIVED_IN_ACTION", { YEAR: year }) : L("WAR_AND_FOR_DURING", { VALUE: medalName === "Medal of Honor" ? L("WAR_AND_CONSPICUOUS_GALLANTRY_ABOVE_AND_BEYOND") : "heroism", WAR_NAME: warName }), MEDAL_NAME: medalName })}<div class="award-img"><img src="mil/${MEDALS[medalName][0]}.png" alt=""></div>`,
            ok: () => nextAward(index + 1),
          }),
        300,
      );
    };
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: `flags/${flag}.png`,
      title: L("WAR_AND_TOUR_COMPLETE"),
      lead: L("WAR_AND_YOUR_TOUR_IN_FOR_IS", { YEAR: year, WAR_NAME: warName, VALUE: lines.length ? `<div class="award-row">${lines.map((medal) => `<img src="mil/${MEDALS[medal][0]}.png" alt="" title="${medal}">`).join("")}</div>` : "" }),
      rows: [
        [L("WAR_AND_BATTLES_SURVIVED"), `${fight.k}/${fight.battles}`],
        [L("WAR_AND_BATTLES_WON"), `${fight.won}/${fight.battles}`],
        [FL_I18N.L("WAR_AND_WOUNDED"), fight.wounded ? FL_I18N.L("WAR_AND_YES") : L("WAR_AND_NO")],
        [FL_I18N.L("WAR_AND_AWARDS"), lines.length ? lines.join(", ") : FL_I18N.L("JOBS_NONE")],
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
      ? L("MILEV_GENERAL_ARMY_COMMENDATION_MEDAL")
      : branch === "Air Force"
        ? L("MILEV_PARARESCUE_AIR_FORCE_ACHIEVEMENT_MEDAL")
        : L("MILEV_GENERAL_NAVY_MARINE_ACHIEVEMENT_MEDAL")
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
  const boss = job.boss ? job.boss.title || `${job.boss.first} ${job.boss.last}` : L("WAR_AND_YOUR_COMMANDING_OFFICER");
  const fill = (text) =>
    (text || "")
      .replace(/\{name\}/g, document.getElementById("pname").textContent)
      .replace(/\{rank\}/g, job.t)
      .replace(/\{unit\}/g, job.sf || `the ${job.c}`)
      .replace(/\{branch\}/g, job.c)
      .replace(/\{country\}/g, pickR(MIL_COUNTRIES)[0])
      .replace(/\{buddy\}/g, buddy ? buddy.title || buddy.first : L("WAR_AND_YOUR_BUDDY"))
      .replace(/\{co\}/g, boss);
  const show = (fx, text, title) => {
    fx = fx || {};
    const stats = state.stats;
    for (const [key, label] of [
      ["h", FL_I18N.L("LIFE_EVENTS_HAPPINESS")],
      ["he", FL_I18N.L("KID_EVENTS_HEALTH")],
      ["sm", FL_I18N.L("LIFE_EVENTS_SMARTS")],
      ["lk", FL_I18N.L("LIFE_EVENTS_LOOKS")],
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
      awardMedal(L("WAR_AND_PURPLE_HEART"), {
        why: L("WAR_AND_WOUNDS_RECEIVED_IN_ACTION"),
      });
      notes.push(L("WAR_AND_YOU_WERE_AWARDED_THE_PURPLE"));
      changes.push(MEDALS["Purple Heart"][0]);
    }
    if (fx.medal) {
      const medal = branchMedal(fx.medal, job.c);
      awardMedal(medal, {
        why: event.t.toLowerCase(),
      });
      notes.push(L("WAR_AND_YOU_WERE_AWARDED_THE", { MEDAL: medal }));
      changes.push(MEDALS[medal][0]);
    }
    if (fx.njp) {
      job.perf = clamp(job.perf - 10);
      state.money = Math.max(0, state.money - Math.round(job.pay / 24));
      notes.push(L("WAR_AND_YOU_RECEIVED_AN_ARTICLE_15"));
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
      return setTimeout(() => die(fx.cause || L("WAR_AND_COMBAT_INJURIES")), 300);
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
          say(L("WAR_AND_I_WAS_DROPPED_FROM_THE", { UNIT: unit }));
          return notice(
            FL_I18N.L("WAR_AND_DROPPED"),
            L("WAR_AND_YOU_ARE_NO_LONGER_PART", { UNIT: unit, C: job.c }),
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
            FL_I18N.L("WAR_AND_DISCHARGE", { VALUE: fx.discharge[0].toUpperCase() + fx.discharge.slice(1) }),
            L("WAR_AND_YOU_RECEIVED_DISCHARGE_FROM_THE", { VALUE: fx.discharge === "honorable" ? "an" : "a", DISCHARGE: fx.discharge, BRANCH: branch }),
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
          say(L("WAR_AND_I_WAS_DEMOTED_TO", { T: job.t }));
          return notice(FL_I18N.L("WAR_AND_DEMOTED"), L("WAR_AND_YOU_WERE_REDUCED_IN_RANK", { T: job.t }));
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
    tag: job.sf || FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: `mil/${MEV_ICON[event.i] || "x-combat-helmet"}.png`,
    title: fill(event.t),
    surprise: true,
    lead: fill(event.d),
    choices: event.c.map((choice) => [
      fill(choice.l),
      () => {
        if (choice.p == null || chance(choice.p)) {
          show(choice.w, choice.wt || L("WAR_AND_YOU_MADE_IT_THROUGH"), fill(event.t));
        } else {
          show(choice.f, choice.ft || L("WAR_AND_IT_WENT_BADLY"), fill(event.t));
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
      tag: FL_I18N.L("WAR_AND_MEDAL"),
      iconSrc: `mil/${medal.ico}.png`,
      title: FL_I18N.L("MY_JOB_VETERAN"),
      close: true,
      lead: L("WAR_AND_YOU_SERVED_YOUR_COUNTRY_IN", { BRANCH: medal.branch, YEAR: medal.year }),
      rows: [
        [FL_I18N.L("WAR_AND_BRANCH"), medal.branch],
        [FL_I18N.L("WAR_AND_EARNED"), FL_I18N.L("WAR_AND_AGE_2", { YEAR: medal.year, AGE: medal.age })],
      ],
      choices: [[L("WAR_AND_WEAR_IT_WITH_PRIDE"), () => {}]],
    });
  }
  if (medal.name === "Medal of Honor") {
    return jCard({
      tag: FL_I18N.L("WAR_AND_MEDAL"),
      iconSrc: `mil/${medal.ico}.png`,
      title: medal.name,
      close: true,
      lead: L("WAR_AND_YOU_EARNED_THE_NATION_S", { YEAR: medal.year, VALUE: medal.where ? ` in ${medal.where}` : "" }),
      rows: [
        [FL_I18N.L("WAR_AND_BRANCH"), medal.branch],
        [FL_I18N.L("WAR_AND_EARNED"), FL_I18N.L("WAR_AND_AGE_2", { YEAR: medal.year, AGE: medal.age })],
        [L("WAR_AND_ESTIMATED_VALUE"), L("WAR_AND_ILLEGAL_TO_SELL", { USD: usd(medal.value) })],
      ],
      choices: [
        [
          L("WAR_AND_SELL_IT_ON_THE_BLACK"),
          () => {
            screen.classList.remove("open");
            say(L("WAR_AND_I_TRIED_TO_SELL_MY"));
            if (chance(0.55)) {
              return arrest(L("WAR_AND_SELLING_A_MEDAL_OF_HONOR"));
            }
            const price = Math.round((medal.value * (0.25 + Math.random() * 0.2)) / 1000) * 1000;
            state.medals.splice(state.medals.indexOf(medal), 1);
            state.money += price;
            renderStats();
            chaChing();
            say(L("WAR_AND_I_SOLD_MY_MEDAL_OF", { USD: usd(price) }));
            notice(
              L("WAR_AND_DONE_DEAL"),
              L("WAR_AND_A_SHADY_PRIVATE_COLLECTOR_PAID", { USD: usd(price) }),
            );
          },
        ],
      ],
    });
  }
  const lead = L("WAR_AND_YOU_EARNED_THIS_IN_IN", { NAME: medal.name, YEAR: medal.year, VALUE: medal.rank ? ` as ${/^[AEIOU]/.test(medal.rank) ? "an" : "a"} ${medal.rank}` : "", BRANCH: medal.branch, VALUE_2: medal.where ? L("WAR_AND_AFTER_CLEARING_A_MINEFIELD_IN", { WHERE: medal.where }) : "", VALUE_3: medal.why ? L("WAR_AND_FOR_YOUR", { WHY: medal.why }) : "" });
  const sell = (price, how, text) => {
    state.medals.splice(state.medals.indexOf(medal), 1);
    state.money += price;
    renderStats();
    chaChing();
    say(text);
    screen.classList.remove("open");
    notice(L("WAR_AND_DONE_DEAL"), L("WAR_AND_YOU_SOLD_YOUR_FOR", { NAME: medal.name, HOW: how, USD: usd(price) }));
  };
  jCard({
    tag: FL_I18N.L("WAR_AND_MEDAL"),
    iconSrc: `mil/${medal.ico}.png`,
    title: medal.name,
    close: true,
    lead: lead,
    rows: [
      [FL_I18N.L("WAR_AND_BRANCH"), medal.branch],
      [FL_I18N.L("WAR_AND_EARNED"), FL_I18N.L("WAR_AND_AGE_2", { YEAR: medal.year, AGE: medal.age })],
      ...(medal.where ? [[FL_I18N.L("MY_JOB_DEPLOYMENT"), medal.where]] : []),
      [L("WAR_AND_ESTIMATED_VALUE"), usd(medal.value)],
    ],
    choices: [
      [
        L("WAR_AND_SELL_IT_TO_A_PAWN"),
        () => {
          const price = Math.round((medal.value * (0.3 + Math.random() * 0.3)) / 10) * 10;
          sell(price, L("WAR_AND_TO_A_PAWN_BROKER"), L("WAR_AND_I_SOLD_MY_TO_A", { NAME: medal.name, USD: usd(price) }));
        },
      ],
      [L("WAR_AND_SELL_IT_ON_EBAY"), () => setTimeout(() => ebayMedal(medal, sell), 50)],
    ],
  });
}
function ebayMedal(medal, sell) {
  const options = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5].map(
    (mult) => Math.round((medal.value * mult) / 10) * 10,
  );
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("WAR_AND_MEDAL")}</div>
      <h4><img src="mil/${medal.ico}.png" alt=""><span>${medal.name}</span></h4>
      <div class="lead">${FL_I18N.L("WAR_AND_LIST_YOUR_ON_EBAY_TODAY", { NAME: medal.name })}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("WAR_AND_EARNED_2")}</b> ${medal.year}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_ESTIMATED_VALUE_2")}</b> ${usd(medal.value)}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("WAR_AND_PICK_YOUR_LIST_PRICE")}</label>
      <div class="hr-sel"><select id="mdList">${options.map((price) => `<option value="${price}"${price === options[3] ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="mdGo">${FL_I18N.L("WAR_AND_POST_IT_ON_EBAY")}</button></div>`;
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
      L("WAR_AND_A_MILITARY_COLLECTOR"),
      L("WAR_AND_A_HISTORY_TEACHER"),
      L("WAR_AND_A_WAR_MUSEUM_CURATOR"),
      L("WAR_AND_A_FELLOW_VETERAN"),
      L("WAR_AND_AN_ANTIQUES_DEALER"),
      L("WAR_AND_A_MOVIE_PROP_BUYER"),
    ]);
    close();
    screen.classList.remove("open");
    say(L("WAR_AND_I_LISTED_MY_ON_EBAY", { NAME: medal.name, USD: usd(offer) }));
    if (!chance(Math.max(0.08, Math.min(0.95, 1.45 - ratio)))) {
      return notice(
        L("WAR_AND_NO_BIDS"),
        L("WAR_AND_NOBODY_BID_ON_YOUR", { NAME: medal.name, VALUE: ratio > 1.15 ? L("WAR_AND_MIGHT_BE_TOO_MUCH", { USD: usd(offer) }) : "" }),
      );
    }
    if (chance(0.3 / Math.max(0.6, ratio))) {
      return sell(
        offer,
        L("WAR_AND_ON_EBAY_TO", { BUYER: buyer }),
        L("WAR_AND_I_SOLD_MY_ON_EBAY", { NAME: medal.name, BUYER: buyer, USD: usd(offer) }),
      );
    }
    const sold = Math.round((offer * (0.7 + Math.random() * 0.2)) / 10) * 10;
    jCard({
      tag: FL_I18N.L("WAR_AND_MEDAL"),
      iconSrc: `mil/${medal.ico}.png`,
      title: FL_I18N.L("WAR_AND_OFFER"),
      surprise: true,
      lead: `${FL_I18N.L("WAR_AND_ON_EBAY_HAS_OFFERED_YOU", { VALUE: buyer[0].toUpperCase() + buyer.slice(1), USD: usd(sold), NAME: medal.name })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [
        [FL_I18N.L("WAR_AND_OFFER"), usd(sold)],
        [L("WAR_AND_LIST_PRICE"), usd(offer)],
      ],
      choices: [
        [
          L("WAR_AND_TAKE_THE_OFFER"),
          () =>
            sell(
              sold,
              L("WAR_AND_ON_EBAY_TO", { BUYER: buyer }),
              L("WAR_AND_I_SOLD_MY_ON_EBAY", { NAME: medal.name, BUYER: buyer, USD: usd(sold) }),
            ),
        ],
        [
          L("WAR_AND_INSIST_ON", { USD: usd(offer) }),
          () => {
            if (chance(Math.max(0.15, 0.65 - (ratio - 1) * 1.2))) {
              return sell(
                offer,
                L("WAR_AND_ON_EBAY_TO", { BUYER: buyer }),
                L("WAR_AND_I_INSISTED_ON_AND_SOLD", { USD: usd(offer), NAME: medal.name }),
              );
            }
            say(L("WAR_AND_I_INSISTED_ON_FOR_MY", { USD: usd(offer), NAME: medal.name }));
            return notice(L("KID_SOCIAL_NO_DEAL"), L("WAR_AND_YOU_INSISTED_ON_BUT_BACKED", { USD: usd(offer), BUYER: buyer }));
          },
        ],
        [L("WAR_AND_NEVER_MIND_KEEP_IT"), () => say(L("WAR_AND_I_DECIDED_TO_KEEP_MY", { NAME: medal.name }))],
      ],
    });
  };
  evWrap.classList.add("open");
}
function stateMedalEvent(reason = pickR(["valor", "heroism", "bravery", "spunk"]), where = null) {
  whenClear(() =>
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: "mil/sports-medal.png",
      title: L("WAR_AND_STATE_MEDAL"),
      surprise: true,
      lead: `${FL_I18N.L("WAR_AND_AFTER_RETURNING_HOME_YOU_WERE")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("WAR_AND_WEAR_IT_WITH_PRIDE"),
          () => {
            awardMedal(L("WAR_AND_STATE_MEDAL"), {
              why: reason,
              where: where,
            });
            state.stats.Happiness = clamp(state.stats.Happiness + 8);
            renderStats();
            say(L("WAR_AND_I_EARNED_A_MEDAL_FOR", { REASON: reason }));
            notice(FL_I18N.L("WAR_AND_HONORED"), L("WAR_AND_YOU_WORE_YOUR_STATE_MEDAL"));
          },
        ],
        [
          L("WAR_AND_REFUSE_THE_AWARD"),
          () => {
            say(L("WAR_AND_I_REFUSED_THE_STATE_MEDAL"));
            notice(
              FL_I18N.L("WAR_AND_HUMBLE"),
              "You refused the award. Some people thought it was noble; others thought it was rude.",
            );
          },
        ],
        [
          L("WAR_AND_PAWN_IT"),
          () => {
            const bonus = rint(8, 30) * 100;
            state.money += bonus;
            renderStats();
            chaChing();
            say(L("WAR_AND_I_PAWNED_MY_STATE_MEDAL", { USD: usd(bonus) }));
            notice(FL_I18N.L("WAR_AND_PAWNED"), L("WAR_AND_YOU_PAWNED_YOUR_STATE_MEDAL", { USD: usd(bonus) }));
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
  crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT"));
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: "mil/crossed-swords.png",
    title: L("WAR_AND_THEY_ARE_COMING"),
    surprise: true,
    lead: `${FL_I18N.L("WAR_AND_THE_ENEMY_IS_ATTACKING_YOUR")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("WAR_AND_RETURN_ATTACK"),
        () => {
          if (chance(0.5)) {
            job.perf = clamp(job.perf + 15);
            const valor = chance(0.35);
            say(L("WAR_AND_I_LED_A_COUNTERATTACK_AGAINST"));
            notice(
              FL_I18N.L("WAR_AND_VICTORY"),
              L("WAR_AND_YOUR_COUNTERATTACK_DROVE_THE_ENEMY"),
              valor ? () => stateMedalEvent("valor") : null,
            );
            return;
          }
          hurt();
          stats.Health = clamp(stats.Health - rint(20, 45));
          renderStats();
          if (stats.Health <= 0) {
            return setTimeout(() => die(L("WAR_AND_WOUNDS_SUSTAINED_IN_COMBAT")), 300);
          }
          say(L("WAR_AND_I_WAS_WOUNDED_IN_A"));
          notice(FL_I18N.L("WAR_AND_WOUNDED"), L("WAR_AND_YOU_WERE_SHOT_DURING_THE"));
        },
      ],
      [
        L("WAR_AND_HOLD_POSITIONS"),
        () => {
          job.perf = clamp(job.perf + 6);
          if (chance(0.25)) {
            hurt();
            stats.Health = clamp(stats.Health - rint(5, 20));
            renderStats();
          }
          say(L("WAR_AND_I_HELD_MY_POSITION_AGAINST"));
          notice(L("WAR_AND_HELD_THE_LINE"), L("WAR_AND_YOUR_UNIT_HELD_ITS_POSITIONS"));
        },
      ],
      [
        L("WAR_AND_FALL_BACK"),
        () => {
          job.perf = clamp(job.perf - 10);
          say(L("WAR_AND_I_FELL_BACK_DURING_AN"));
          notice(FL_I18N.L("WAR_AND_RETREAT"), L("WAR_AND_YOU_FELL_BACK_YOUR_COMMANDING"));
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
  say(L("WAR_AND_I_WAS_PROMOTED_TO", { T: job.t }));
  renderAvatar();
  renderStats();
  whenClear(() =>
    notice(
      L("WAR_AND_RANK_UP"),
      L("WAR_AND_YOU_HAVE_BEEN_PROMOTED_TO", { T: job.t }),
      null,
      true,
      `<table class="nt"><tr><td><b>${FL_I18N.L("WAR_AND_NEW_RANK")}</b> ${job.t}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_NEW_SALARY")}</b> ${usd(job.pay)} (+${((job.pay / pay - 1) * 100).toFixed(1)}%)</td></tr><tr><td><b>${FL_I18N.L("MY_JOB_BRANCH")}</b> ${job.c}</td></tr></table>`,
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
    : L("WAR_AND_YOUR_COMMANDING_OFFICER");
  whenClear(() =>
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: MIL_ICON(branch),
      title: branch,
      lead: `${FL_I18N.L("WAR_AND_YOU_HAVE_REACHED_THE_MANDATORY", { VALUE: state.age >= 62 ? "age" : "point", BRANCH: branch })}<br><br>${FL_I18N.L("WAR_AND_YOUR_COMMANDING_OFFICER_THANKED_YOU", { BOSS: boss })}`,
      rows: [
        [FL_I18N.L("GAME_HTML_AGE"), state.age],
        [L("WAR_AND_YEARS_SERVED"), years],
        [FL_I18N.L("WAR_AND_RANK"), job.t],
        [FL_I18N.L("WAR_AND_PROMOTIONS"), job.promos || 0],
        [L("WAR_AND_RETIREMENT_PAY"), `${usd(pension)}/year`],
      ],
      choices: [
        [
          L("WAR_AND_RETIRE_FROM_THE", { BRANCH: branch }),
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
              L("WAR_AND_I_RETIRED_FROM_THE_AS", { BRANCH: branch, VALUE: /^[AEIOU]/.test(job.t) ? "an" : "a", T: job.t, YEARS: years }),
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
    : L("WAR_AND_YOUR_COMMANDING_OFFICER");
  state.job = null;
  state.veteran = {
    ...(state.veteran || {}),
    branch: branch,
    end: state.age,
    dishonorable: true,
  };
  renderAvatar();
  say(L("WAR_AND_I_WAS_DISHONORABLY_DISCHARGED_FROM", { BRANCH: branch }));
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: "emoji/1f525.png",
    title: L("WAR_AND_DISHONORABLE_DISCHARGE"),
    surprise: true,
    lead: L("WAR_AND_YOU_HAVE_BEEN_DISHONORABLY_DISCHARGED", { BRANCH: branch }),
    rows: [
      [FL_I18N.L("WAR_AND_REASON"), FL_I18N.L("JOBS_AND_PERFORMANCE")],
      [FL_I18N.L("WAR_AND_RANK"), rank],
      [L("WAR_AND_YEARS_SERVED"), years],
    ],
    choices: [
      [
        L("WAR_AND_INSULT_MY_COMMANDING_OFFICER"),
        () => {
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          say(L("WAR_AND_I_INSULTED_MY_COMMANDING_OFFICER", { BRANCH: branch }));
          notice(L("WAR_AND_GOOD_RIDDANCE"), L("WAR_AND_YOU_TOLD_EXACTLY_WHAT_YOU", { BOSS: boss, BRANCH: branch }));
        },
      ],
      [
        L("WAR_AND_WISH_MY_COMMANDING_OFFICER_WELL"),
        () => {
          say(L("WAR_AND_I_WISHED_MY_COMMANDING_OFFICER", { BRANCH: branch }));
          notice(
            L("WAR_AND_NO_HARD_FEELINGS"),
            L("WAR_AND_YOU_WISHED_WELL_AND_LEFT", { BOSS: boss, BRANCH: branch }),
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
      say(L("WAR_AND_I_WAS_PROMOTED_TO_2", { ROLE: role }));
      renderAvatar();
      setTimeout(
        () =>
          whenClear(() =>
            notice(
              FL_I18N.L("MY_JOB_PROMOTION"),
              L("WAR_AND_YOU_ARE_NOW", { VALUE: /^[AEIOU]/.test(role) ? "an" : "a", ROLE: role }),
              null,
              true,
              `<table class="nt"><tr><td><b>${FL_I18N.L("WAR_AND_NEW_ROLE")}</b> ${role}</td></tr><tr><td><b>MOS:</b> ${mos[1]} (${mosCode(job)})</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_NEW_SALARY")}</b> ${usd(job.pay)}</td></tr></table>`,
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
          tag: FL_I18N.L("AVATAR_AND_MILITARY"),
          iconSrc: "mil/medal-military.png",
          title: L("WAR_AND_WAR_REUNION"),
          surprise: true,
          lead: `${FL_I18N.L("WAR_AND_IT_HAS_BEEN_OVER_YEARS", { YEARS: years, BRANCH: vet.branch })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              L("WAR_AND_I_LL_GO"),
              () => {
                state.stats.Happiness = clamp(state.stats.Happiness + rint(6, 12));
                renderStats();
                say(L("WAR_AND_I_WENT_TO_A_WAR"));
                notice(L("WAR_AND_OLD_FRIENDS"), L("WAR_AND_YOU_SHARED_WAR_STORIES_WITH"));
              },
            ],
            [
              L("WAR_AND_I_M_TOO_OLD"),
              () => {
                say(L("WAR_AND_I_SKIPPED_THE_WAR_REUNION"));
                notice(L("WAR_AND_MAYBE_NEXT_TIME"), L("WAR_AND_YOU_STAYED_HOME_YOUR_KNEES"));
              },
            ],
            [
              L("WAR_AND_I_LL_WEAR_MY_MEDALS"),
              () => {
                const medals = state.medals.length;
                state.stats.Happiness = clamp(state.stats.Happiness + (medals ? rint(10, 16) : 2));
                renderStats();
                say(L("WAR_AND_I_WORE_MY_MEDALS_TO"));
                notice(
                  medals ? FL_I18N.L("WAR_AND_DECORATED") : FL_I18N.L("WAR_AND_AWKWARD"),
                  medals
                    ? L("WAR_AND_EVERYONE_ADMIRED_YOUR_MEDAL", { MEDALS: medals, VALUE: medals > 1 ? "s" : "" })
                    : L("WAR_AND_YOU_SHOWED_UP_TO_WEAR"),
                );
              },
            ],
            [
              L("WAR_AND_NO_WAY"),
              () => {
                say(L("WAR_AND_I_REFUSED_TO_GO_TO"));
                notice(L("KID_EVENTS_NO_THANKS"), L("WAR_AND_YOU_WANT_NOTHING_TO_DO"));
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
          role: officer ? FL_I18N.L("JOBS_AND_OFFICER") : FL_I18N.L("WAR_AND_ENLISTEE"),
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
      `<p>${FL_I18N.L("WAR_AND_I_WAS_FIRED_FROM_MY", { T: job.t, EMP: job.emp })}</p>`,
    );
    if (job.emp) {
      addSuit({
        name: job.emp,
        who: L("WAR_AND_FORMER_EMPLOYER"),
        reason: L("WAR_AND_TERMINATING_YOUR_EMPLOYMENT"),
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
          tag: FL_I18N.L("JOBS_AND_CAREER_2"),
          iconSrc: "emoji/1f525.png",
          title: FL_I18N.L("WAR_AND_FIRED"),
          lead: L("WAR_AND_YOUR_BOSS_AT_HAS_FIRED", { EMP: job.emp }),
          rows: [
            [FL_I18N.L("WAR_AND_REASON"), FL_I18N.L("WAR_AND_MISCONDUCT")],
            [FL_I18N.L("GAME_HTML_JOB"), job.t],
            [L("JOBS_AND_YEARS_WORKED"), Math.max(1, job.tenure || 0)],
          ],
          bars: [[FL_I18N.L("JOBS_AND_PERFORMANCE"), job.perf ?? 50]],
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
    tag: FL_I18N.L("JOBS_AND_CAREER_2"),
    iconSrc: "emoji/1f525.png",
    title: FL_I18N.L("WAR_AND_FIRED"),
    lead: L("WAR_AND_YOUR_BOSS_AT_HAS_FIRED_2", { EMPLOYER: employer }),
    rows: [
      [FL_I18N.L("WAR_AND_REASON"), FL_I18N.L("JOBS_AND_PERFORMANCE")],
      [FL_I18N.L("GAME_HTML_JOB"), jobTitle],
      [L("JOBS_AND_YEARS_WORKED"), years],
    ],
    bars: [[FL_I18N.L("JOBS_AND_PERFORMANCE"), perf]],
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
  sTitle.textContent = military ? FL_I18N.L("AVATAR_AND_MILITARY_2") : "JOB";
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
        sBar(FL_I18N.L("JOBS_AND_PERFORMANCE"), job.perf ?? 50),
      ) +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      row("cw", "occ/job-coworkers.png", "Co-Workers", sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), popularity(job)), CHEV) +
      (mods.militaryExpanded
        ? row(
            "sf",
            "mil/crossed-swords.png",
            job.sf ? job.sf : L("WAR_AND_JOIN_SPECIAL_FORCES"),
            `<span>${job.sf ? L("WAR_AND_YOUR_SPECIAL_OPERATIONS_UNIT") : L("WAR_AND_TRY_OUT_FOR_AN_ELITE")}</span>`,
            CHEV,
          ) +
          row(
            "war",
            "mil/x-fire.png",
            FL_I18N.L("MY_JOB_WAR"),
            `<span>${job.tours ? L("WAR_AND_COMBAT_TOUR", { TOURS: job.tours, VALUE: job.tours > 1 ? "s" : "" }) : L("WAR_AND_VOLUNTEER_FOR_A_COMBAT_TOUR")}</span>`,
          ) +
          row(
            "mos",
            "mil/x-recycle.png",
            L("WAR_AND_CHANGE_MOS"),
            `<span>${job.mos ? `${mosRole(job)} (${mosCode(job)})` : L("WAR_AND_PICK_YOUR_CAREER_FIELD")}</span>`,
          )
        : "") +
      row("desert", "occ/mil-desert.png", FL_I18N.L("MY_JOB_DESERT_2"), `<span>${FL_I18N.L("WAR_AND_DESERT_YOUR_POST")}</span>`) +
      row("resign", "occ/job-resign.png", FL_I18N.L("WAR_AND_DISCHARGE_2"), `<span>${FL_I18N.L("WAR_AND_REQUEST_A_DISCHARGE")}</span>`) +
      row("taxes", "emoji/1f9fe.png", FL_I18N.L("SPEND_EVENTS_TAXES"), `<span>${FL_I18N.L("WAR_AND_SEE_YOUR_PAYCHECK_AND_TAXES")}</span>`) +
      row("hr", "occ/job-hr.png", L("WAR_AND_REPORT_MISCONDUCT"), `<span>${FL_I18N.L("WAR_AND_FILE_A_GRIEVANCE_AGAINST_SOMEONE")}</span>`) +
      row("retire", "occ/job-retire.png", FL_I18N.L("MILEV_RANGERS_RETIRE"), `<span>${FL_I18N.L("WAR_AND_CONSIDER_RETIREMENT")}</span>`) +
      row("work", "occ/job-work.png", L("WAR_AND_WORK_HARDER"), `<span>${FL_I18N.L("WAR_AND_PUT_IN_SOME_EXTRA_EFFORT")}</span>`)
    : row("info", job.icon || "emoji/1f4bc.png", job.t, sBar(FL_I18N.L("JOBS_AND_PERFORMANCE"), job.perf ?? 50)) +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      (isBountyHunter()
        ? row(
            "wanted",
            "jobev/scroll.png",
            L("WAR_AND_WANTED_BOARD"),
            `<span>${state.hunt ? FL_I18N.L("WAR_AND_HUNTING", { OUTLAW_NAME: outlawName(state.hunt.o) }) : L("WAR_AND_PICK_AN_OUTLAW_TO_HUNT")}</span>`,
            CHEV,
          )
        : "") +
      (isMinerJob()
        ? row(
            "mineshift",
            job.t === "Coal Miner" ? "mining/cart-coal.png" : "mining/cart-gold.png",
            L("WAR_AND_COMPANY_MINE"),
            `<span>${FL_I18N.L("WAR_AND_WORK_A_SHIFT_UNDERGROUND")}</span>`,
            CHEV,
          ) +
          row(
            "mining",
            "mining/pick1.png",
            L("WAR_AND_MINING_PROSPECTING"),
            `<span>${FL_I18N.L("WAR_AND_YOUR_OWN_CAVES_CLAIMS_AND")}</span>`,
            CHEV,
          )
        : "") +
      (job.coworkers
        ? row("cw", "occ/job-coworkers.png", "Co-Workers", sBar(FL_I18N.L("WAR_AND_POPULARITY"), popularity(job)), CHEV)
        : "") +
      (isOldEra()
        ? ""
        : row("hours", "occ/job-hours.png", FL_I18N.L("WAR_AND_HOURS"), `<span>${FL_I18N.L("WAR_AND_ADJUST_YOUR_HOURS")}</span>`) +
          row("hr", "occ/job-hr.png", L("WAR_AND_HUMAN_RESOURCES"), `<span>${FL_I18N.L("WAR_AND_REPORT_SOMEONE_TO_HR")}</span>`)) +
      row("taxes", "emoji/1f9fe.png", FL_I18N.L("SPEND_EVENTS_TAXES"), `<span>${FL_I18N.L("WAR_AND_SEE_YOUR_PAYCHECK_AND_TAXES")}</span>`) +
      row("resign", "occ/job-resign.png", FL_I18N.L("WAR_AND_RESIGN"), `<span>${FL_I18N.L("WAR_AND_TENDER_YOUR_RESIGNATION")}</span>`) +
      row("retire", "occ/job-retire.png", FL_I18N.L("MILEV_RANGERS_RETIRE"), `<span>${FL_I18N.L("WAR_AND_CONSIDER_RETIREMENT")}</span>`) +
      row("work", "occ/job-work.png", L("WAR_AND_WORK_HARDER"), `<span>${FL_I18N.L("WAR_AND_PUT_IN_SOME_EXTRA_EFFORT")}</span>`);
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
          ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
          <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("GAME_HTML_JOB")}</div>
          <h4><img src="occ/job-hours.png" alt=""><span>${FL_I18N.L("WAR_AND_WORKING_HOURS")}</span></h4>
          <div class="lead">${FL_I18N.L("WAR_AND_ADJUST_THE_AMOUNT_OF_HOURS", { EMP: job.emp })}</div>
          <table class="jc"><tbody><tr><td><b>${FL_I18N.L("JOBS_AND_SALARY")}</b> ${usd(job.pay)}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_EXPECTED_HOURS")}</b> 40/week</td></tr></tbody></table>
          <label class="hr-lab">${FL_I18N.L("WAR_AND_PICK_YOUR_HOURS")}</label>
          <div class="hr-sel"><select id="jobHrs">${hours.map((hour) => `<option value="${hour}"${hour === current ? " selected" : ""}>${FL_I18N.L("WAR_AND_HOURS_2", { HOUR: hour })}</option>`).join("")}</select></div>
          <button class="jm-apply ev-btn" id="hrsGo">${FL_I18N.L("WAR_AND_ADJUST_MY_HOURS")}</button></div>`;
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
              L("WAR_AND_WORKING_HOURS"),
              picked > 40
                ? L("WAR_AND_YOU_WILL_NOW_WORK_HOURS", { PICKED: picked, EMP: job.emp })
                : picked < 40
                  ? L("WAR_AND_YOU_WILL_NOW_ONLY_WORK", { PICKED: picked, EMP: job.emp })
                  : L("WAR_AND_YOU_WILL_WORK_THE_NORMAL", { EMP: job.emp }),
              L("WAR_AND_I_DECIDED_TO_WORK_HOURS", { PICKED: picked }),
            );
          };
          return evWrap.classList.add("open");
        }
        if (action === "hr" && military) {
          const people = [job.boss, ...(job.coworkers || [])].filter(Boolean).slice(0, 5);
          if (people.length) {
            return jCard({
              tag: FL_I18N.L("AVATAR_AND_MILITARY"),
              iconSrc: "occ/job-hr.png",
              title: L("WAR_AND_REPORT_MISCONDUCT"),
              close: true,
              lead: L("WAR_AND_WHO_WOULD_YOU_LIKE_TO"),
              choices: people.map((person) => [
                person.title || `${person.first} ${person.last}`,
                () => {
                  const name = person.title || `${person.first} ${person.last}`;
                  const reason = pickR([
                    L("WAR_AND_HAZING_NEW_RECRUITS"),
                    L("WAR_AND_STEALING_RATIONS"),
                    L("WAR_AND_SLEEPING_ON_WATCH"),
                    L("WAR_AND_ABUSING_THEIR_RANK"),
                    L("WAR_AND_FALSIFYING_REPORTS"),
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
                      L("WAR_AND_GRIEVANCE_FILED"),
                      L("WAR_AND_WAS_DISCIPLINED_FOR_AND_TRANSFERRED", { NAME: name, REASON: reason }),
                      L("WAR_AND_I_FILED_A_GRIEVANCE_AGAINST", { NAME: name, REASON: reason, VALUE: person.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He" }),
                    );
                  } else if (chance(0.35)) {
                    job.perf = clamp(job.perf - 8);
                    return note(
                      FL_I18N.L("WAR_AND_BACKFIRED"),
                      L("WAR_AND_THE_INVESTIGATION_CLEARED_AND_NOW", { NAME: name }),
                      L("WAR_AND_I_FILED_A_GRIEVANCE_AGAINST_2", { NAME: name }),
                    );
                  } else {
                    note(
                      L("WAR_AND_GRIEVANCE_FILED"),
                      L("WAR_AND_RECEIVED_A_FORMAL_REPRIMAND_FOR", { NAME: name, REASON: reason }),
                      L("WAR_AND_I_FILED_A_GRIEVANCE_AGAINST_3", { NAME: name, REASON: reason }),
                    );
                    return;
                  }
                },
              ]),
            });
          } else {
            return notice(L("WAR_AND_REPORT_MISCONDUCT"), L("WAR_AND_THERE_IS_NOBODY_TO_REPORT"), null, true);
          }
        }
        if (action === "retire" && military) {
          const years = job.tenure || 0;
          const left = Math.max(0, 20 - years);
          const pension = Math.round(years * 0.025 * job.pay);
          return jCard(
            left
              ? {
                  tag: FL_I18N.L("AVATAR_AND_MILITARY"),
                  iconSrc: "occ/job-retire.png",
                  title: FL_I18N.L("MILEV_RANGERS_RETIREMENT"),
                  close: true,
                  lead: L("WAR_AND_YOU_ARE_NOT_CURRENTLY_ELIGIBLE", { C: job.c }),
                  rows: [
                    [L("WAR_AND_YEARS_SERVED"), years],
                    [L("WAR_AND_YEARS_UNTIL_ELIGIBLE"), left],
                  ],
                }
              : {
                  tag: FL_I18N.L("AVATAR_AND_MILITARY"),
                  iconSrc: "occ/job-retire.png",
                  title: FL_I18N.L("MILEV_RANGERS_RETIREMENT"),
                  close: true,
                  lead: L("WAR_AND_YOU_ARE_ELIGIBLE_TO_RETIRE", { C: job.c }),
                  rows: [
                    [L("WAR_AND_YEARS_SERVED"), years],
                    [FL_I18N.L("WAR_AND_RANK"), job.t],
                    [L("WAR_AND_RETIREMENT_PAY"), `${usd(pension)}/year`],
                  ],
                  choices: [
                    [
                      L("WAR_AND_RETIRE_FROM_THE_2", { C: job.c }),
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
                          FL_I18N.L("FAMILY_EVENTS_RETIRED"),
                          L("WAR_AND_YOU_RETIRED_FROM_THE_AFTER", { BRANCH: branch, YEARS: years, USD: usd(pension) }),
                          L("WAR_AND_I_RETIRED_FROM_THE_AFTER", { BRANCH: branch, YEARS: years }),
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
              tag: FL_I18N.L("GAME_HTML_JOB"),
              iconSrc: "occ/job-hr.png",
              title: L("WAR_AND_HUMAN_RESOURCES"),
              close: true,
              lead: L("WAR_AND_WHO_WOULD_YOU_LIKE_TO_2"),
              choices: team.map((person) => [
                `${person.first} ${person.last}`,
                () => {
                  const reasons = [
                    L("WAR_AND_STEALING_OFFICE_SUPPLIES"),
                    L("WAR_AND_SLEEPING_AT_DESK", { VALUE: person.g === "f" ? "her" : "his" }),
                    L("WAR_AND_MICROWAVING_FISH_IN_THE_BREAK"),
                    L("WAR_AND_HARASSING_COWORKERS"),
                    L("WAR_AND_TAKING_CREDIT_FOR_MY_WORK"),
                    L("WAR_AND_SHOWING_UP_LATE_EVERY_DAY"),
                  ];
                  const reason = pickR(reasons);
                  person.rel = clamp(person.rel - rint(15, 30));
                  if (chance(0.35)) {
                    job.coworkers.splice(job.coworkers.indexOf(person), 1);
                    return note(
                      FL_I18N.L("WAR_AND_REPORTED"),
                      L("WAR_AND_HR_INVESTIGATED_FOR_AND_FIRED", { FIRST: person.first, REPLACE: reason.replace("my work", "your work"), VALUE: person.g === "f" ? "her" : "him" }),
                      L("WAR_AND_I_REPORTED_MY_COWORKER_TO", { FIRST: person.first, REASON: reason, VALUE: person.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He" }),
                    );
                  } else if (chance(0.3)) {
                    job.perf = clamp(job.perf - 8);
                    return note(
                      FL_I18N.L("WAR_AND_BACKFIRED"),
                      L("WAR_AND_HR_FOUND_NOTHING_ON_AND", { FIRST: person.first }),
                      L("WAR_AND_I_REPORTED_TO_HR_BUT", { FIRST: person.first }),
                    );
                  } else {
                    note(
                      FL_I18N.L("WAR_AND_REPORTED"),
                      L("WAR_AND_HR_GAVE_A_WRITTEN_WARNING", { FIRST: person.first, REPLACE: reason.replace("my work", "your work") }),
                      L("WAR_AND_I_REPORTED_MY_COWORKER_TO_2", { FIRST: person.first, REASON: reason }),
                    );
                    return;
                  }
                },
              ]),
            });
          } else {
            return notice(L("WAR_AND_HUMAN_RESOURCES"), L("WAR_AND_THERE_IS_NOBODY_AT_WORK"), null, true);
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
            return notice(L("WAR_AND_CHANGE_MOS"), L("WAR_AND_YOU_ALREADY_REQUESTED_AN_MOS"), null, true);
          } else {
            return mosCard(!!job.mos);
          }
        }
        if (action === "desert") {
          return iosConfirm(FL_I18N.L("MY_JOB_DESERT_2"), L("WAR_AND_DESERT_THE_DESERTION_IS_A", { C: job.c }), () => {
            screen.classList.remove("open");
            deployResult("desert", [
              job.c === "Navy" || job.c === "Coast Guard" ? L("WAR_AND_YOUR_SHIP") : L("WAR_AND_YOUR_BASE"),
              "",
            ]);
          });
        }
        if (action === "resign" && military) {
          return iosConfirm(FL_I18N.L("WAR_AND_DISCHARGE_2"), L("WAR_AND_REQUEST_A_DISCHARGE_FROM_THE", { C: job.c }), () => {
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
              honorable ? L("WAR_AND_HONORABLE_DISCHARGE") : FL_I18N.L("MY_JOB_DISCHARGED"),
              honorable
                ? L("WAR_AND_YOU_WERE_HONORABLY_DISCHARGED_FROM", { BRANCH: branch })
                : L("WAR_AND_YOU_WERE_DISCHARGED_FROM_THE", { BRANCH: branch }),
              L("WAR_AND_I_WAS_DISCHARGED_FROM_THE", { VALUE: honorable ? "honorably " : "", BRANCH: branch }),
            );
          });
        }
        if (action === "resign") {
          return iosConfirm(
            FL_I18N.L("WAR_AND_RESIGN"),
            L("WAR_AND_ARE_YOU_SURE_YOU_WANT", { VALUE: /^[aeiou]/i.test(job.t) ? "an" : "a", T: job.t, EMP: job.emp }),
            () => {
              state.job = null;
              renderAvatar();
              note(
                FL_I18N.L("WAR_AND_RESIGNED"),
                L("WAR_AND_YOU_RESIGNED_FROM_YOUR_JOB", { VALUE: /^[aeiou]/i.test(job.t) ? "an" : "a", T: job.t, EMP: job.emp }),
                L("WAR_AND_I_RESIGNED_FROM_MY_JOB", { VALUE: /^[aeiou]/i.test(job.t) ? "an" : "a", T: job.t, EMP: job.emp }),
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
              FL_I18N.L("FAMILY_EVENTS_RETIRED"),
              retired
                ? L("WAR_AND_YOU_RETIRED_FROM_YOU_WILL", { EMP: job.emp, USD: usd(pension) })
                : L("WAR_AND_YOU_RETIRED_FROM_YOU_DON", { EMP: job.emp }),
              L("WAR_AND_I_RETIRED_FROM_MY_JOB", { EMP: job.emp, VALUE: retired ? FL_I18N.L("WAR_AND_WITH_A_YEAR_PENSION", { USD: usd(pension) }) : "" }),
            );
          };
          return jCard(
            left
              ? {
                  tag: FL_I18N.L("GAME_HTML_JOB"),
                  iconSrc: "occ/job-retire.png",
                  title: FL_I18N.L("MILEV_RANGERS_RETIREMENT"),
                  close: true,
                  lead: L("WAR_AND_YOU_ARE_NOT_CURRENTLY_ELIGIBLE_2", { EMP: job.emp }),
                  rows: [
                    [L("WAR_AND_YEARS_AT_COMPANY"), years],
                    [L("WAR_AND_YEARS_UNTIL_ELIGIBLE"), left],
                  ],
                  choices: state.age >= 60 ? [[L("WAR_AND_RETIRE_WITHOUT_A_PENSION"), () => retire(false)]] : [],
                }
              : {
                  tag: FL_I18N.L("GAME_HTML_JOB"),
                  iconSrc: "occ/job-retire.png",
                  title: FL_I18N.L("MILEV_RANGERS_RETIREMENT"),
                  close: true,
                  lead: L("WAR_AND_YOU_ARE_ELIGIBLE_FOR_A", { EMP: job.emp }),
                  rows: [
                    [L("WAR_AND_YEARS_AT_COMPANY"), years],
                    [L("WAR_AND_YEARLY_PENSION"), usd(pension)],
                  ],
                  choices: [[FL_I18N.L("MILEV_RANGERS_RETIRE"), () => retire(true)]],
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
      role: military ? L("WAR_AND_COMMANDING_OFFICER") : FL_I18N.L("WAR_AND_SUPERVISOR"),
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
    `<div class="row" data-cw="${key}"><i class="face" data-cwf="${key}"></i><div class="t"><b>${person.title || person.first + " " + person.last} <em>(${person.role})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}</div>${military ? CHEV : ""}</div>`;
  sList.innerHTML =
    row(job.boss, "boss") +
    `<div class="sec">${FL_I18N.L("WAR_AND_TEAM")}</div>` +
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
  const subject = female ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const name = person.title || `${person.first} ${person.last}`;
  const again = () => openCoworkerPerson(key);
  person.looks ??= rint(5, 100);
  person.smarts ??= rint(5, 100);
  person.sexuality ??= chance(0.85) ? FL_I18N.L("WAR_AND_STRAIGHT") : pickR([FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("WAR_AND_BISEXUAL")]);
  sTitle.textContent = "CO-WORKER";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openCoworkers;
  const row = (rowKey, icon, title, sub) =>
    `<div class="row sm" data-a="${rowKey}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${DOTS}</div>`;
  sList.innerHTML = `<div class="row" data-a="prof"><i class="face" id="cwpFace"></i><div class="t"><b>${name}</b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}</div>${DOTS}</div>
       <div class="row sm" data-a="edit"><img src="school/ui-edit.png"><div class="t"><b>${FL_I18N.L("WAR_AND_EDIT")}</b><span>${FL_I18N.L("WAR_AND_EDIT_2", { PRONOUN: pronoun })}</span></div>${GOD_SEAL}</div>
       <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${row("askout", "occ/cw-askout.png", L("WAR_AND_ASK_OUT"), L("WAR_AND_ASK_OUT_2", { PRONOUN: pronoun }))}${row("befriend", "school/ui-befriend.png", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("WAR_AND_BEFRIEND_2", { PRONOUN: pronoun }))}${row("compliment", "school/ui-compliment.png", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), L("WAR_AND_PAY_A_COMPLIMENT", { PRONOUN: pronoun }))}${row("talk", "school/ui-talk.png", FL_I18N.L("WAR_AND_CONVERSATION"), L("WAR_AND_HAVE_A_CONVERSATION_WITH", { PRONOUN: pronoun }))}${row("deal", "school/ui-deal.png", FL_I18N.L("WAR_AND_DEAL"), L("WAR_AND_SELL_SOMETHING_TO", { PRONOUN: pronoun }))}${row("gift", "school/ui-gift.png", FL_I18N.L("WAR_AND_GIFT"), L("WAR_AND_GIVE_A_GIFT", { PRONOUN: pronoun }))}${row("hookup", "occ/cw-hookup.png", L("WAR_AND_HOOK_UP"), L("WAR_AND_HOOK_UP_WITH", { PRONOUN: pronoun }))}${row("insult", "school/ui-insult.png", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("WAR_AND_INSULT_2", { PRONOUN: pronoun }))}${row("prank", "school/ui-actup.png", FL_I18N.L("KID_EVENTS_PRANK"), FL_I18N.L("WAR_AND_PRANK", { PRONOUN: pronoun }))}${row("rumor", "school/ui-disrespect.png", FL_I18N.L("SCHOOL_EVENTS_RUMOR"), L("WAR_AND_START_A_RUMOR_ABOUT", { PRONOUN: pronoun }))}${row("time", "rel/time.png", L("WAR_AND_SPEND_TIME"), L("WAR_AND_SPEND_TIME_WITH", { PRONOUN: pronoun }))}${switchRow(pronoun)}`;
  document
    .getElementById("cwpFace")
    .replaceWith(Object.assign(npcFace(person.look, person.g, person.age, moodOf(person.rel), "face"), {}));
  sList.scrollTop = 0;
  const options = {
    role: person.role === "Supervisor" ? FL_I18N.L("WAR_AND_SUPERVISOR") : "Co-Worker",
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
          ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
          <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${name}</span><span class="kind">${options.role}</span></div>
          <h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
          <table><tbody>${cell(FL_I18N.L("WAR_AND_NAME"), name)}${cell(FL_I18N.L("GAME_HTML_JOB"), person.role)}${cell(FL_I18N.L("WAR_AND_GENDER_2"), female ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE"))}${cell(FL_I18N.L("GAME_HTML_AGE"), person.age)}${cell(FL_I18N.L("WAR_AND_SEXUALITY"), person.sexuality)}</tbody></table>
          <div class="ev-bars">${bar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}${bar(FL_I18N.L("LIFE_EVENTS_LOOKS"), person.looks)}${bar(FL_I18N.L("LIFE_EVENTS_SMARTS"), person.smarts)}</div>`;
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
              L("WAR_AND_NEW_FRIEND"),
              L("WAR_AND_YOU_ARE_NOW_FRIENDS_WITH", { NAME: name }),
              L("WAR_AND_AGREED_TO_BE_MY_FRIEND", { NAME: name }),
            );
          } else {
            person.rel = clamp(person.rel - 5);
            return note(
              FL_I18N.L("LIFE_EVENTS_REJECTED"),
              L("WAR_AND_DOESN_T_WANT_TO_BE", { NAME: name }),
              L("WAR_AND_MY_CO_WORKER_DIDN_T", { NAME: name }),
            );
          }
        }
        if (action === "askout" || action === "hookup") {
          if (!canDate(person.age)) {
            return note(
              L("WAR_AND_NOT_APPROPRIATE"),
              L("WAR_AND_IS_THAT_S_NOT_HAPPENING", { NAME: name, VALUE: person.age < 18 ? "a minor" : state.age < 18 ? L("WAR_AND_AN_ADULT") : L("WAR_AND_NOT_SOMEONE_YOU_CAN_DATE") }),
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
              FL_I18N.L("LIFE_EVENTS_REJECTED"),
              L("WAR_AND_TURNED_YOU_DOWN_THINGS_ARE", { NAME: name }),
              L("WAR_AND_I_MY_CO_WORKER_BUT", { VALUE: action === "hookup" ? L("WAR_AND_TRIED_TO_HOOK_UP_WITH") : L("WAR_AND_ASKED_OUT"), NAME: name, VALUE_2: female ? "she" : "he" }),
            );
          }
          if (action === "hookup") {
            person.rel = clamp(person.rel + rint(3, 8));
            state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 9));
            hookupSound();
            state.notVirgin = true;
            return note(
              L("WAR_AND_OFFICE_ROMANCE"),
              L("WAR_AND_YOU_HOOKED_UP_WITH_YOUR", { NAME: name }),
              L("WAR_AND_I_HOOKED_UP_WITH_MY", { NAME: name }),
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
            L("WAR_AND_OFFICE_ROMANCE"),
            L("WAR_AND_SAID_YES_YOU_ARE_NOW", { NAME: name, RESULT: result }),
            L("WAR_AND_I_ASKED_OUT_MY_CO", { NAME: name, VALUE: female ? "she" : "he" }),
          );
        }
        if (action === "prank") {
          const prank = pickR([
            L("WAR_AND_TAPED_A_PHOTO_OF_A"),
            L("WAR_AND_FILLED_THEIR_DESK_DRAWER_WITH"),
            L("WAR_AND_PUT_A_KICK_ME_SIGN"),
            L("WAR_AND_SWAPPED_THEIR_SUGAR_FOR_SALT"),
            L("WAR_AND_WRAPPED_THEIR_WHOLE_DESK_IN"),
            L("WAR_AND_SET_THEIR_COMPUTER_LANGUAGE_TO"),
          ]).replace(/their/g, female ? "her" : "his");
          if (chance(0.55)) {
            person.rel = clamp(person.rel + 3);
            state.stats.Happiness = clamp(state.stats.Happiness + 4);
            return note(
              FL_I18N.L("WAR_AND_GOTCHA"),
              L("WAR_AND_YOU_THOUGHT_IT_WAS_HILARIOUS", { PRANK: prank, SUBJECT: subject }),
              L("WAR_AND_I_PRANKED_MY_CO_WORKER", { NAME: name, PRANK: prank }),
            );
          } else {
            person.rel = clamp(person.rel - rint(8, 15));
            return note(
              L("WAR_AND_NOT_FUNNY"),
              L("WAR_AND_YOU_WAS_NOT_AMUSED", { PRANK: prank, SUBJECT: subject }),
              L("WAR_AND_I_PRANKED_MY_CO_WORKER_2", { NAME: name, VALUE: female ? "she" : "he" }),
            );
          }
        }
        if (action === "rumor") {
          const rumor = pickR([
            L("WAR_AND_IS_SECRETLY_DATING_THE_BOSS"),
            L("WAR_AND_GOT_FIRED_FROM_THEIR_LAST"),
            L("WAR_AND_CHEATS_AT_THE_OFFICE_FANTASY"),
            L("WAR_AND_EATS_OTHER_PEOPLE_S_LUNCHES"),
            L("WAR_AND_HAS_A_SECRET_SECOND_FAMILY"),
          ]).replace(/their/g, female ? "her" : "his");
          if (chance(0.3)) {
            person.rel = clamp(person.rel - rint(20, 35));
            job.perf = clamp(job.perf - 6);
            return note(
              FL_I18N.L("WAR_AND_BUSTED"),
              L("WAR_AND_FOUND_OUT_YOU_STARTED_THE", { NAME: name, VALUE: female ? "she" : "he", RUMOR: rumor }),
              L("WAR_AND_I_STARTED_A_RUMOR_THAT", { NAME: name, RUMOR: rumor, SUBJECT: subject }),
            );
          } else {
            person.rel = clamp(person.rel - rint(3, 8));
            return note(
              L("WAR_AND_RUMOR_MILL"),
              L("WAR_AND_YOU_TOLD_EVERYONE_AT_THAT", { EMP: job.emp, NAME: name, RUMOR: rumor }),
              L("WAR_AND_I_STARTED_A_RUMOR_THAT_2", { NAME: name, RUMOR: rumor }),
            );
          }
        }
      }),
  );
}
function coworkerCard(person) {
  const pronoun = person.g === "m" ? "him" : "her";
  ev.innerHTML = `
      <div class="jm-x" id="propX">${CARD_X}</div>
      <div class="jm-tag">${FL_I18N.L("WAR_AND_COWORKER")}</div>
      <div class="ev-face" id="cwFace"></div>
      <h4><span>${person.first} ${person.last}</span></h4>
      <table><tbody>
        <tr><td><b>${FL_I18N.L("WAR_AND_ROLE")}</b> ${person.role}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${person.age}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_GENDER")}</b> ${person.g === "m" ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")}</td></tr>
      </tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("WAR_AND_RELATIONSHIP")}</b><i><u class="${person.rel < 50 ? "o" : ""}" style="width:${person.rel}%"></u></i></div>
      <button class="jm-apply ev-btn" data-a="talk">${FL_I18N.L("CHURCH_HAVE_A_CONVERSATION")}</button>
      <button class="jm-apply ev-btn" data-a="compliment">${FL_I18N.L("WAR_AND_COMPLIMENT", { PRONOUN: pronoun })}</button>
      <button class="jm-apply ev-btn" data-a="prank">${FL_I18N.L("WAR_AND_PRANK", { PRONOUN: pronoun })}</button>
      <button class="jm-apply ev-btn" data-a="insult" style="background:#c62828">${FL_I18N.L("WAR_AND_INSULT_2", { PRONOUN: pronoun })}</button>`;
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
          text = L("WAR_AND_I_HAD_A_NICE_CONVERSATION", { FIRST: first });
          chatNotice(L("WAR_AND_YOUR_COWORKER", { FIRST: first }));
        }
        if (action === "compliment") {
          if (chance(0.75)) {
            person.rel = clamp(person.rel + rint(5, 10));
            text = L("WAR_AND_I_COMPLIMENTED_MY_COWORKER_LOVED", { FIRST: first, VALUE: person.g === "m" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE") });
          } else {
            person.rel = clamp(person.rel - 3);
            text = L("WAR_AND_I_COMPLIMENTED_BUT_IT_CAME", { FIRST: first });
          }
        }
        if (action === "prank") {
          if (chance(0.55)) {
            person.rel = clamp(person.rel + 5);
            state.stats.Happiness = clamp(state.stats.Happiness + 4);
            text = L("WAR_AND_I_PRANKED_WE_BOTH_LAUGHED", { FIRST: first });
          } else {
            person.rel = clamp(person.rel - 10);
            text = L("WAR_AND_I_PRANKED_AND_WAS_NOT", { FIRST: first, VALUE: person.g === "m" ? "he" : "she" });
          }
        }
        if (action === "insult") {
          person.rel = clamp(person.rel - rint(10, 18));
          if (chance(0.25)) {
            state.stats.Health = clamp(state.stats.Health - 8);
            hurt();
            text = L("WAR_AND_I_INSULTED_AND_PUNCHED_ME", { FIRST: first, VALUE: person.g === "m" ? "he" : "she" });
            const hit = {
              text: L("WAR_AND_YOU_INSULTED_YOUR_COWORKER_AND", { FIRST: first, VALUE: person.g === "m" ? "he" : "she", ANY: any([L("WAR_AND_PUNCHED_YOU_IN_THE_FACE"), L("WAR_AND_SHOVED_YOU_INTO_THE_COPY"), L("WAR_AND_SLAPPED_YOU_ACROSS_THE_FACE")]) }),
              dmg: rint(30, 60),
            };
            setTimeout(() => {
              evWrap.classList.remove("open");
              showHit(hit);
            }, 0);
          } else {
            text = L("WAR_AND_I_INSULTED_MY_COWORKER", { FIRST: first });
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
    kind: FL_I18N.L("WAR_AND_WORK"),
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
          .replace(/\{His\}/g, pronoun === "he" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER"))
          .replace(/\{himself\}/g, pronoun === "he" ? "himself" : "herself")
          .replace(/\{He\}/g, pronoun === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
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
              bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), coworker.rel]],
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
  sList.innerHTML = `<div class="row"><div class="t"><b>${FL_I18N.L("JOBS_AND_ERROR")}</b><span>${FL_I18N.L("JOBS_AND_ERROR")}</span></div></div>`;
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
    role: FL_I18N.L("KID_SOCIAL_FATHER"),
    pron: "him",
    gender: "m",
    look: randomLook("m", 30),
    ageAtBirth: 29 + Math.floor(Math.random() * 12),
    rel: 85 + Math.floor(Math.random() * 15),
  },
  {
    first: uname("f"),
    role: FL_I18N.L("KID_SOCIAL_MOTHER"),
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
        poor: L("WAR_AND_MY_FAMILY_IS_POOR_MY"),
        middle: L("WAR_AND_MY_FAMILY_GETS_BY_ON"),
        rich: L("WAR_AND_I_WAS_BORN_INTO_A"),
      }[state.famClass]
    }</p>`,
  );
}
// =================================================================================================
// 13. ROW HELPERS
// =================================================================================================

const relBar = (value) =>
  `<div class="rel">${FL_I18N.L("WAR_AND_RELATIONSHIP")} <i><u style="width:${Math.max(value, 2)}%;background:${barCol(value)}"></u></i></div>`;
const deadRow = (name, role, person) => {
  const ago = state.age - person.diedAt;
  return `<div class="row sm locked dead"><img src="ui/skull-and-bones.png" alt=""><div class="t"><b>${name} <em>(${role})</em></b><span>${FL_I18N.L("WAR_AND_DIED", { L: ago === 0 ? L("WAR_AND_THIS_YEAR") : ago === 1 ? L("WAR_AND_1_YEAR_AGO") : L("WAR_AND_YEARS_AGO", { AGO: ago }) })}</span></div></div>`;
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
