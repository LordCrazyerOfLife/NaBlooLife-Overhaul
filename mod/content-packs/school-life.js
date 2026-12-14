/* [mod] School Life: academic awards, student council elections, clubs, competitions,
 * an honour roll / hall of fame that survives lives, school reputation and NPC classmates
 * that compete with you for all of it.
 *
 * State: state.schoolLife (per life, JSON). History: localStorage "bitlifepp-schools".
 * Exposed: window.FL_SCHOOL_LIFE for debugging.
 */
(() => {
  "use strict";
  if (window.FL_SCHOOL_LIFE) return;

  // ------------------------------------------------------------------ helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const chance = (p) => Math.random() < p;
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  const round = (v) => Math.round(v);
  const usd = (v) => (typeof window.usd === "function" ? window.usd(v) : v);

  const inSchool = () =>
    typeof state !== "undefined" && state && !state.dead && state.school && !state.school.college;
  const yr = () => (state.birthYear || 2026) + (state.age || 0);
  const level = () => (state.school ? state.school.level : "");
  const isHS = () => inSchool() && /High School/.test(level());
  const canCompete = () => inSchool() && (state.age || 0) >= 9;

  const REP_KEYS = ["Academic", "Discipline", "Sports", "Extracurricular", "Leadership", "Prestige"];

  function SL() {
    const s = (state.schoolLife ||= {});
    s.rep ||= {};
    for (const k of REP_KEYS) s.rep[k] ??= 40;
    s.clubs ||= {};
    s.awards ||= [];
    s.comps ||= [];
    s.council ||= null;
    s.record ||= {};
    return s;
  }

  function repAvg() {
    const s = SL();
    return round(REP_KEYS.reduce((t, k) => t + (s.rep[k] || 0), 0) / REP_KEYS.length);
  }
  function bump(k, v) {
    const s = SL();
    s.rep[k] = clamp((s.rep[k] || 0) + v, 0, 100);
  }

  // ------------------------------------------------------------------ player scores
  const scoreAcademic = () => {
    const g = state.school ? state.school.grades || 0 : 0;
    const m = (state.stats && state.stats.Smarts) || 0;
    return clamp(round(g * 0.7 + m * 0.3), 0, 100);
  };
  const scorePopular = () => {
    const p = (state.school && state.school.popularity) || 0;
    return clamp(round(p), 0, 100);
  };
  const scoreLeadership = () => {
    const s = SL();
    if (!s.council) return 0;
    return { "Student Council President": 100, "Vice President": 85, Secretary: 70, Treasurer: 65, "Class Representative": 55 }[s.council.role] || 50;
  };
  const scoreService = () => {
    const s = SL();
    return clamp(round((s.record.service || 0) * 12 + (s.clubs.volunteer ? 25 : 0)), 0, 100);
  };
  const scoreClub = () => {
    const s = SL();
    const n = Object.keys(s.clubs).length;
    return clamp(round(n * 12 + (s.record.clubYears || 0) * 2), 0, 100);
  };
  function overallScore() {
    return round(scoreAcademic() * 0.5 + scoreClub() * 0.15 + scoreLeadership() * 0.15 + scoreService() * 0.1 + scorePopular() * 0.1);
  }

  // ------------------------------------------------------------------ NPC classmates
  const CLUB_POOL = ["Science Club", "Debate Club", "Literature Club", "Mathematics Club", "Drama Club", "Music Club", "Art Club", "Chess Club", "School Newspaper", "Environmental Club", "Yearbook Committee", "Volunteer Corps"];
  const rngClub = () => (yr() >= 1990 || chance(0.6) ? any(CLUB_POOL) : any(["Debate Club", "Literature Club", "Art Club", "Drama Club", "School Newspaper"]));

  function npcState(c) {
    if (!c._sl)
      (c._sl = {
        acad: rint(35, 85),
        pop: rint(8, 60),
        club: chance(0.75) ? rngClub() : "",
        lead: rint(0, 12),
        service: rint(0, 6),
        council: "",
      });
    return c._sl;
  }
  function classmates() {
    const list = (state.school && state.school.classmates) || [];
    for (const c of list) npcState(c);
    return list;
  }
  function npcName(c) {
    return `${c.first} ${c.last}`;
  }
  function npcOverall(c) {
    const n = npcState(c);
    return round(n.acad * 0.5 + n.pop * 0.15 + n.lead * 0.2 + n.service * 0.05 + (n.club ? 10 : 0));
  }

  // ------------------------------------------------------------------ history (survives lives)
  const HKEY = "bitlifepp-schools";
  function hist() {
    try {
      return JSON.parse(localStorage.getItem(HKEY) || "{}");
    } catch {
      return {};
    }
  }
  function saveHist(h) {
    try {
      localStorage.setItem(HKEY, JSON.stringify(h));
    } catch {}
  }
  function schoolKey() {
    const sc = state.school || {};
    return `${sc.name || "School"}|${sc.level || ""}`;
  }
  function schoolHistory(mk) {
    const h = hist();
    const sc = state.school || {};
    const k = schoolKey();
    const rec = (h[k] ||= {
      name: sc.name || "School",
      level: sc.level || "",
      hall: [],
      honour: [],
      awards: [],
      reps: { Academic: 40, Discipline: 40, Sports: 40, Extracurricular: 40, Leadership: 40, Prestige: 40 },
      seasons: [],
    });
    if (mk) saveHist(h);
    return rec;
  }
  function commitHistory(rec) {
    const h = hist();
    h[schoolKey()] = rec;
    saveHist(h);
  }

  // ------------------------------------------------------------------ popups
  function popCard(o) {
    try {
      jCard(o);
    } catch {
      if (o.lead) say(o.lead);
    }
  }

  // ------------------------------------------------------------------ yearly tick
  function drift() {
    const list = classmates();
    const pAcad = scoreAcademic();
    for (const c of list) {
      const n = npcState(c);
      n.acad = clamp(round(n.acad + 0.12 * (pAcad - n.acad) + rint(-7, 8)), 15, 100);
      n.pop = clamp(round(n.pop + rint(-6, 7)), 0, 100);
      n.lead = clamp(n.lead + (chance(0.25) ? rint(1, 4) : 0), 0, 100);
      n.service = clamp(n.service + (chance(0.4) ? 1 : 0), 0, 40);
      if (!n.club && chance(0.2)) n.club = rngClub();
    }
  }

  // label, trophy art, score, minimum score to be given, optional gate
  const AWARDS = [
    ["Student of the Year", "school/awards/sa-01.png", (o) => o.overall, 45],
    ["Graduation Awards", "school/awards/sa-02.png", (o) => o.overall, 50, () => /High School/.test(level()) && (state.age || 0) >= 17],
    ["Academic Excellence", "school/awards/sa-03.png", (o) => o.acad, 45],
    ["Honor Roll", "school/awards/sa-04.png", (o) => o.acad, 80],
    ["Academic Medal", "school/awards/sa-05.png", (o) => o.acad, 88],
    ["Best Classmate", "school/awards/sa-06.png", (o) => o.pop, 45],
    ["Best Reader", "school/awards/sa-07.png", (o) => o.acad, 55, () => (state.age || 0) <= 14],
    ["Most Improved Student", "school/awards/sa-08.png", (o) => o.improved, 12],
    ["Perfect Attendance", "school/awards/sa-09.png", (o) => o.attendance, 55],
    ["Outstanding Effort", "school/awards/sa-10.png", (o) => round((o.club + o.attendance) / 2), 40],
    ["Best Performance", "school/awards/sa-11.png", (o) => round((o.pop + o.club) / 2), 40],
    ["Leadership Award", "school/awards/sa-12.png", (o) => o.lead, 30],
    ["Inspirational Student", "school/awards/sa-13.png", (o) => round((o.lead + o.service) / 2), 25],
    ["Sportsmanship Award", "school/awards/sa-14.png", (o) => o.service, 20],
    ["Science Fair Winner", "school/awards/sa-15.png", (o) => o.acad, 60],
  ];
  const SUBJECTS = ["Mathematics", "Science", "Literature", "History", "Arts"];

  // trophy art for awards with a name built at runtime (old saves have no art saved)
  function artFor(label) {
    const row = AWARDS.find((a) => a[0] === label);
    if (row) return row[1];
    if (/^Best Project/.test(label)) return "school/awards/sa-15.png";
    if (/^Sports Day Champion/.test(label)) return "school/awards/sa-14.png";
    if (/^Graduated/.test(label)) return "school/awards/sa-02.png";
    if (/Honor|Honour/.test(label)) return "school/awards/sa-04.png";
    if (/Award$/.test(label)) return "school/awards/sa-03.png";
    return "school/awards/sa-01.png";
  }

  function candidates() {
    const mine = {
      name: "You",
      you: true,
      overall: overallScore(),
      acad: scoreAcademic(),
      improved: clamp(round(scoreAcademic() - (SL().record.prevAcad ?? scoreAcademic())), 0, 100),
      attendance: clamp(100 - (SL().record.skips || 0) * 15, 0, 100),
      club: scoreClub(),
      lead: scoreLeadership(),
      service: scoreService(),
      pop: scorePopular(),
    };
    const list = classmates().map((c) => {
      const n = npcState(c);
      return {
        name: npcName(c),
        you: false,
        npc: c,
        overall: npcOverall(c),
        acad: n.acad,
        improved: clamp(n.acad - (n.prevAcad ?? n.acad) + rint(0, 20), 0, 100),
        attendance: clamp(n.attendance ?? (n.attendance = rint(30, 100)), 0, 100),
        club: n.club ? 60 : 0,
        lead: n.lead,
        service: clamp(n.service * 12, 0, 100),
        pop: n.pop,
      };
    });
    return [mine, ...list];
  }

  function giveAward(label, name, year) {
    const s = SL();
    if (name === "You") s.awards.push({ id: label, name, year, art: artFor(label) });
    const rec = schoolHistory(true);
    rec.awards.push({ award: label, student: name, year });
    commitHistory(rec);
    if (name === "You") {
      bump("Prestige", 6);
      bump(label === "Leadership Award" ? "Leadership" : "Academic", 5);
      if ((state.stats && state.stats.Happiness) < 100) state.stats.Happiness = clamp((state.stats.Happiness || 0) + 4, 0, 100);
      if (typeof renderStats === "function") renderStats();
    }
  }

  function ceremony() {
    if (!inSchool()) return;
    const s = SL();
    const year = yr();
    if (s.record.lastYear === year) return;
    s.record.prevAcad = s.record.prevAcad ?? scoreAcademic();
    s.record.lastYear = year;
    drift();

    const pool = candidates();
    const mine = pool[0];
    const winners = [];
    for (const [label, , metric, min, gate] of AWARDS) {
      if (gate && !gate()) continue;
      const best = pool.slice().sort((a, b) => metric(b) - metric(a))[0];
      const grade = metric(best);
      if (grade < (min || 45)) continue;
      winners.push([label, best, grade]);
      giveAward(label, best.name, year);
    }
    // subject awards for strong academic years
    if (mine.acad >= 82) {
      const subj = SUBJECTS[state.stats.Smarts >= 70 ? rint(0, 1) : rint(0, SUBJECTS.length - 1)];
      giveAward(`${subj} Award`, "You", year);
      winners.push([`${subj} Award`, mine, mine.acad]);
    }
    // graduation distinctions
    if (/High School/.test(level()) && state.age >= 17) {
      const g = mine.overall >= 75 ? "Graduated with Honours" : mine.overall >= 60 ? "Graduated with Distinction" : "";
      if (g) {
        giveAward(g, "You", year);
        winners.push([g, mine, mine.overall]);
      }
    }
    // honour roll
    const rec = schoolHistory(true);
    for (const c of pool.filter((c) => c.acad >= 88).slice(0, 6)) rec.honour.push({ student: c.name, year, acad: c.acad });
    for (const w of winners)
      if (w[1].you) rec.hall.push({ student: "You", what: w[0], year });
      else if (chance(0.35)) rec.hall.push({ student: w[1].name, what: w[0], year });
    rec.reps = { ...s.rep };
    commitHistory(rec);
    s.record.prevAcad = scoreAcademic();

    const mineWins = winners.filter((w) => w[1].you).map((w) => w[0]);
    const rows = winners.slice(0, 5).map((w) => [w[0], `${w[1].you ? "You" : w[1].name} (${round(w[2])})`]);
    popCard({
      tag: "School Awards",
      iconSrc: "school/golden-diploma.png",
      title: `Awards Ceremony ${year}`,
      lead: mineWins.length
        ? `The hall applauds as you collect: <b>${mineWins.join(", ")}</b>.`
        : `No award for you this year. ${winners.length ? `${winners[0][1].name} took ${winners[0][0]}.` : "The ceremony was short."}`,
      rows: rows.length ? rows : [["Honour Roll", "Nobody qualified"]],
      choices: [["Continue", () => {}]],
    });
  }

  // ------------------------------------------------------------------ elections
  const POSITIONS = ["Student Council President", "Vice President", "Secretary", "Treasurer"];
  function electionYear() {
    return isHS() && (state.age || 0) % 2 === 0;
  }
  function openElection() {
    if (!isHS()) {
      if (!canCompete()) {
        popCard({ tag: "Student Council", iconSrc: "school/books.png", title: "Not Yet", lead: "Student council elections start in high school.", choices: [["OK", () => {}]] });
        return;
      }
      const s0 = SL();
      if (s0.council && s0.council.role === "Class Representative") {
        popCard({
          tag: "Class Representative",
          iconSrc: "school/ledger.png",
          title: "Class Representative",
          lead: `You speak for your class since ${s0.council.since}.`,
          choices: [
            ["Raise a class problem", () => civic("speech")],
            ["Step down", () => { s0.council = null; say("I stepped down as class representative."); }],
          ],
        });
        return;
      }
      popCard({
        tag: "Class Representative",
        iconSrc: "school/ledger.png",
        title: "Class Election",
        lead: "Your class needs someone to speak for it. Students vote this week.",
        rows: [
          ["Popularity", scorePopular()],
          ["Academics", scoreAcademic()],
        ],
        choices: [
          ["Run for class representative", () => runElection("Class Representative", 1)],
          ["Don't run", () => say("I let someone else do it.")],
        ],
      });
      return;
    }
    const s = SL();
    if (s.council) {
      const duties = [
        ["Organise a school event", () => civic("event")],
        ["Propose a new club", () => civic("club")],
        ["Give a speech at assembly", () => civic("speech")],
      ];
      popCard({
        tag: "Student Council",
        iconSrc: "school/golden-diploma.png",
        title: s.council.role,
        lead: `You have been ${s.council.role} since ${s.council.since}. People look to you.`,
        rows: [
          ["Leadership", s.rep.Leadership],
          ["School reputation", repAvg()],
        ],
        choices: [...duties, ["Step down", () => { s.council = null; say("I stepped down from the student council."); }]],
      });
      return;
    }
    const pos = any(POSITIONS);
    popCard({
      tag: "Student Council",
      iconSrc: "school/books.png",
      title: "Election Season",
      lead: `Elections are open. You can run for <b>${pos}</b>. Your record decides how students vote.`,
      rows: [
        ["Academics", scoreAcademic()],
        ["Popularity", scorePopular()],
        ["Extracurricular", scoreClub()],
      ],
      choices: [
        ["Run (posters and a speech)", () => runElection(pos, 1)],
        ["Run (big rally, $120)", () => (state.money >= 120 ? ((state.money -= 120), runElection(pos, 1.6)) : say("I could not afford the rally."))],
        ["Don't run", () => say("I skipped this election.")],
      ],
    });
  }

  function runElection(pos, effort) {
    const mine = scoreAcademic() * 0.3 + scorePopular() * 0.35 + scoreLeadership() * 0.2 + scoreClub() * 0.15;
    const rivals = classmates().map((c) => ({ name: npcName(c), v: npcOverall(c) + rint(-10, 12) }));
    rivals.sort((a, b) => b.v - a.v);
    const best = rivals[0];
    const myV = mine * effort + rint(0, 8);
    const s = SL();
    if (myV >= best.v) {
      s.council = { role: pos, since: yr() };
      bump("Leadership", 8);
      bump("Prestige", 4);
      popCard({
        tag: "Student Council",
        iconSrc: "school/golden-diploma.png",
        title: "You Won",
        lead: `You are the new <b>${pos}</b> of ${state.school.name}.`,
        rows: [["Beat", best.name], ["Votes", `${round(myV)} vs ${round(best.v)}`]],
        choices: [["Accept", () => {}]],
      });
    } else {
      bump("Leadership", 1);
      popCard({
        tag: "Student Council",
        iconSrc: "school/books.png",
        title: "You Lost",
        lead: `<b>${best.name}</b> won the race for ${pos}.`,
        choices: [["OK", () => {}]],
      });
    }
  }

  function civic(kind) {
    const s = SL();
    if (kind === "event") {
      bump("Extracurricular", 5);
      bump("Leadership", 4);
      state.school.popularity = clamp((state.school.popularity || 0) + 4, 0, 100);
      say("I organised a school event. It went well.");
    } else if (kind === "club") {
      bump("Academic", 3);
      bump("Leadership", 3);
      say("The council approved a new student club under my name.");
    } else {
      bump("Leadership", 3);
      s.record.service = (s.record.service || 0) + 1;
      say("I gave a speech at assembly.");
    }
    bump("Prestige", 2);
  }

  // ------------------------------------------------------------------ clubs
  const CLUBS = [
    ["science", "Science Club", "school/books.png", 0],
    ["debate", "Debate Club", "xc/language.png", 0],
    ["literature", "Literature Club", "school/books.png", 0],
    ["math", "Mathematics Club", "school/books.png", 0],
    ["drama", "Drama Club", "xc/drama.png", 0],
    ["music", "Music Club", "xc/party.png", 0],
    ["art", "Art Club", "xc/art.png", 0],
    ["chess", "Chess Club", "xc/nerd.png", 0],
    ["newspaper", "School Newspaper", "school/ledger.png", 0],
    ["yearbook", "Yearbook Committee", "school/golden-diploma.png", 0],
    ["environment", "Environmental Club", "xc/outdoors.png", 0],
    ["volunteer", "Volunteer Corps", "xc/habitat.png", 0],
    ["computer", "Computer Club", "xc/computer.png", 1990],
  ];

  function openClubs() {
    const s = SL();
    const rows = CLUBS.filter((c) => c[3] === 0 || yr() >= c[3])
      .map(([id, name, icon, gate]) => ({
        id,
        name,
        icon,
        joined: !!s.clubs[id],
      }));
    const html = rows.map((r) => `<div class="row" data-club="${r.id}"><img src="${r.icon}"><div class="t"><b>${r.name}</b><span>${r.joined ? "Member" : "Not a member"}</span></div>${CHEV}</div>`).join("");
    sTitle.textContent = "CLUBS & SOCIETIES";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchool;
    sList.innerHTML = `<div class="sec">Join or leave</div>${html}`;
    sList.querySelectorAll("[data-club]").forEach((el) => {
      el.onclick = () => {
        const row = rows.find((r) => r.id === el.dataset.club);
        const s2 = SL();
        if (s2.clubs[row.id]) {
          delete s2.clubs[row.id];
          say(`I left the ${row.name}.`);
        } else {
          s2.clubs[row.id] = { years: 0 };
          s2.record.clubYears = (s2.record.clubYears || 0) + 1;
          bump("Extracurricular", 3);
          bump(row.id === "volunteer" ? "Prestige" : "Academic", 2);
          say(`I joined the ${row.name}.`);
        }
        play("choice");
        openClubs();
      };
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ competitions
  const COMPS = [
    ["Debate", "xc/language.png", "debate", 0],
    ["Science Fair", "school/books.png", "science", 0],
    ["Mathematics Olympiad", "school/books.png", "math", 0],
    ["Spelling Bee", "school/books.png", "literature", 0],
    ["Writing Competition", "school/ledger.png", "literature", 0],
    ["Art Exhibition", "xc/art.png", "art", 0],
    ["Virtual Science Challenge", "xc/computer.png", "science", 2020],
  ];

  function openComps() {
    if (!canCompete()) {
      popCard({ tag: "Competitions", iconSrc: "school/books.png", title: "Too Young", lead: "School competitions start at 9.", choices: [["OK", () => {}]] });
      return;
    }
    const rows = COMPS.filter((c) => !c[3] || yr() >= c[3]);
    const html = rows.map(([name, icon]) => `<div class="row" data-comp="${name}"><img src="${icon}"><div class="t"><b>${name}</b><span>Enter and represent the school</span></div>${CHEV}</div>`).join("");
    sTitle.textContent = "COMPETITIONS";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML = `<div class="sec">Academic competitions</div>${html}`;
    sList.querySelectorAll("[data-comp]").forEach((el) => (el.onclick = () => {
      play("choice");
      runComp(rows.find((r) => r[0] === el.dataset.comp));
    }));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function clubBonus(id) {
    const s = SL();
    return s.clubs[id] ? 8 : 0;
  }

  function runComp(row) {
    const [name, , id] = row;
    const skill = clamp(scoreAcademic() * 0.7 + ((state.stats && state.stats.Smarts) || 0) * 0.3 + clubBonus(id) + rint(-10, 10), 0, 110);
    const field = Array.from({ length: rint(8, 20) }, () => rint(35, 100));
    const place = 1 + field.filter((v) => v > skill).length;
    const s = SL();
    s.comps.push({ name, place, year: yr() });
    s.record.service = (s.record.service || 0) + 1;
    if (place === 1) {
      bump("Academic", 6);
      bump("Prestige", 5);
      state.school.popularity = clamp((state.school.popularity || 0) + 5, 0, 100);
      giveAward(`1st Place: ${name}`, "You", yr());
      const rec = schoolHistory(true);
      rec.hall.push({ student: "You", what: `Won ${name}`, year: yr() });
      commitHistory(rec);
      popCard({ tag: "Competition", iconSrc: "school/golden-diploma.png", title: `${name}: Champion`, lead: `You won the ${name} for ${state.school.name}.`, rows: [["Place", "1st"], ["Entries", field.length + 1]], choices: [["Celebrate", () => {}]] });
    } else if (place <= 3) {
      bump("Academic", 3);
      popCard({ tag: "Competition", iconSrc: "school/books.png", title: `${name}: ${place}${place === 2 ? "nd" : "rd"} place`, lead: `You placed ${place} of ${field.length + 1}.`, choices: [["OK", () => {}]] });
    } else {
      popCard({ tag: "Competition", iconSrc: "school/books.png", title: name, lead: `You placed ${place} of ${field.length + 1}. Back to the books.`, choices: [["OK", () => {}]] });
    }
    openSchoolLife();
  }

  // ------------------------------------------------------------------ rankings / honour roll
  function openRankings() {
    const me = { name: "You", v: overallScore(), you: true };
    const others = classmates().map((c) => ({ name: npcName(c), v: npcOverall(c) }));
    const all = [me, ...others].sort((a, b) => b.v - a.v);
    const pos = all.findIndex((x) => x.you) + 1;
    const rows = all.slice(0, 12).map((x, i) => [`${i + 1}. ${x.you ? "You" : x.name}`, x.v]);
    popCard({
      tag: "Popularity Rankings",
      iconSrc: "xc/megaphone.png",
      title: `${state.school.name}`,
      lead: `You are ranked <b>#${pos}</b> of ${all.length}. Rankings mix grades, popularity, leadership and clubs.`,
      rows: rows.slice(0, 8),
      choices: [["Close", () => {}]],
    });
  }

  function openHonourRoll() {
    const rec = schoolHistory(true);
    const rep = Object.entries(rec.reps || {}).map(([k, v]) => [k, v]);
    const honour = rec.honour.slice(-8).map((h) => [`${h.student}`, `${h.year} · ${h.acad}%`]);
    const hall = rec.hall.slice(-8).map((h) => [`${h.student}`, `${h.what} (${h.year})`]);
    popCard({
      tag: "Honour Roll & Hall of Fame",
      iconSrc: "school/golden-diploma.png",
      title: rec.name,
      lead: honour.length || hall.length ? "Records from this school's past students." : "The boards are empty. Somebody has to be first.",
      rows: [...(rep.length ? [["School reputation", repAvg()]] : []), ...honour.slice(0, 5), ...hall.slice(0, 5)],
      choices: [["Close", () => {}]],
    });
  }

  function openAwards() {
    const s = SL();
    const list = s.awards.slice().reverse();
    sTitle.textContent = "TROPHY CASE";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML = list.length
      ? `<div class="row"><img src="school/awards/sa-01.png"><div class="t"><b>${list.length} award${list.length === 1 ? "" : "s"}</b><span>${new Set(list.map((a) => a.id)).size} different · ${s.comps.length} competition entries</span></div></div>` +
        '<div class="sec">Newest first</div>' +
        list
          .map(
            (a) =>
              `<div class="row"><img src="${a.art || artFor(a.id)}"><div class="t"><b>${a.id}</b><span>${a.year}${a.name && a.name !== "You" ? ` · ${a.name}` : ""}</span></div></div>`
          )
          .join("")
      : '<div class="row"><img src="school/awards/sa-01.png"><div class="t"><b>No awards yet</b><span>Grades, clubs and duties build your case. The ceremony is every year.</span></div></div>';
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ hub screen
  function openSchoolLife() {
    if (!inSchool()) return typeof openOccupation === "function" ? openOccupation() : void 0;
    const s = SL();
    const rec = schoolHistory(true);
    const row = (id, icon, title, sub) => `<div class="row" data-sl="${id}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${CHEV}</div>`;
    sTitle.textContent = "SCHOOL LIFE";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchool;
    sList.innerHTML =
      `<div class="row" data-sl="info"><img src="school/golden-diploma.png"><div class="t"><b>${state.school.name}</b>${sBar("Reputation", repAvg())}</div>${DOTS}</div>` +
      '<div class="sec">Competition and community</div>' +
      row("rank", "xc/megaphone.png", "Popularity Rankings", "<span>See where you stand</span>") +
      row("council", "school/ledger.png", "Student Council", `<span>${s.council ? s.council.role : "Elections and duties"}</span>`) +
      row("clubs", "xc/computer.png", "Clubs & Societies", `<span>${Object.keys(s.clubs).length} joined</span>`) +
      row("comps", "school/books.png", "Competitions", `<span>${s.comps.length} entered</span>`) +
      row("awards", "school/golden-diploma.png", "Your Awards", `<span>${s.awards.length} earned</span>`) +
      row("honour", "school/ledger.png", "Honour Roll", `<span>Hall of Fame of past students</span>`) +
      '<div class="sec">Campus life</div>' +
      row("cal", "xc/megaphone.png", "School Calendar", `<span>${CAL.filter((c) => (!c[3] || yr() >= c[3]) && !calDone(c[0])).length} events left this year</span>`) +
      row("prefect", "school/ledger.png", "Prefects & Duties", `<span>${s.prefect ? "You wear the badge" : "Apply for the badge"}</span>`) +
      row("social", "xc/party.png", "Social Life", `<span>${socialGroup()}</span>`) +
      row("paper", "school/pencil.png", "School Paper", `<span>${s.clubs.newspaper || s.clubs.yearbook ? (s.editor ? "Editor-in-Chief" : "On the team") : "Newspaper and yearbook"}</span>`) +
      row("schools", "school/golden-diploma.png", "School Rankings", "<span>Best schools around</span>");
    const act = {
      info: () =>
        popCard({
          tag: "School",
          iconSrc: "school/golden-diploma.png",
          title: state.school.name,
          lead: "Reputation of your school and how you shape it.",
          rows: REP_KEYS.map((k) => [k, s.rep[k]]),
          choices: [["Close", () => {}]],
        }),
      rank: openRankings,
      council: openElection,
      clubs: openClubs,
      comps: openComps,
      awards: openAwards,
      honour: openHonourRoll,
      cal: openCalendar,
      prefect: openPrefect,
      social: openSocial,
      paper: openPaper,
      schools: openSchoolRank,
    };
    sList.querySelectorAll("[data-sl]").forEach((el) => (el.onclick = () => {
      play("choice");
      (act[el.dataset.sl] || (() => {}))();
    }));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ calendar & traditions
  const CAL = [
    ["opening", "Opening Ceremony", "xc/megaphone.png", 0],
    ["awards", "Awards Ceremony", "school/golden-diploma.png", 0],
    ["expo", "Science & Arts Exhibition", "xc/art.png", 0],
    ["sports", "School Sports Day", "xc/football.png", 0],
    ["homecoming", "Homecoming", "xc/party.png", 1980],
    ["inter", "Inter-School Championship", "school/books.png", 0],
    ["rankings", "Annual School Rankings", "school/ledger.png", 0],
  ];
  const calDone = (id) => ((SL().cal || {})[yr()] || []).includes(id);
  function markDone(id) {
    const s = SL();
    s.cal ||= {};
    const a = (s.cal[yr()] ||= []);
    if (!a.includes(id)) a.push(id);
  }
  const era = () => (yr() < 1990 ? "printed" : yr() < 2005 ? "desktop" : yr() < 2015 ? "digital" : "online");

  function openCalendar() {
    const rows = CAL.filter((c) => !c[3] || yr() >= c[3]);
    const html = rows
      .map(([id, name, icon]) => `<div class="row" data-cal="${id}"><img src="${icon}"><div class="t"><b>${name}</b><span>${calDone(id) ? "Done this year" : "Take part"}</span></div>${CHEV}</div>`)
      .join("");
    sTitle.textContent = "SCHOOL CALENDAR";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML = `<div class="sec">${yr()} school year</div>${html}`;
    sList.querySelectorAll("[data-cal]").forEach((el) => (el.onclick = () => {
      play("choice");
      (CAL_EVENTS[el.dataset.cal] || (() => {}))();
    }));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  const CAL_EVENTS = {
    opening() {
      if (calDone("opening")) return popCard({ tag: "Calendar", iconSrc: "xc/megaphone.png", title: "Opening Ceremony", lead: "The school year already started.", choices: [["OK", () => {}]] });
      markDone("opening");
      s2Speech("intro");
      bump("Leadership", 2);
      bump("Prestige", 1);
      state.school.popularity = clamp((state.school.popularity || 0) + 2, 0, 100);
      popCard({ tag: "Calendar", iconSrc: "xc/megaphone.png", title: "Opening Ceremony", lead: `A new year at ${state.school.name}. You stood up and introduced yourself.`, rows: [["Year", yr()]], choices: [["Back", openCalendar]] });
    },
    awards() {
      ceremony();
      markDone("awards");
    },
    expo() {
      if (calDone("expo")) return popCard({ tag: "Exhibition", iconSrc: "xc/art.png", title: "Already shown", lead: "Your project is already on display this year.", choices: [["OK", () => {}]] });
      jCard({
        tag: "Exhibition",
        iconSrc: "xc/art.png",
        title: "Pick your project",
        lead: "The school hall fills with stands. What do you present?",
        choices: [
          ["Volcano model", () => expoRun("science")],
          ["Photography series", () => expoRun("art")],
          ["Poetry wall", () => expoRun("literature")],
        ],
      });
    },
    sports() {
      if (calDone("sports")) return popCard({ tag: "Sports Day", iconSrc: "xc/football.png", title: "Sports Day", lead: "Your events are over for this year.", choices: [["OK", () => {}]] });
      jCard({
        tag: "Sports Day",
        iconSrc: "xc/football.png",
        title: "Which event?",
        lead: "Classes compete all afternoon.",
        choices: [
          ["100m sprint", () => sportsRun("sprint")],
          ["Football match", () => sportsRun("football")],
          ["Relay race", () => sportsRun("relay")],
        ],
      });
    },
    homecoming() {
      if (calDone("homecoming")) return popCard({ tag: "Homecoming", iconSrc: "xc/party.png", title: "Homecoming", lead: "The gym is already swept clean.", choices: [["OK", () => {}]] });
      markDone("homecoming");
      bump("Extracurricular", 3);
      bump("Prestige", 2);
      state.school.popularity = clamp((state.school.popularity || 0) + 6, 0, 100);
      popCard({ tag: "Homecoming", iconSrc: "xc/party.png", title: "Homecoming Night", lead: "Former students came back. You talked with alumni and danced until the lights went out.", rows: [["Popularity", "+"]], choices: [["Back", openCalendar]] });
    },
    inter() {
      runInterSchool();
      markDone("inter");
    },
    rankings() {
      markDone("rankings");
      openSchoolRank();
    },
  };

  function s2Speech() {
    const p = (state.school && state.school.popularity) || 0;
    if (p > 60) say("People clapped when they heard my name.");
    else if (p > 25) say("A few classmates waved at me.");
    else say("Nobody really noticed me. Yet.");
  }

  function expoRun(kind) {
    markDone("expo");
    const skill = clamp(scoreAcademic() * 0.6 + clubBonus(kind) + rint(0, 25), 0, 110);
    const rivals = classmates().slice(0, 6).map((c) => ({ n: npcName(c), v: npcState(c).acad + rint(0, 20) }));
    const place = 1 + rivals.filter((r) => r.v > skill).length;
    const s = SL();
    if (place === 1) {
      bump("Academic", 5);
      bump("Extracurricular", 4);
      giveAward(`Best Project: ${kind === "science" ? "Science" : kind === "art" ? "Art" : "Literature"}`, "You", yr());
      s.record.service = (s.record.service || 0) + 1;
      popCard({ tag: "Exhibition", iconSrc: "xc/art.png", title: "Best in show", lead: `Your ${kind} project won the school exhibition.`, rows: [["Place", "1st"]], choices: [["Back", openCalendar]] });
    } else {
      bump("Extracurricular", 2);
      popCard({ tag: "Exhibition", iconSrc: "xc/art.png", title: "Exhibition", lead: `You finished ${place} of ${rivals.length + 1}. ${rivals[0].n} took first place.`, choices: [["Back", openCalendar]] });
    }
  }

  function sportsRun(kind) {
    markDone("sports");
    const h = (state.stats && state.stats.Health) || 30;
    const skill = clamp(h * 0.8 + clubBonus("athletics") + rint(-10, 25), 0, 110);
    const field = Array.from({ length: rint(10, 26) }, () => rint(25, 100));
    const place = 1 + field.filter((v) => v > skill).length;
    if (place === 1) {
      bump("Sports", 6);
      bump("Prestige", 3);
      state.school.popularity = clamp((state.school.popularity || 0) + 5, 0, 100);
      giveAward(`Sports Day Champion: ${kind}`, "You", yr());
      popCard({ tag: "Sports Day", iconSrc: "xc/football.png", title: "First place", lead: `You won the ${kind} on Sports Day.`, choices: [["Back", openCalendar]] });
    } else {
      bump("Sports", 2);
      popCard({ tag: "Sports Day", iconSrc: "xc/football.png", title: `${kind}: ${place} of ${field.length + 1}`, lead: "Your class cheered anyway.", choices: [["Back", openCalendar]] });
    }
  }

  // ------------------------------------------------------------------ prefects
  function openPrefect() {
    const s = SL();
    const okAcad = (s.rep.Academic || 0) >= 55;
    const okDisc = (s.rep.Discipline || 0) >= 55;
    const canApply = isHS() && !s.prefect && okAcad && okDisc;
    const duties = [
      ["halls", "Patrol the halls"],
      ["library", "Supervise the library"],
      ["mentor", "Mentor a younger student"],
      ["event", "Help run a school event"],
    ];
    const html =
      `<div class="sec">${s.prefect ? `Prefect since ${s.prefect.year}` : "Appointment"}</div>` +
      (s.prefect
        ? duties.map(([id, name]) => `<div class="row" data-duty="${id}"><img src="school/ledger.png"><div class="t"><b>${name}</b><span>${(s.duty || []).includes(`${id}${yr()}`) ? "Done this year" : "Duty"}</span></div>${CHEV}</div>`).join("")
        : `<div class="row" data-apply="1"><img src="school/ledger.png"><div class="t"><b>Apply for prefect</b><span>${canApply ? "Ask the head teacher" : "Needs High School, 55 Academic and 55 Discipline"}</span></div>${CHEV}</div>`);
    sTitle.textContent = "PREFECTS & DUTIES";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML = html;
    sList.querySelectorAll("[data-apply],[data-duty]").forEach((el) => (el.onclick = () => {
      play("choice");
      if (el.dataset.apply) {
        if (!canApply) return popCard({ tag: "Prefect", iconSrc: "school/ledger.png", title: "Not yet", lead: "You need High School and a strong academic and discipline record.", choices: [["Back", openPrefect]] });
        const chanceOk = clamp(30 + (s.rep.Academic || 0) * 0.4 + (s.rep.Discipline || 0) * 0.3, 0, 95) / 100;
        if (chance(chanceOk)) {
          s.prefect = { year: yr() };
          bump("Leadership", 8);
          bump("Discipline", 4);
          giveAward("School Prefect", "You", yr());
          popCard({ tag: "Prefect", iconSrc: "school/ledger.png", title: "You are a prefect", lead: "The head teacher pinned a badge on you this morning.", choices: [["Back", openPrefect]] });
        } else popCard({ tag: "Prefect", iconSrc: "school/ledger.png", title: "Turned down", lead: "Another student got the badge this year.", choices: [["Back", openPrefect]] });
      } else {
        const key = `${el.dataset.duty}${yr()}`;
        s.duty ||= [];
        if (s.duty.includes(key)) return;
        s.duty.push(key);
        bump("Leadership", 2);
        bump("Discipline", 2);
        s.record.service = (s.record.service || 0) + 1;
        say(any(["I broke up a fight by the lockers.", "I helped a lost first-year find their class.", "I took my turn on hall duty.", "I ran the queue at the canteen."]));
        openPrefect();
      }
    }));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ social life
  const SOCIAL = [
    ["dance", "School Dance", "xc/party.png", 0, 0],
    ["trip", "School Trip", "xc/outdoors.png", 0, 80],
    ["party", "House Party", "xc/party.png", 1990, 40],
    ["festival", "Online School Festival", "xc/computer.png", 2020, 0],
  ];

  function socialGroup() {
    const s = SL();
    const a = (s.rep.Academic || 0) > 65;
    const sport = (s.rep.Sports || 0) > 60;
    const pop = scorePopular() > 65;
    if (a && pop) return "Honour Society";
    if (a) return "Study Circle";
    if (sport) return "Athletes";
    if (pop) return "Popular Crowd";
    if ((s.rep.Extracurricular || 0) > 55) return "Club Kids";
    return "Mixed Group";
  }

  function openSocial() {
    const s = SL();
    const events = SOCIAL.filter((e) => !e[3] || yr() >= e[3]).map(([id, name, icon, , cost]) => ({ id, name, icon, cost }));
    const rows = events.map((e) => `<div class="row" data-soc="${e.id}"><img src="${e.icon}"><div class="t"><b>${e.name}</b><span>${calDone("s" + e.id) ? "Done this year" : e.cost ? `Cost ${usd(e.cost)}` : "Free"}</span></div>${CHEV}</div>`).join("");
    const rivals = (s.rivals || []).slice(-4);
    sTitle.textContent = "SOCIAL LIFE";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML =
      `<div class="row" data-socinfo="1"><img src="xc/party.png"><div class="t"><b>Your circle: ${socialGroup()}</b>${sBar("Popularity", scorePopular())}</div>${DOTS}</div>` +
      '<div class="sec">Events</div>' +
      rows +
      (rivals.length ? '<div class="sec">Rivals</div>' + rivals.map((r) => `<div class="row"><img src="xc/language.png"><div class="t"><b>${r.name}</b><span>${r.why}</span></div></div>`).join("") : "");
    sList.querySelectorAll("[data-soc]").forEach((el) => (el.onclick = () => {
      play("choice");
      socialGo(events.find((e) => e.id === el.dataset.soc));
    }));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function socialGo(ev) {
    if (!ev) return;
    const key = "s" + ev.id;
    if (calDone(key)) return popCard({ tag: "Social life", iconSrc: ev.icon, title: ev.name, lead: "That already happened this year.", choices: [["Back", openSocial]] });
    if (ev.cost && (state.money || 0) < ev.cost) return popCard({ tag: "Social life", iconSrc: ev.icon, title: ev.name, lead: "You cannot afford it.", choices: [["Back", openSocial]] });
    if (ev.cost) state.money -= ev.cost;
    markDone(key);
    const gain = rint(3, 9);
    state.school.popularity = clamp((state.school.popularity || 0) + gain, 0, 100);
    bump("Extracurricular", 2);
    const s = SL();
    if (chance(0.35)) {
      const r = classmates()[rint(0, Math.max(0, classmates().length - 1))];
      if (r) {
        s.rivals ||= [];
        if (s.rivals.length < 6 && !s.rivals.some((x) => x.name === npcName(r))) s.rivals.push({ name: npcName(r), why: `Rivalry since the ${ev.name.toLowerCase()}` });
      }
    }
    popCard({ tag: "Social life", iconSrc: ev.icon, title: ev.name, lead: `${any(["A great night.", "People will talk about it for weeks.", "You stayed until the end.", "You made new friends."])}`, rows: [["Popularity", `+${gain}`]], choices: [["Back", openSocial]] });
  }

  // ------------------------------------------------------------------ school paper & yearbook
  function openPaper() {
    const s = SL();
    const member = s.clubs.newspaper || s.clubs.yearbook;
    const posts = (s.record.articles || 0);
    const editor = s.editor;
    const label = era() === "printed" ? "printed copies" : era() === "desktop" ? "desktop publishing" : era() === "digital" ? "the school website" : "online and social media";
    const html = member
      ? `<div class="row" data-paper="article"><img src="school/pencil.png"><div class="t"><b>Write an article</b><span>${posts} published</span></div>${CHEV}</div>` +
        `<div class="row" data-paper="interview"><img src="school/ledger.png"><div class="t"><b>Interview a student</b><span>Get a quote for the paper</span></div>${CHEV}</div>` +
        (editor
          ? `<div class="row" data-paper="yearbook"><img src="school/golden-diploma.png"><div class="t"><b>Edit the yearbook</b><span>Photos, awards and memories</span></div>${CHEV}</div>`
          : `<div class="row" data-paper="editor"><img src="school/golden-diploma.png"><div class="t"><b>Ask to be editor-in-chief</b><span>Needs 2 published articles</span></div>${CHEV}</div>`)
      : `<div class="row"><img src="school/pencil.png"><div class="t"><b>You are not on the team</b><span>Join the School Newspaper or Yearbook in Clubs</span></div></div>`;
    sTitle.textContent = "SCHOOL PAPER";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML = `<div class="sec">Published through ${label}</div>${html}`;
    sList.querySelectorAll("[data-paper]").forEach((el) => (el.onclick = () => {
      play("choice");
      const a = el.dataset.paper;
      if (a === "article") {
        s.record.articles = posts + 1;
        bump("Academic", 2);
        bump("Extracurricular", 3);
        bump("Prestige", 2);
        say(`My article is in the ${era() === "printed" ? "paper" : "online edition"}.`);
        openPaper();
      } else if (a === "interview") {
        bump("Leadership", 1);
        const c = classmates()[rint(0, Math.max(0, classmates().length - 1))];
        say(c ? `${npcName(c)} gave me a good quote about the new timetable.` : "Nobody had anything to say.");
        openPaper();
      } else if (a === "editor") {
        if (posts < 2) return say("The teacher says I need more published work first.");
        s.editor = { year: yr() };
        bump("Leadership", 6);
        giveAward("Editor-in-Chief", "You", yr());
        say("I run the paper now.");
        openPaper();
      } else {
        bump("Prestige", 3);
        const rec = schoolHistory(true);
        rec.yearbook = (rec.yearbook || 0) + 1;
        commitHistory(rec);
        say(`The ${yr()} yearbook is finished.`);
        openPaper();
      }
    }));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ inter-school
  const RIVAL_SCHOOLS = ["Northside High", "St. Mary's Academy", "Riverside High", "Eastfield Prep", "Oakwood High"];

  function schoolStrength(rec) {
    const r = rec.reps || {};
    return round(REP_KEYS.reduce((t, k) => t + (r[k] || 40), 0) / REP_KEYS.length);
  }

  function runInterSchool() {
    const rec = schoolHistory(true);
    const mine = clamp(schoolStrength(rec) + overallScore() * 0.15 + rint(-8, 8), 0, 110);
    const rivals = RIVAL_SCHOOLS.map((n) => ({ n, v: rint(35, 100) }));
    const place = 1 + rivals.filter((r) => r.v > mine).length;
    const s = SL();
    s.record.service = (s.record.service || 0) + 1;
    if (place === 1) {
      bump("Prestige", 8);
      bump("Academic", 4);
      rec.reps.Prestige = clamp((rec.reps.Prestige || 40) + 6, 0, 100);
      rec.hall.push({ student: "You", what: `Led ${state.school.name} to the inter-school title`, year: yr() });
      commitHistory(rec);
      giveAward("Inter-School Champion", "You", yr());
      popCard({ tag: "Inter-school", iconSrc: "school/golden-diploma.png", title: "School champions", lead: `${state.school.name} beat ${rivals.length} schools.`, rows: [["Place", "1st"]], choices: [["Back", openCalendar]] });
    } else {
      bump("Prestige", 2);
      commitHistory(rec);
      const w = rivals.slice().sort((a, b) => b.v - a.v)[0].n;
      popCard({ tag: "Inter-school", iconSrc: "school/books.png", title: `Place ${place}`, lead: `${w} won this year. ${state.school.name} placed ${place} of ${rivals.length + 1}.`, choices: [["Back", openCalendar]] });
    }
  }

  function openSchoolRank() {
    const h = hist();
    const list = Object.entries(h).map(([k, rec]) => ({ name: rec.name || k, v: schoolStrength(rec), me: k === schoolKey() }));
    if (!list.some((x) => x.me)) list.push({ name: (state.school && state.school.name) || "Your school", v: schoolStrength(schoolHistory(false)), me: true });
    list.sort((a, b) => b.v - a.v);
    sTitle.textContent = "SCHOOL RANKINGS";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchoolLife;
    sList.innerHTML = '<div class="sec">By overall reputation</div>' + list.map((x, i) => `<div class="row"><img src="school/${x.me ? "golden-diploma" : "high-school"}.png"><div class="t"><b>${i + 1}. ${x.name}</b>${sBar("Reputation", x.v)}</div></div>`).join("");
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ hook the school screen
  function addRow() {
    if (!inSchool() || !sList) return;
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `<img src="school/golden-diploma.png"><div class="t"><b>School Life</b>${sBar("Reputation", repAvg())}</div>${CHEV}`;
    row.onclick = () => {
      play("choice");
      openSchoolLife();
    };
    const first = sList.children[0];
    if (first && first.nextSibling) sList.insertBefore(row, first.nextSibling);
    else sList.appendChild(row);
  }

  function hook() {
    if (typeof openSchool !== "function") return setTimeout(hook, 200);
    if (openSchool.__schoolLife) return;
    const prev = openSchool;
    openSchool = function () {
      const r = prev.apply(this, arguments);
      try {
        if (inSchool()) addRow();
      } catch (e) {
        console.warn("[school-life]", e);
      }
      return r;
    };
    openSchool.__schoolLife = true;
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("ageBtn");
    if (typeof state === "undefined" || typeof jCard !== "function" || !btn) return setTimeout(boot, 250);
    hook();
    btn.addEventListener("click", () =>
      setTimeout(() => {
        try {
          ceremony();
        } catch (e) {
          console.warn("[school-life]", e);
        }
      }, 1200),
    );
    // count skips for the attendance award
    if (typeof schoolAction === "function") {
      const prevA = schoolAction;
      schoolAction = function (e) {
        try {
          if (inSchool() && e === "skip") SL().record.skips = (SL().record.skips || 0) + 1;
        } catch {}
        return prevA.apply(this, arguments);
      };
    }
    console.log("[school-life] loaded");
  }
  boot();

  window.FL_SCHOOL_LIFE = {
    open: openSchoolLife,
    ceremony,
    scores: { academic: scoreAcademic, popular: scorePopular, leadership: scoreLeadership, service: scoreService, overall: overallScore },
    history: () => schoolHistory(false),
    clubs: CLUBS,
  };
})();
