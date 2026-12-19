/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
// Cult / Commune expansion: start a cult, recruit followers, run a commune, ceremonies, outreach, workshops and yearly ledgers.
(() => {
  "use strict";
  const IC = {
    cult: "mkt/cult.png",
    candle: "emoji/1f56f-fe0f.png",
    doc: "emoji/1f4dc.png",
    party: "emoji/1f389.png",
    pray: "emoji/1f9d8.png",
    receipt: "emoji/1f9fe.png",
    church: "emoji/26ea.png",
    love: "emoji/1f91d.png",
    money: "emoji/1f4b0.png",
  };
  const PLOTS = [
    { id: "hermitage", name: "Hermitage", price: 25000, appeal: 20, dwell: 4, build: 1, upkeep: 1200 },
    { id: "lodge", name: "Hunting Lodge", price: 60000, appeal: 35, dwell: 5, build: 2, upkeep: 2500 },
    { id: "retreat", name: "Retreat", price: 150000, appeal: 50, dwell: 6, build: 2, upkeep: 6000 },
    { id: "sanctuary", name: "Sanctuary", price: 400000, appeal: 70, dwell: 8, build: 3, upkeep: 15000 },
    { id: "compound", name: "Compound", price: 1000000, appeal: 90, dwell: 10, build: 3, upkeep: 40000 },
  ];
  const PHIL = {
    Alien: "We are not alone, and the mothership is coming.",
    "Anti Establishment": "Question everything. Especially the government.",
    Armageddon: "The end is near. Only the commune will survive.",
    "New Age": "Crystals, energy and infinite positivity.",
  };
  const DOCTRINES = [
    "Followers may not listen to recorded music",
    "Followers must give up all earthly possessions",
    "Followers must wear only white on Sundays",
    "No follower may eat meat on a full moon",
    "Every follower must meditate for one hour a day",
    "Followers may not celebrate birthdays",
    "Followers must shave their heads",
    "Followers must not watch television",
    "All decisions are made by the leader alone",
    "Followers must donate their savings to the commune",
    "Followers must wake before sunrise",
    "No follower may speak to outsiders without permission",
    "Marriage must be arranged by the commune",
    "Followers must chant the mantra at dawn and dusk",
    "No follower may cut their hair",
    "Children are raised by the commune, not by parents",
    "Followers must work the land every weekend",
    "No alcohol, no sugar, no joy outside the commune",
  ];
  const HONORIFICS = [
    "Supreme Leader",
    "Guru",
    "Prophet",
    "His Holiness",
    "Her Holiness",
    "The Enlightened One",
    "Most High",
    "Father",
    "Mother",
    "The Ascended",
    "Brother",
    "Sister",
  ];
  const TOTEMS = ["A white candle", "A crystal skull", "A comet", "A serpent", "The sun", "The moon", "A sacred tree", "An alien glyph", "A golden cow", "A black mirror"];
  const CULT_NAMES = [
    "Church of the Cosmos",
    "The Order of the Dawn",
    "Children of the Comet",
    "The New Eden",
    "The Solar Temple",
    "The Silent Flame",
    "The Astral Family",
    "The Garden of Light",
    "The Path of Return",
    "The Higher Family",
    "The Luminous Order",
    "The Infinite Circle",
  ];
  const LOCATIONS = ["A supermarket", "A shopping mall", "A city park", "The beach", "A gym", "A college campus", "A concert", "Downtown", "An airport", "Outside a prison"];
  const MESSAGES = [
    "Come hear the truth about the universe",
    "We have the answers you are looking for",
    "The end is coming. Join us and be saved",
    "Free food, free love, free wisdom",
    "The aliens/God/the crystals chose us. You are next",
    "Leave your old life behind for 24 hours",
  ];
  const BUILDINGS = [
    { name: "Meditation Yard", cost: 15000, appeal: 4 },
    { name: "Assembly Hall", cost: 30000, appeal: 6 },
    { name: "Amphitheater", cost: 50000, appeal: 8 },
    { name: "Communal Library", cost: 40000, appeal: 7 },
    { name: "Sacred Garden", cost: 10000, appeal: 3 },
    { name: "Temple", cost: 120000, appeal: 15 },
    { name: "Healing Center", cost: 70000, appeal: 10 },
  ];
  const PRODUCTS = [
    { name: "Candles", value: 250 },
    { name: "T-shirts", value: 180 },
    { name: "Essential Oils", value: 320 },
    { name: "Holy Books", value: 280 },
    { name: "Talismans", value: 400 },
    { name: "Homemade Jam", value: 120 },
  ];
  const PLACES = [
    { name: "The commune gate", mult: 1 },
    { name: "The local market", mult: 1.5 },
    { name: "Online", mult: 2 },
  ];
  const TOPICS = [
    "The coming ascension",
    "Why the outside world is a lie",
    "The leader's divine mission",
    "Detoxifying your soul",
    "The commune's sacred history",
    "Prosperity through giving",
  ];
  const FEE_OPTS = ["$0", "$25", "$50", "$100", "$250", "$500", "$1,000"];
  const FEE_VALS = [0, 25, 50, 100, 250, 500, 1000];
  const RECRUIT_LIMIT = 4;
  const MSG_BONUS = [0.04, 0.02, 0.05, 0.07, 0.01, 0.03];
  const CONTRACTOR_NAMES = [
    "Rusty Nail Builders",
    "Apex Sacred Structures",
    "Brother Bob's Construction",
    "Corner Cut Contracting",
    "Temple & Stone Co.",
    "Quick Buck Builders",
    "Halo Concrete Works",
    "Honest Joe's Repairs",
    "Zion Heavy Works",
    "Discount Sheds & More",
    "Covenant Craft",
    "Two Brothers & a Van",
    "Golden Hammer LLC",
    "Backyard Builds",
  ];

  const i = (e) => e.charAt(0).toUpperCase() + e.slice(1);
  const num = (e) => Math.max(0, Math.min(100, Math.round(e)));
  const nm = (p) => `${p.first} ${p.last}`;
  const seed = () => (chance(0.5) ? "m" : "f");
  const esc = (t) => String(t).replace(/[<>"&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", '"': "&quot;", "&": "&amp;" })[c]);
  const c = () => {
    const s = state.cult;
    if (!s || typeof s !== "object" || Array.isArray(s)) return s;
    for (const k of ["communards", "candidates", "buildings", "doctrines"]) if (!Array.isArray(s[k])) s[k] = [];
    if (!s.used || typeof s.used !== "object" || Array.isArray(s.used)) s.used = {};
    if (!s.ledger || typeof s.ledger !== "object" || Array.isArray(s.ledger))
      s.ledger = { gained: 0, lost: 0, revenue: 0, expenses: 0, net: 0, total: 0, loyalty: 60, age: state.age };
    for (const k of ["followers", "loyalty", "appeal", "charisma", "feeEntry", "feeAnnual", "mortgage"])
      if (typeof s[k] !== "number" || !Number.isFinite(s[k])) s[k] = 0;
    s.communards = s.communards.filter((m) => m && typeof m === "object");
    s.candidates = s.candidates.filter((m) => m && typeof m === "object");
    s.buildings = s.buildings.filter((b) => b && typeof b === "object");
    if (!PHIL[s.philosophy]) s.philosophy = "New Age";
    if (!PLOTS.some((p) => p.id === s.plot)) s.plot = "hermitage";
    if (typeof s.on !== "boolean") s.on = !!s.on;
    return s;
  };
  const plotOf = (s) => PLOTS.find((p) => p.id === s.plot) || PLOTS[0];
  const O = (k) => (c().used || {})[k] === state.age;
  const R = (k) => ((c().used ||= {})[k] = state.age);
  const mO = (m, k) => m.used && m.used[k] === state.age;
  const mR = (m, k) => ((m.used ||= {})[k] = state.age);
  const recruitsLeft = (s) => Math.max(0, RECRUIT_LIMIT - (s && s.recruitYear === state.age ? s.recruitsYear || 0 : 0));
  const inviteOdds = (m, s) =>
    Math.max(10, Math.min(95, Math.round(40 + ((m.loyalty || 0) - 40) * 0.7 + ((s.charisma || 0) - 50) * 0.2 - (s.feeEntry > 200 ? 8 : 0))));

  let q = null;
  const G = () => q && screen.classList.contains("open") && !state.dead && q();
  const card = (e) => jCard({ tag: "Cult", ...e });
  const N = (title, text, extra = "") => {
    renderStats();
    notice(title, text, () => G(), !0, extra);
  };
  const bar = (label, v, col) =>
    `<div class="rel">${label} <i><u style="width:${Math.max(v, 3)}%${col ? `;background:${col}` : ""}"></u></i></div>`;

  function form({ icon, title, lead, sels = [], btn = "Do it", onGo }) {
    ev.classList.remove("death18");
    ev.innerHTML = `<div class="jm-x" id="cX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Cult</div>
      <h4><img src="${icon}" alt=""><span>${title}</span></h4><div class="lead">${lead}</div>
      ${sels
        .map(
          ([lab, list, sel = 0], k) =>
            `<label class="hr-lab">${lab}</label><div class="hr-sel"><select id="cS${k}">${list
              .map((v, j) => `<option value="${j}"${j === sel ? " selected" : ""}>${esc(v)}</option>`)
              .join("")}</select></div>`,
        )
        .join("")}
      <button class="jm-apply ev-btn" id="cGo">${btn}</button>`;
    ev.style.overflow = "visible";
    const close = () => {
      evWrap.classList.remove("open");
      ev.style.overflow = "";
    };
    document.getElementById("cX").onclick = () => {
      play("dismiss");
      close();
    };
    document.getElementById("cGo").onclick = () => {
      const vals = sels.map((_, k) => +document.getElementById(`cS${k}`).value);
      close();
      onGo(vals);
    };
    evWrap.classList.add("open");
  }

  function showScreen(title, html, bind, back) {
    q = back || openCult;
    sTitle.textContent = title;
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = () => {
      play("choice");
      (back || openCult)();
    };
    sList.innerHTML = html;
    bind && bind();
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function genFollower(minLoy = 35, maxLoy = 90) {
    const p = person(18, 70);
    return {
      first: p.first,
      last: p.last,
      g: p.g,
      age: p.age,
      off: p.age - state.age,
      look: p.look,
      job: any(["Unemployed", "Cashier", "Waiter", "Student", "Nurse", "Teacher", "Accountant", "Barista", "Driver", "Artist", "Programmer", "Janitor"]),
      netWorth: 1000 * rint(1, 400),
      loyalty: rint(minLoy, maxLoy),
      crazy: rint(5, 95),
      rank: "Neophyte",
      years: 0,
    };
  }
  function fillCandidates(min = 4) {
    const s = c();
    while (s.candidates.length < min)
      s.candidates.push({ ...genFollower(), years: rint(0, 4), netWorth: 1000 * rint(1, 600) });
    if (s.candidates.length > 6) s.candidates.length = 6;
  }

  // ---------------------------------------------------------------- creation
  function startCult() {
    const plotOpts = PLOTS.map((p) => `${p.name} — ${usd(p.price)} · Appeal ${p.appeal} · ${p.dwell} beds · ${p.build} builds`);
    const nameIdx = rint(0, CULT_NAMES.length - 1);
    const allSels = [
      ["Pick your plot:", plotOpts],
      ["Name your cult:", CULT_NAMES, nameIdx],
      ["Philosophy:", Object.keys(PHIL)],
      ["Doctrine rule 1:", DOCTRINES],
      ["Doctrine rule 2:", DOCTRINES, rint(0, DOCTRINES.length - 1)],
      ["Doctrine rule 3:", DOCTRINES, rint(0, DOCTRINES.length - 1)],
      ["What will followers call you?", HONORIFICS],
      ["Pick a totem:", TOTEMS],
      ["Entry fee:", FEE_OPTS, 1],
      ["Annual fee:", FEE_OPTS, 2],
    ];
    const finish = ([pi, ni, phi, d1, d2, d3, hi, ti, fi, ai]) => {
        const plot = PLOTS[pi];
        let mortgage = 0;
        if (state.money >= plot.price) state.money -= plot.price;
        else {
          const down = Math.round(plot.price * 0.2);
          if (state.money < down)
            return notice(
              "Can't afford it",
              `You need ${usd(plot.price)} in cash or ${usd(down)} as a down payment for a mortgage on the ${plot.name}.`,
              null,
              !0,
            );
          state.money -= down;
          mortgage = plot.price - down;
        }
        const s = (state.cult = {
          on: !0,
          name: CULT_NAMES[ni],
          philosophy: Object.keys(PHIL)[phi],
          honorific: HONORIFICS[hi],
          totem: TOTEMS[ti],
          doctrines: [...new Set([DOCTRINES[d1], DOCTRINES[d2], DOCTRINES[d3]])],
          plot: plot.id,
          appeal: plot.appeal,
          followers: rint(2, 7),
          communards: [],
          candidates: [],
          buildings: [],
          loyalty: 58,
          charisma: num(50 + (state.stats.Looks - 50) / 4 + (state.stats.Smarts - 50) / 4),
          feeEntry: FEE_VALS[fi],
          feeAnnual: FEE_VALS[ai],
          mortgage,
          founded: state.age,
          used: {},
          workshop: null,
          ledger: { gained: 0, lost: 0, revenue: 0, expenses: 0, net: 0, total: 0, loyalty: 58, age: state.age },
          last: {},
        });
        fillCandidates();
        play("feedbackIn");
        say(`I founded a cult called ${s.name} in a ${plot.name.toLowerCase()}.`);
        notice(
          "Cult founded",
          `You are now the ${s.honorific} of <b>${esc(s.name)}</b>.<br><br>Philosophy: ${esc(s.philosophy)}. Your first followers have already moved in.`,
          () => {
            state.cult && state.cult.on && !state.dead && openCult();
          },
          !0,
        );
    };
    const step2 = (first) => {
      form({
        icon: IC.cult,
        title: "Found a Cult",
        lead: "Step 2 of 2 — Set your rules, totem and fees.",
        sels: allSels.slice(5),
        btn: "Found the cult",
        onGo: (rest) => finish([...first, ...rest]),
      });
    };
    form({
      icon: IC.cult,
      title: "Found a Cult",
      lead: "Step 1 of 2 — Pick a plot and shape your doctrine.<br><br>You can buy the plot with cash, or with a mortgage (20% down, paid yearly).",
      sels: allSels.slice(0, 5),
      btn: "Next",
      onGo: step2,
    });
  }

  // ---------------------------------------------------------------- main menu
  function openCult() {
    const s = c();
    if (!s || !s.on) return startCult();
    const plot = plotOf(s);
    const row = (id, ico, title, desc, dis) =>
      `<div class="row${dis ? " dis" : ""}" data-cc="${id}"><img src="${ico}"><div class="t"><b>${title}</b><span>${desc}</span></div>${dis ? "" : DOTS}</div>`;
    const sec = (t) => `<div class="sec">${t}</div>`;
    q = openCult;
    sTitle.textContent = "CULT";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = () => {
      q = null;
      openActivities();
    };
    const L = s.ledger || {};
    sList.innerHTML =
      `<div class="row sm" data-ci="1"><img src="${IC.cult}"><div class="t"><b>${esc(s.name)} <em>(${esc(s.philosophy)})</em></b>${bar("Loyalty", s.loyalty)}${bar("Appeal", s.appeal)}</div>${DOTS}</div>` +
      `<div class="row sm dis"><img src="${IC.receipt}"><div class="t"><b>${s.honorific} · ${s.followers} followers · ${s.communards.length}/${plot.dwell} communards</b><span>Last year: ${L.total ?? s.followers} followers · ${usd(L.net || 0)} net</span></div></div>` +
      sec("Activities") +
      row("recruit", IC.candle, "Recruit", recruitsLeft(s) <= 0 ? "No recruiting trips left this year" : `Preach in public and gain followers (${recruitsLeft(s)}/${RECRUIT_LIMIT} trips left this year)`, recruitsLeft(s) <= 0) +
      row("selection", IC.love, "Selection", "Pick followers to live in the commune") +
      row("communards", IC.pray, "Communards", s.communards.length ? `${s.communards.length} people live on your plot` : "Nobody lives here yet") +
      row("outreach", "mkt/outdoor.png", "Outreach Mission", s.communards.length < 2 ? "Needs at least 2 communards" : "Recruit followers around the world", s.communards.length < 2) +
      row("ceremony", IC.party, "Ceremonies", "Perform a cult ceremony") +
      row("teach", IC.doc, "Teach", "Give your followers a sermon") +
      row("build", "mkt/investor.png", "Construct", s.buildings.length >= plot.build ? "No room for more buildings" : `Build a structure (${s.buildings.length}/${plot.build})`, s.buildings.length >= plot.build) +
      row("structures", IC.church, "Structures", s.buildings.length ? "Visit your buildings with followers" : "Nothing built yet", !s.buildings.length) +
      row("workshop", "mkt/business.png", "Workshop", s.workshop ? `Making ${s.workshop.product.toLowerCase()} (${s.workshop.daysLeft} days left)` : "Make merchandise to sell") +
      sec("Management") +
      row("fees", IC.receipt, "Membership & Ledger", `Entry ${usd(s.feeEntry)} · Annual ${usd(s.feeAnnual)}`) +
      row("doctrine", IC.doc, "Doctrine", `${s.doctrines.length} rules`) +
      row("phil", IC.pray, "Philosophy", esc(s.philosophy)) +
      row("rebrand", IC.party, "Rebrand", `Currently called ${esc(s.honorific)}`) +
      row("totem", IC.candle, "Totem", esc(s.totem)) +
      row("stepdown", IC.church, "Step Down", "End your leadership of the cult");
    const info = sList.querySelector("[data-ci]");
    info.onclick = () => {
      play("choice");
      card({
        iconSrc: IC.cult,
        title: s.name,
        close: !0,
        rows: [
          ["Leader", s.honorific],
          ["Philosophy", s.philosophy],
          ["Plot", plot.name],
          ["Founded", `Age ${s.founded}`],
          ["Followers", s.followers],
          ["Communards", `${s.communards.length}/${plot.dwell}`],
          ["Mortgage left", usd(s.mortgage)],
          ["Doctrine", s.doctrines.length ? s.doctrines.join("<br>") : "None"],
          ["Totem", s.totem],
        ],
        bars: [
          ["Loyalty", s.loyalty],
          ["Appeal", s.appeal],
          ["Charisma", s.charisma],
        ],
      });
    };
    sList.querySelectorAll("[data-cc]").forEach(
      (el) =>
        (el.onclick = () => {
          if (el.classList.contains("dis")) return;
          play("choice");
          ACT[el.dataset.cc]();
        }),
    );
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ---------------------------------------------------------------- recruit
  function recruit() {
    const s0 = c();
    const left = recruitsLeft(s0);
    if (left <= 0) return N("No more recruiting", `You already went recruiting ${RECRUIT_LIMIT} times this year. Try again next year.`);
    form({
      icon: IC.candle,
      title: "Recruit",
      lead: `Where will you preach, and what message will you share?<br><br>Recruiting trips left this year: <b>${left}/${RECRUIT_LIMIT}</b>. Each person you meet decides on their own whether to accept or refuse.`,
      sels: [
        ["Pick a location:", LOCATIONS],
        ["Pick your message:", MESSAGES],
      ],
      btn: "Spread the word",
      onGo: ([li, mi]) => {
        const s = c();
        if (recruitsLeft(s) <= 0) return N("No more recruiting", `You already went recruiting ${RECRUIT_LIMIT} times this year. Try again next year.`);
        s.recruitsYear = (s.recruitYear === state.age ? s.recruitsYear || 0 : 0) + 1;
        s.recruitYear = state.age;
        say(`I went to ${LOCATIONS[li].toLowerCase()} to recruit for ${s.name}.`);
        if (chance(0.1)) {
          s.loyalty = num(s.loyalty - rint(0, 3));
          say(`The police warned me to stop preaching at ${LOCATIONS[li].toLowerCase()}.`);
          if (chance(0.5)) {
            notice("Warning", `The police broke up your recruitment drive. You were let off with a warning.`, () => {}, !0);
            say(`I was arrested for disturbing the peace while recruiting for ${s.name}.`);
            arrest("trespassing");
            return;
          }
          return N("Moved along", "The police broke up your recruitment drive. You were let off with a warning.");
        }
        openProspects(s, li, mi);
      },
    });
  }

  function openProspects(s, li, mi) {
    const base = Math.max(
      0.08,
      Math.min(
        0.85,
        0.24 + s.charisma / 320 + s.appeal / 600 + (MSG_BONUS[mi] || 0) - (s.feeEntry > 200 ? 0.08 : 0) - (s.feeAnnual > 250 ? 0.06 : 0),
      ),
    );
    const prospects = [];
    const count = rint(3, 6);
    for (let k = 0; k < count; k++) {
      const p = genFollower(20, 80);
      const chancePct = Math.max(5, Math.min(95, Math.round((base + (p.loyalty - 50) / 300 + rint(-6, 6) / 100) * 100)));
      prospects.push({ ...p, chancePct, resolved: null });
    }
    const paint = () => {
      const rows = prospects
        .map((p, k) => {
          const face = `<i class="cfc" data-i="${k}"></i>`;
          if (p.resolved)
            return `<div class="row sm dis">${face}<div class="t"><b>${nm(p)} <em>(Age ${p.age})</em></b><span>${p.resolved === "accepted" ? "Accepted and joined as a follower" : "Refused and walked away"}</span></div></div>`;
          return `<div class="row sm" data-cp="${k}">${face}<div class="t"><b>${nm(p)} <em>(Age ${p.age})</em></b><span>${p.job} · <b>${p.chancePct}%</b> would join</span>${bar("Loyalty", p.loyalty)}</div>${DOTS}</div>`;
        })
        .join("");
      const done = prospects.every((p) => p.resolved);
      const joined = prospects.filter((p) => p.resolved === "accepted").length;
      showScreen(
        "RECRUIT",
        `<div class="row sm dis"><img src="${IC.candle}"><div class="t"><b>${esc(MESSAGES[mi])}</b><span>At ${esc(LOCATIONS[li].toLowerCase())} · ${recruitsLeft(c())}/${RECRUIT_LIMIT} trips left this year</span></div></div>` +
          `<div class="sec">People you met (${prospects.length - prospects.filter((p) => p.resolved).length} left)</div>` +
          rows +
          (done
            ? `<div class="row" data-backcult="1"><img src="${IC.cult}"><div class="t"><b>Back to cult</b><span>${joined ? `${joined} new follower${joined > 1 ? "s" : ""} joined` : "Nobody joined this time"}</span></div>${DOTS}</div>`
            : `<div class="row sm dis"><img src="${IC.pray}"><div class="t"><b>Pick someone to pitch to</b><span>Each person has their own loyalty and chance to join</span></div></div>`),
        () => {
          sList.querySelectorAll("i.cfc").forEach((el) => {
            const p = prospects[+el.dataset.i];
            if (!p) return el.remove();
            try {
              el.replaceWith(npcFace(p.look, p.g, p.age, p.resolved === "refused" ? "sad" : "happy", "face"));
            } catch (e) {}
          });
          sList.querySelectorAll("[data-cp]").forEach(
            (el) =>
              (el.onclick = () => {
                const p = prospects[+el.dataset.cp];
                if (!p || p.resolved) return;
                play("choice");
                card({
                  person: { name: nm(p), look: p.look, g: p.g, age: p.age, mood: "happy" },
                  iconSrc: IC.candle,
                  title: "Prospect",
                  close: !0,
                  rows: [
                    ["Name", nm(p)],
                    ["Age", p.age],
                    ["Occupation", p.job],
                    ["Net Worth", usd(p.netWorth)],
                    ["Loyalty", `${p.loyalty}%`],
                    ["Chance to join", `${p.chancePct}%`],
                  ],
                  bars: [
                    ["Loyalty", p.loyalty],
                    ["Craziness", p.crazy],
                  ],
                  choices: [
                    [
                      "Pitch to them",
                      () => {
                        const s2 = c();
                        if (chance(p.chancePct / 100)) {
                          p.resolved = "accepted";
                          s2.followers += 1;
                          s2.ledger.gained = (s2.ledger.gained || 0) + 1;
                          s2.loyalty = num(s2.loyalty + rint(0, 1));
                          const cash = s2.feeEntry || 0;
                          if (cash > 0) state.cash = (state.cash || 0) + cash;
                          if (s2.candidates.length < 6)
                            s2.candidates.push({
                              first: p.first,
                              last: p.last,
                              g: p.g,
                              age: p.age,
                              off: p.off,
                              look: p.look,
                              job: p.job,
                              netWorth: p.netWorth,
                              loyalty: p.loyalty,
                              crazy: p.crazy,
                              rank: "Neophyte",
                              years: 0,
                              used: {},
                            });
                          play("feedbackIn");
                          say(`${nm(p)} accepted my message and joined ${s2.name}.`);
                          renderStats();
                          notice(
                            "Accepted",
                            `${nm(p)} listened and joined <b>${esc(s2.name)}</b> as a follower.${cash ? `<br>Entry fee collected: ${usd(cash)}.` : ""}`,
                            () => paint(),
                            !0,
                            `<div class="ev-bars"><b>Loyalty</b><i><u style="width:${Math.max(p.loyalty, 3)}%;background:#3b7a57"></u></i></div>`,
                          );
                        } else {
                          p.resolved = "refused";
                          s2.loyalty = num(s2.loyalty - rint(0, 1));
                          say(`${nm(p)} refused to join ${s2.name}.`);
                          renderStats();
                          notice(
                            "Refused",
                            `${nm(p)} heard you out but refused to join. The chance was ${p.chancePct}%.`,
                            () => paint(),
                            !0,
                            `<div class="ev-bars"><b>Loyalty</b><i><u style="width:${Math.max(p.loyalty, 3)}%;background:#b04a3a"></u></i></div>`,
                          );
                        }
                      },
                    ],
                    [
                      "Walk away",
                      () => {
                        play("dismiss");
                      },
                    ],
                  ],
                });
              }),
          );
          const bk = sList.querySelector("[data-backcult]");
          if (bk)
            bk.onclick = () => {
              play("choice");
              openCult();
            };
        },
        openCult,
      );
    };
    paint();
  }

  // ---------------------------------------------------------------- selection
  function openSelection() {
    const s = c();
    fillCandidates();
    const plot = plotOf(s);
    const list = s.candidates.length
      ? s.candidates
          .map(
            (m, k) =>
              `<div class="row sm" data-cd="${k}"><i class="cfc" data-i="${k}"></i><div class="t"><b>${nm(m)} <em>(Age ${m.age})</em></b>${bar("Loyalty", m.loyalty)}<span>${m.job} · Net worth ${usd(m.netWorth)}</span></div>${DOTS}</div>`,
          )
          .join("")
      : `<div class="row dis"><img src="${IC.love}"><div class="t"><b>No followers available</b><span>Recruit more followers first</span></div></div>`;
    showScreen(
      "SELECTION",
      `<div class="row sm dis"><img src="${IC.pray}"><div class="t"><b>Pick followers to live in the commune</b><span>${s.communards.length}/${plot.dwell} beds filled</span></div></div><div class="sec">Followers (${s.candidates.length})</div>${list}`,
      () => {
        sList.querySelectorAll("i.cfc").forEach((el) => {
          const m = s.candidates[+el.dataset.i];
          if (!m) return el.remove();
          try {
            el.replaceWith(npcFace(m.look, m.g, m.age, "happy", "face"));
          } catch (e) {}
        });
        sList.querySelectorAll("[data-cd]").forEach(
          (el) =>
            (el.onclick = () => {
              play("choice");
              const m = s.candidates[+el.dataset.cd];
              card({
                person: { name: nm(m), look: m.look, g: m.g, age: m.age, mood: "happy" },
                iconSrc: IC.love,
                title: "Follower",
                close: !0,
                rows: [
                  ["Name", nm(m)],
                  ["Age", m.age],
                  ["Occupation", m.job],
                  ["Net Worth", usd(m.netWorth)],
                  ["Years in Cult", m.years || 0],
                  ["Chance to accept invite", `${inviteOdds(m, s)}%`],
                ],
                bars: [
                  ["Loyalty", m.loyalty],
                  ["Craziness", m.crazy],
                ],
                choices: [
                  [
                    "Invite to live in the commune",
                    () => {
                      const s2 = c();
                      const plot2 = plotOf(s2);
                      if (s2.communards.length >= plot2.dwell)
                        return N("No space", `Your ${plot2.name} only has ${plot2.dwell} beds and they are all taken.`);
                      if (s2.followers <= 0) return N("No followers", "You have no followers to move in.");
                      const odds = inviteOdds(m, s2);
                      if (!chance(odds / 100)) {
                        m.loyalty = num(m.loyalty - rint(3, 8));
                        say(`${nm(m)} refused my invitation to live in the commune.`);
                        return N(
                          "Invitation refused",
                          `${nm(m)} declined your invitation (${odds}% chance to accept). They need more time and loyalty before moving in.`,
                          `<div class="ev-bars"><b>Loyalty</b><i><u style="width:${Math.max(m.loyalty, 3)}%;background:#b04a3a"></u></i></div>`,
                        );
                      }
                      s2.followers = Math.max(0, s2.followers - 1);
                      s2.communards.push({ ...m, rank: "Neophyte", years: 0, used: {} });
                      const idx = s2.candidates.indexOf(m);
                      if (idx >= 0) s2.candidates.splice(idx, 1);
                      play("feedbackIn");
                      say(`I invited ${nm(m)} to live in our commune.`);
                      N(
                        "New communard",
                        `${nm(m)} moved onto the plot. ${m.g === "m" ? "He" : "She"} is now a Neophyte and pays rent to the commune.`,
                        `<div class="ev-bars"><b>Loyalty</b><i><u style="width:${Math.max(m.loyalty, 3)}%;background:#3b7a57"></u></i></div>`,
                      );
                    },
                  ],
                  [
                    "Not now",
                    () => {
                      play("dismiss");
                    },
                  ],
                ],
              });
            }),
        );
      },
    );
  }

  // ---------------------------------------------------------------- communards
  function renderCommunards() {
    const s = c();
    const plot = plotOf(s);
    const list = s.communards.length
      ? s.communards
          .map(
            (m, k) =>
              `<div class="row sm" data-cm="${k}"><i class="cfc" data-i="${k}"></i><div class="t"><b>${nm(m)} <em>(${m.rank} · Age ${m.age})</em></b>${bar("Loyalty", m.loyalty)}<span>${m.job} · Net worth ${usd(m.netWorth)}</span></div>${DOTS}</div>`,
          )
          .join("")
      : `<div class="row dis"><img src="${IC.pray}"><div class="t"><b>No communards yet</b><span>Use Selection to invite followers to live on your plot</span></div></div>`;
    showScreen(
      "COMMUNards".toUpperCase(),
      `<div class="row sm dis"><img src="${IC.cult}"><div class="t"><b>Communards (${s.communards.length}/${plot.dwell})</b><span>People who live on your plot</span></div></div>${list}`,
      () => {
        sList.querySelectorAll("i.cfc").forEach((el) => {
          const m = s.communards[+el.dataset.i];
          if (!m) return el.remove();
          try {
            el.replaceWith(npcFace(m.look, m.g, m.age, m.loyalty < 30 ? "sad" : "happy", "face"));
          } catch (e) {}
        });
        sList.querySelectorAll("[data-cm]").forEach(
          (el) =>
            (el.onclick = () => {
              play("choice");
              const m = s.communards[+el.dataset.cm];
              if (!m) return;
              memberCard(m);
            }),
        );
      },
    );
  }

  function memberCard(m) {
    const g = m.g === "m" ? { he: "he", him: "him", his: "his", He: "He" } : { he: "she", him: "her", his: "her", He: "She" };
    card({
      person: { name: nm(m), look: m.look, g: m.g, age: m.age, mood: m.loyalty < 30 ? "sad" : "happy" },
      iconSrc: IC.pray,
      title: m.rank,
      close: !0,
      rows: [
        ["Name", nm(m)],
        ["Age", m.age],
        ["Occupation", m.job],
        ["Rank", m.rank],
        ["Years in Cult", m.years || 0],
        ["Net Worth", usd(m.netWorth)],
        ["Craziness", m.crazy],
      ],
      bars: [["Loyalty", m.loyalty]],
      choices: [
        [
          "Compliment them",
          () => {
            if (mO(m, "comp")) return N("Not again", `You already complimented ${m.first} this year.`);
            mR(m, "comp");
            m.loyalty = num(m.loyalty + rint(3, 7));
            say(`I complimented ${nm(m)} on ${g.his} devotion to the commune.`);
            N("Complimented", `${m.first} beamed with pride. ${g.He} feels more loyal already.`);
          },
        ],
        [
          "Give a gift ($500)",
          () => {
            if (mO(m, "gift")) return N("Not again", `You already gave ${m.first} a gift this year.`);
            if (state.money < 500) return N("Too broke", `You need ${usd(500)} to give ${m.first} a gift.`);
            state.money -= 500;
            mR(m, "gift");
            const s = c();
            m.loyalty = num(m.loyalty + rint(5, 10));
            s.loyalty = num(s.loyalty + 1);
            say(`I gave ${nm(m)} a $500 gift from the commune funds.`);
            N("A generous gift", `${m.first} is deeply grateful. ${g.He} won't forget your generosity.`);
          },
        ],
        [
          "Spend time together",
          () => {
            if (mO(m, "time")) return N("Not again", `You already spent time with ${m.first} this year.`);
            mR(m, "time");
            m.loyalty = num(m.loyalty + rint(4, 9));
            say(`I spent the evening with ${nm(m)} around the totem.`);
            N("Bonding", `You and ${m.first} talked about the commune's future late into the night.`);
          },
        ],
        [
          "Educate them",
          () => {
            if (mO(m, "edu")) return N("Not again", `You already taught ${m.first} the tenets this year.`);
            mR(m, "edu");
            const s = c();
            if (chance(0.35 + s.charisma / 250)) {
              m.loyalty = num(m.loyalty + rint(6, 14));
              say(`I taught ${nm(m)} the core tenets of ${s.name}.`);
              N("Lesson learned", `${m.first} nodded along to every word. ${g.His || g.his} loyalty is stronger now.`);
            } else {
              m.loyalty = num(m.loyalty - rint(4, 10));
              say(`${nm(m)} questioned my teachings and left the lesson early.`);
              N("Doubts", `${m.first} asked too many questions and left the lesson unconvinced.`);
            }
          },
        ],
        ...(m.rank === "Neophyte"
          ? [
              [
                "Promote to Adept",
                () => {
                  if (mO(m, "promo")) return N("Not again", `You already reviewed ${m.first} this year.`);
                  mR(m, "promo");
                  const s = c();
                  if (chance(0.7 - m.crazy / 300)) {
                    m.rank = "Adept";
                    m.loyalty = num(m.loyalty + rint(4, 9));
                    say(`I promoted ${nm(m)} to Adept.`);
                    N("Promoted", `${m.first} is now an Adept. Adepts have more influence over the rest of the commune.`);
                  } else {
                    m.loyalty = num(m.loyalty - rint(5, 12));
                    s.loyalty = num(s.loyalty - rint(1, 4));
                    say(`I tried to promote ${nm(m)}, but ${g.he} started spreading rumors.`);
                    N("Unfit", `${m.first} let the little power go to ${g.his} head and started stirring up trouble.`);
                  }
                },
              ],
            ]
          : []),
        [
          "Expel them",
          () => {
            const s = c();
            const idx = s.communards.indexOf(m);
            if (idx < 0) return;
            s.communards.splice(idx, 1);
            s.followers += 1;
            if (chance(0.45)) {
              s.loyalty = num(s.loyalty - rint(2, 6));
              say(`I expelled ${nm(m)}, and ${g.he} is badmouthing the commune around town.`);
              N("Expelled", `${nm(m)} was thrown out. ${g.He} is telling everyone the commune is a sham.`);
            } else {
              say(`I expelled ${nm(m)} from the commune.`);
              N("Expelled", `${nm(m)} packed up quietly and left the plot.`);
            }
          },
        ],
      ],
    });
  }

  // ---------------------------------------------------------------- outreach
  function cityList() {
    const e = ((window.CITIES && CITIES[state.country]) || [])
      .map((x) => ("string" == typeof x ? x : x && (x.name || x[0])))
      .filter(Boolean);
    return e.length ? e : [(COUNTRIES[state.country] || ["", "Capital"])[1]];
  }
  function outreach() {
    const s = c();
    if (s.communards.length < 2)
      return notice("Outreach Mission", "You need at least 2 communards to go on an international outreach mission.", null, !0);
    const cities = [...new Set(cityList())].sort(() => Math.random() - 0.5).slice(0, 5);
    if (!cities.length) cities.push("The capital");
    const classes = [
      ["Budget", 150],
      ["Economy", 400],
      ["Business", 1200],
      ["First", 3000],
      ["Private jet", 8000],
    ];
    form({
      icon: "mkt/outdoor.png",
      title: "Outreach Mission",
      lead: "Fly your followers abroad to spread the word of your cult.",
      sels: [
        ["Pick a city:", cities],
        ["Pick a travel class:", classes.map((c2) => `${c2[0]} (${usd(c2[1])} + $60 per traveler)`)],
        ["How many followers travel with you?", ["1", "5", "10", "20", "30"]],
        ["Pick your message:", MESSAGES],
      ],
      btn: "Take off",
      onGo: ([ci, cli, ti, mi]) => {
        const s2 = c();
        const n = [1, 5, 10, 20, 30][ti];
        const cost = classes[cli][1] + 60 * n;
        if (state.money < cost) return notice("Not enough money", `You need ${usd(cost)} for the trip to ${cities[ci]}.`, null, !0);
        state.money -= cost;
        say(`I flew to ${cities[ci]} with ${n} followers on an outreach mission.`);
        const p = 0.35 + s2.charisma / 300 + s2.appeal / 500 - (classes[cli][1] >= 3000 ? 0.05 : 0);
        if (!chance(Math.max(0.15, p))) {
          s2.followers = Math.max(0, s2.followers - rint(0, 3));
          s2.loyalty = num(s2.loyalty - rint(1, 4));
          return N("Flop", `Nobody in ${cities[ci]} cared about ${MESSAGES[mi].toLowerCase()}. A few followers caught a cold and went home.`);
        }
        const gain = Math.max(5, rint(20, 100) + Math.round(s2.charisma / 2 + s2.appeal / 3));
        s2.followers += gain;
        s2.loyalty = num(s2.loyalty + rint(0, 4));
        s2.ledger.gained = (s2.ledger.gained || 0) + gain;
        play("feedbackIn");
        say(`My outreach mission in ${cities[ci]} recruited ${gain} new followers.`);
        if (chance(0.4)) {
          const donor = rint(5, 120) * 1000;
          card({
            iconSrc: IC.money,
            title: "A Wealthy Donor",
            close: !0,
            lead: `A wealthy local in ${cities[ci]} was moved by your message and offers a donation of ${usd(donor)} to the commune.<br><br>Your mission also brought in ${gain} new followers.`,
            choices: [
              [
                "Accept the donation",
                () => {
                  state.money += donor;
                  state.cult.loyalty = num(state.cult.loyalty + rint(0, 3));
                  say(`A wealthy donor in ${cities[ci]} gave ${usd(donor)} to our commune.`);
                  N("Donation accepted", `The ${usd(donor)} is now in the commune's coffers.`);
                },
              ],
              [
                "Decline it",
                () => {
                  state.cult.loyalty = num(state.cult.loyalty + rint(1, 4));
                  say(`I declined a ${usd(donor)} donation because our commune is not about money.`);
                  N("Purity above profit", "Your followers admire your principles.");
                },
              ],
            ],
          });
        } else if (chance(0.35)) {
          card({
            iconSrc: IC.party,
            title: "Hecklers",
            close: !0,
            lead: `A group of hecklers showed up at your rally in ${cities[ci]} and started mocking your ${s2.philosophy.toLowerCase()} message.<br><br>How do you respond?`,
            choices: [
              [
                "Ignore them",
                () => {
                  say("I ignored the hecklers and kept preaching.");
                  N("Unbothered", `You kept your dignity while the hecklers ran out of jokes. Recruitment brought in ${gain} new followers.`);
                },
              ],
              [
                "Sic your followers on them",
                () => {
                  const t = rint(1, 3);
                  const s3 = c();
                  s3.loyalty = num(s3.loyalty + rint(2, 6));
                  s3.followers = Math.max(0, s3.followers - t);
                  say(`My followers chased the hecklers off. ${t} of them were arrested.`);
                  N("Defended the faith", `Your followers drove the hecklers away. ${t} got arrested, but the rest are more loyal than ever.`);
                },
              ],
            ],
          });
        } else {
          N("Successful mission", `Your trip to ${cities[ci]} brought <b>${gain}</b> new followers into <b>${esc(s2.name)}</b>.`);
        }
      },
    });
  }

  // ---------------------------------------------------------------- ceremonies
  function openCeremonies() {
    const s = c();
    const row = (id, title, desc) => `<div class="row" data-cer="${id}"><img src="${IC.party}"><div class="t"><b>${title}</b><span>${desc}</span></div>${DOTS}</div>`;
    showScreen(
      "CEREMONIES",
      `<div class="row sm dis"><img src="${IC.party}"><div class="t"><b>Perform a ceremony</b><span>Bring your followers together</span></div></div>` +
        row("affirm", "Affirmation Ceremony", s.doctrines[0] || "Make a propaganda film") +
        row("drum", "Drum Circle", "Drum, dance and bond") +
        row("fast", "Communal Fast", "Test their devotion through hunger") +
        row("heal", "Healing Ceremony", "Try to cure a follower's illness") +
        row("journey", "Spiritual Journey", "Take your followers on a trip"),
      () => {
        sList.querySelectorAll("[data-cer]").forEach(
          (el) =>
            (el.onclick = () => {
              play("choice");
              CER[el.dataset.cer]();
            }),
        );
      },
    );
  }
  const CER = {
    affirm() {
      const s = c();
      const leads = ["You", ...s.communards.map((m) => nm(m))];
      form({
        icon: IC.party,
        title: "Affirmation Ceremony",
        lead: "Make a film to spread the good word about the commune.",
        sels: [
          ["Length:", ["Short film ($5,000)", "Feature film ($50,000)", "Blockbuster ($250,000)"]],
          ["Who stars in it?", leads],
        ],
        btn: "Start production",
        onGo: ([li, pi]) => {
          const s2 = c();
          const costs = [5000, 50000, 250000];
          const cost = costs[li];
          if (state.money < cost) return notice("Not enough money", `You need ${usd(cost)} to make this film.`, null, !0);
          state.money -= cost;
          const star = leads[pi];
          say(`I started production on a ${["short film", "feature film", "blockbuster"][li]} for ${s2.name}.`);
          const roll = 0.35 + s2.charisma / 300 + [0.05, 0.12, 0.2][li];
          if (chance(Math.min(0.92, roll))) {
            const dl = rint(4, 10) + li * 3;
            const dc = rint(1, 4) + li;
            const gain = rint(2, 8) * (1 + li);
            s2.loyalty = num(s2.loyalty + dl);
            s2.charisma = num(s2.charisma + dc);
            s2.followers += gain;
            play("feedbackIn");
            say(`Our film about ${s2.name} was a hit.`);
            return N(
              "A hit!",
              `The film starring ${esc(star)} was a hit. The commune gained <b>${gain}</b> new followers.<br><br>Loyalty +${dl}, Charisma +${dc}.`,
            );
          }
          s2.loyalty = num(s2.loyalty - rint(3, 8));
          s2.charisma = num(s2.charisma - rint(1, 3));
          say(`Our film for ${s2.name} was a complete flop.`);
          N("A flop", `Critics called the film a cheap propaganda piece. The followers are embarrassed and you lost ${usd(cost)}.`);
        },
      });
    },
    drum() {
      const s = c();
      const l = rint(1, 5);
      s.loyalty = num(s.loyalty + l);
      s.charisma = num(s.charisma + rint(0, 2));
      say("I held a drum circle at the commune.");
      N("Drum Circle", `The beat of the drums echoed across the commune. Everyone feels closer to each other.<br><br>Loyalty +${l}.`);
    },
    fast() {
      form({
        icon: IC.pray,
        title: "Communal Fast",
        lead: "Ask your followers to go without food to prove their devotion.",
        sels: [
          ["How many days?", ["1", "3", "7", "14"]],
          ["Why are you fasting?", ["To cleanse the spirit", "To bring the mothership", "To stop the end of the world", "Because I said so"]],
        ],
        btn: "Begin the fast",
        onGo: ([di, ri]) => {
          const s = c();
          const days = [1, 3, 7, 14][di];
          say(`I ordered a ${days}-day communal fast.`);
          if (chance(0.5 + s.charisma / 400 - di * 0.08)) {
            const l = rint(2, 6) + di;
            s.loyalty = num(s.loyalty + l);
            return N("Fasting", `Your followers endured the ${days}-day fast. ${["They complained, but they held on.", "Some fainted, but nobody ate.", "They chanted through the hunger."][Math.min(2, di)]}<br><br>Loyalty +${l}.`);
          }
          const lost = rint(4, 9);
          s.loyalty = num(s.loyalty - lost);
          const gone = Math.max(0, Math.min(s.followers, rint(0, 3)));
          s.followers -= gone;
          N("They broke", `By day ${days} a few followers were caught sneaking food. Trust in your leadership dropped.<br><br>Loyalty −${lost}${gone ? `, ${gone} followers left.` : "."}`);
        },
      });
    },
    heal() {
      const s = c();
      const members = ["A sick follower", ...s.communards.map((m) => nm(m))];
      form({
        icon: IC.pray,
        title: "Healing Ceremony",
        lead: "Lay hands on the sick and try to cure them with the commune's methods.",
        sels: [
          ["Who needs healing?", members],
          ["Pick a method:", ["Burning incense", "Prayer and chanting", "Essential oils", "Crystal healing", "A firm slap"]],
        ],
        btn: "Heal them",
        onGo: ([wi, mi]) => {
          const s2 = c();
          const who = members[wi];
          say(`I performed a healing ceremony on ${wi ? who.toLowerCase() : "a sick follower"}.`);
          const p = [0.1, 0.22, 0.08, 0.08, 0.05][mi];
          if (chance(p)) {
            const l = rint(5, 10);
            s2.loyalty = num(s2.loyalty + l);
            s2.charisma = num(s2.charisma + rint(1, 3));
            const who2 = wi ? s2.communards[wi - 1] : null;
            if (who2) who2.loyalty = num(who2.loyalty + rint(5, 10));
            return N("Healed!", `${esc(who)} says they feel cured after the ${["incense burning", "prayer", "essential oils", "crystals", "firm slap"][mi]}. Word spreads.<br><br>Loyalty +${l}, Charisma +1.`);
          }
          const l = rint(1, 4);
          s2.loyalty = num(s2.loyalty - l);
          N("No improvement", `${esc(who)} didn't get any better. Some followers are starting to doubt the commune's healing powers.<br><br>Loyalty −${l}.`);
        },
      });
    },
    journey() {
      form({
        icon: IC.pray,
        title: "Spiritual Journey",
        lead: "Buy a special dose from the street chemist and take your followers on a journey.",
        sels: [["Pick a dose:", ["Small ($2,000)", "Medium ($25,000)", "Large ($250,000)"]]],
        btn: "Take the journey",
        onGo: ([di]) => {
          const s = c();
          const costs = [2000, 25000, 250000];
          if (state.money < costs[di]) return notice("Not enough money", `You need ${usd(costs[di])} for that dose.`, null, !0);
          state.money -= costs[di];
          say(`I took ${s.communards.length} communards on a spiritual journey.`);
          if (chance(0.5 + s.charisma / 300 + di * 0.08)) {
            const l = rint(6, 15) + di * 3;
            const gain = rint(1, 6) * (1 + di);
            s.loyalty = num(s.loyalty + l);
            s.followers += gain;
            let extra = "";
            if (chance(0.15 + di * 0.05) && s.communards.length) {
              const dead = s.communards[rint(0, s.communards.length - 1)];
              s.communards.splice(s.communards.indexOf(dead), 1);
              extra = `<br><br>${esc(nm(dead))} never came back from the journey.`;
              say(`${nm(dead)} died during our spiritual journey.`);
            }
            say(`The spiritual journey was a magical experience for everyone.`);
            return N("A magical journey", `Everyone saw the face of the universe. The survivors are more devoted than ever.<br><br>Loyalty +${l}, followers +${gain}.${extra}`);
          }
          const lost = rint(2, 7);
          s.loyalty = num(s.loyalty - lost);
          say(`The spiritual journey was a bad trip.`);
          N("A bad trip", `Your followers spent the night throwing up and cursing your name.<br><br>Loyalty −${lost}.`);
        },
      });
    },
  };

  // ---------------------------------------------------------------- teach
  function teach() {
    form({
      icon: IC.doc,
      title: "Teach",
      lead: "Give your followers a sermon. Keep it short if your charisma is low.",
      sels: [
        ["What will you talk about?", TOPICS],
        ["How long is the sermon?", ["15 minutes", "30 minutes", "60 minutes", "90 minutes"]],
      ],
      btn: "Give the sermon",
      onGo: ([ti, di]) => {
        const s = c();
        const mins = [15, 30, 60, 90][di];
        const allowed = s.charisma >= 80 ? 90 : s.charisma >= 60 ? 60 : 30;
        say(`I gave a ${mins}-minute sermon about ${TOPICS[ti].toLowerCase()}.`);
        if (mins > allowed) {
          s.charisma = num(s.charisma - rint(2, 5));
          s.loyalty = num(s.loyalty - rint(3, 8));
          return N("Sermon droned on", `Your followers fell asleep and started whispering. ${mins} minutes was far too long for your charisma.<br><br>Charisma and Loyalty dropped.`);
        }
        const cl = rint(1, 3);
        const ll = rint(2, 7) + (mins >= 60 ? 2 : 0);
        s.charisma = num(s.charisma + cl);
        s.loyalty = num(s.loyalty + ll);
        let gain = 0;
        if (chance(0.25 + s.charisma / 400)) {
          gain = rint(1, 4);
          s.followers += gain;
        }
        N("Sermon delivered", `The followers hung on your every word about ${TOPICS[ti].toLowerCase()}.${gain ? `<br>${gain} listeners joined the commune.` : ""}<br><br>Charisma +${cl}, Loyalty +${ll}.`);
      },
    });
  }

  // ---------------------------------------------------------------- construct
  function openConstruct() {
    const s = c();
    const plot = plotOf(s);
    if (s.buildings.length >= plot.build)
      return notice("No room", `Your ${plot.name} can only hold ${plot.build} building${plot.build > 1 ? "s" : ""}. Upgrade to a bigger plot by stepping down or expanding later.`, null, !0);
    const pool = CONTRACTOR_NAMES.slice().sort(() => Math.random() - 0.5);
    const contractors = [];
    for (let k = 0; k < 4 && k < pool.length; k++) {
      const rep = rint(15, 98);
      const costMult = +(0.85 + (rep / 100) * 0.75 + rint(-6, 6) / 100).toFixed(2);
      const successPct = Math.max(15, Math.min(98, Math.round(30 + rep * 0.68)));
      contractors.push({ name: pool[k], rep, costMult, successPct });
    }
    form({
      icon: "mkt/investor.png",
      title: "Construct",
      lead: "Build a new structure on the commune grounds. New contractors offer quotes every time: each has a random cost and a specific success rate. Better contractors cost more but lower the risk of shoddy work.",
      sels: [
        ["Pick a building:", BUILDINGS.map((b) => `${b.name} — ${usd(b.cost)} · +${b.appeal} Appeal`)],
        ["Pick a contractor:", contractors.map((ct) => `${ct.name} — ${ct.successPct}% success · Rep ${ct.rep}% · costs ×${ct.costMult}`)],
        ["How will you pay?", ["Cash", "Take a loan", "Make the followers pay"]],
      ],
      btn: "Start building",
      onGo: ([bi, ri, pi]) => {
        const s2 = c();
        const b = BUILDINGS[bi];
        const ct = contractors[ri] || contractors[0];
        const cost = Math.round(b.cost * ct.costMult);
        if (pi === 0) {
          if (state.money < cost) return notice("Not enough money", `You need ${usd(cost)} to pay the contractor.`, null, !0);
          state.money -= cost;
        } else if (pi === 1) {
          s2.mortgage += cost;
          say(`I took a loan of ${usd(cost)} to build a ${b.name}.`);
        } else {
          if (s2.charisma + s2.loyalty >= 125) {
            s2.loyalty = num(s2.loyalty - rint(4, 10));
            say(`My followers paid for a new ${b.name} on the commune grounds.`);
          } else {
            const lost = rint(5, 15);
            s2.followers = Math.max(0, s2.followers - lost);
            s2.loyalty = num(s2.loyalty - rint(3, 8));
            say(`My followers refused to pay for a ${b.name} and ${lost} of them walked out.`);
          }
        }
        const p = ct.successPct / 100;
        if (chance(p)) {
          const delta = b.appeal + (ct.rep >= 85 ? 3 : ct.rep >= 60 ? 1 : 0);
          s2.appeal = num(s2.appeal + delta);
          s2.buildings.push({ name: b.name, appeal: b.appeal });
          play("feedbackIn");
          say(`The ${b.name} was built by ${ct.name}.`);
          N("Built", `Your commune now has a brand new <b>${b.name}</b>, built by ${esc(ct.name)} (${ct.successPct}% success).<br><br>Appeal +${delta}.`);
        } else {
          const dl = rint(3, 8);
          s2.appeal = num(s2.appeal - dl);
          say(`${ct.name} botched the ${b.name} and disappeared with the money.`);
          N("Shoddy work", `${esc(ct.name)} cut corners and ran off (${ct.successPct}% success). The half-built ${b.name} is an eyesore.<br><br>Appeal −${dl}.`);
        }
      },
    });
  }

  function openStructures() {
    const s = c();
    if (!s.buildings.length) return notice("Structures", "You haven't built any structures yet.", null, !0);
    showScreen(
      "STRUCTURES",
      `<div class="row sm dis"><img src="${IC.church}"><div class="t"><b>Your buildings</b><span>Spend time with followers in a structure</span></div></div>` +
        s.buildings.map((b, k) => `<div class="row" data-st="${k}"><img src="${IC.church}"><div class="t"><b>${esc(b.name)}</b><span>Appeal +${b.appeal}</span></div>${DOTS}</div>`).join(""),
      () => {
        sList.querySelectorAll("[data-st]").forEach(
          (el) =>
            (el.onclick = () => {
              play("choice");
              const s2v = c();
              const b = s2v.buildings[+el.dataset.st];
              if (!b) return;
              const enjoy = rint(25, 95);
              if (enjoy >= 50) {
                const cl = rint(1, 3);
                const ll = rint(2, 5);
                s2v.charisma = num(s2v.charisma + cl);
                s2v.loyalty = num(s2v.loyalty + ll);
                say(`I spent time with the followers at the ${b.name}.`);
                N("Enjoyable", `Everyone loved their time at the <b>${b.name}</b>.<br><br>Enjoyment ${enjoy}%. Charisma +${cl}, Loyalty +${ll}.`);
              } else {
                const ll = rint(1, 3);
                s2v.loyalty = num(s2v.loyalty - ll);
                say(`The followers were bored at the ${b.name}.`);
                N("Boring", `The ${b.name} needs some attention. Followers were bored.<br><br>Enjoyment ${enjoy}%. Loyalty −${ll}.`);
              }
            }),
        );
      },
    );
  }
  // ---------------------------------------------------------------- workshop
  function workshop() {
    const s = c();
    if (s.workshop) return notice("Workshop", `Your followers are already making ${s.workshop.product.toLowerCase()}. ${s.workshop.daysLeft} day(s) left.`, null, !0);
    form({
      icon: "mkt/business.png",
      title: "Workshop",
      lead: "Put your followers to work making merchandise you can sell for the commune.",
      sels: [
        ["What should they make?", PRODUCTS.map((p) => p.name)],
        ["Where should they make it?", PLACES.map((p) => p.name)],
        ["How many days of production?", ["1 day", "3 days", "5 days", "10 days"]],
      ],
      btn: "Start production",
      onGo: ([pi, li, di]) => {
        const s2v = c();
        const p = PRODUCTS[pi];
        const place = PLACES[li];
        const days = [1, 3, 5, 10][di];
        const profit = Math.round(p.value * place.mult * days * (1 + s2v.charisma / 200));
        s2v.workshop = { product: p.name, place: place.name, daysLeft: days, days, profit };
        say(`I put my followers to work making ${p.name.toLowerCase()} to sell at ${place.name.toLowerCase()}.`);
        N("Workshop open", `Your followers started making <b>${p.name.toLowerCase()}</b> at ${place.name.toLowerCase()}. They should be ready in ${days} day(s).<br><br>Expected profit: ${usd(profit)}.`);
      },
    });
  }

  // ---------------------------------------------------------------- membership
  function openMembership() {
    const s = c();
    const L = s.ledger || {};
    const row = (id, title, desc) => `<div class="row" data-cf="${id}"><img src="${IC.receipt}"><div class="t"><b>${title}</b><span>${desc}</span></div>${DOTS}</div>`;
    showScreen(
      "MEMBERSHIP",
      `<div class="row sm dis"><img src="${IC.receipt}"><div class="t"><b>Membership & Ledger</b><span>Last year: ${L.gained || 0} joined · ${L.lost || 0} left · revenue ${usd(L.revenue || 0)} · expenses ${usd(L.expenses || 0)} · net ${usd(L.net || 0)}</span></div></div>` +
        row("entry", "Entry fee", `Currently ${usd(s.feeEntry)}`) +
        row("annual", "Annual fee", `Currently ${usd(s.feeAnnual)} per follower`) +
        row("ledger", "Commune Ledger", "Read last year's report"),
      () => {
        sList.querySelectorAll("[data-cf]").forEach(
          (el) =>
            (el.onclick = () => {
              play("choice");
              const k = el.dataset.cf;
              if (k === "ledger") {
                const l = c().ledger || {};
                return card({
                  iconSrc: IC.receipt,
                  title: "Commune Ledger",
                  close: !0,
                  lead: `The commune ledger for age ${l.age ?? state.age}.`,
                  rows: [
                    ["Followers Gained", l.gained || 0],
                    ["Followers Lost", l.lost || 0],
                    ["Membership Revenue", usd(l.revenue || 0)],
                    ["Operating Expenses", usd(l.expenses || 0)],
                    ["Net Earnings", usd(l.net || 0)],
                    ["Total Followers", l.total ?? c().followers],
                    ["Loyalty", `${l.loyalty ?? c().loyalty}%`],
                    ["Current Mortgage", usd(c().mortgage)],
                  ],
                });
              }
              const label = k === "entry" ? "entry fee" : "annual fee";
              form({
                icon: IC.receipt,
                title: k === "entry" ? "Entry Fee" : "Annual Fee",
                lead: `Set the ${label}. Higher fees bring more money but can scare followers away.`,
                sels: [["Pick the new fee:", FEE_OPTS]],
                btn: "Set the fee",
                onGo: ([fi]) => {
                  const s2v = c();
                  const old = k === "entry" ? s2v.feeEntry : s2v.feeAnnual;
                  const next = FEE_VALS[fi];
                  if (next > old) s2v.loyalty = num(s2v.loyalty - rint(1, 4));
                  else if (next < old) s2v.loyalty = num(s2v.loyalty + rint(1, 4));
                  if (k === "entry") s2v.feeEntry = next;
                  else s2v.feeAnnual = next;
                  say(`I changed the cult's ${label} to ${usd(next)}.`);
                  N("Fee changed", `The ${label} is now ${usd(next)}. ${next > old ? "Some followers grumbled." : "Followers seem pleased."}`);
                },
              });
            }),
        );
      },
    );
  }

  // ---------------------------------------------------------------- doctrine / philosophy / rebrand / totem
  function openDoctrine() {
    const s = c();
    showScreen(
      "DOCTRINE",
      `<div class="row sm dis"><img src="${IC.doc}"><div class="t"><b>${esc(s.name)} Doctrine</b><span>${esc(s.philosophy)}</span></div></div><div class="sec">Rules</div>` +
        (s.doctrines.length
          ? s.doctrines.map((d, k) => `<div class="row" data-dc="${k}"><img src="${IC.doc}"><div class="t"><b>Rule ${k + 1}</b><span>${esc(d)}</span></div></div>`).join("")
          : `<div class="row dis"><img src="${IC.doc}"><div class="t"><b>No rules yet</b><span>Add a doctrine</span></div></div>`) +
        `<div class="sec">Actions</div><div class="row" data-add="1"><img src="${IC.candle}"><div class="t"><b>Add a rule</b><span>Expand the doctrine</span></div>${DOTS}</div>`,
      () => {
        const add = sList.querySelector("[data-add]");
        add &&
          (add.onclick = () => {
            play("choice");
            const s2v = c();
            if (s2v.doctrines.length >= 6) return notice("Doctrine", "The doctrine is long enough already.", null, !0);
            const left = DOCTRINES.filter((d) => !s2v.doctrines.includes(d));
            if (!left.length) return notice("Doctrine", "There are no more rules to add.", null, !0);
            form({
              icon: IC.doc,
              title: "Add a Rule",
              lead: "Choose a new rule for your followers.",
              sels: [["Pick a rule:", left]],
              btn: "Add rule",
              onGo: ([di]) => {
                const s3 = c();
                s3.doctrines.push(left[di]);
                s3.loyalty = num(s3.loyalty + rint(0, 2));
                say(`I added a new rule to ${s3.name}.`);
                N("Rule added", `"${esc(left[di])}" is now part of the doctrine.`);
              },
            });
          });
      },
    );
  }

  function changePhil() {
    const s = c();
    form({
      icon: IC.pray,
      title: "Philosophy",
      lead: "Change what your cult believes in.",
      sels: [["Pick a philosophy:", Object.keys(PHIL)]],
      btn: "Change philosophy",
      onGo: ([pi]) => {
        const s2v = c();
        const next = Object.keys(PHIL)[pi];
        const changed = next !== s2v.philosophy;
        s2v.philosophy = next;
        if (changed) s2v.loyalty = num(s2v.loyalty - rint(2, 6));
        say(`I changed ${s2v.name}'s philosophy to ${next}.`);
        N("New philosophy", `${esc(s2v.name)} now preaches <b>${esc(next)}</b>: ${esc(PHIL[next])}${changed ? "<br><br>Some followers are confused by the change." : ""}`);
      },
    });
  }

  function rebrand() {
    const s = c();
    form({
      icon: IC.party,
      title: "Rebrand",
      lead: "Change the title your followers use for you.",
      sels: [["What should they call you?", HONORIFICS]],
      btn: "Rebrand",
      onGo: ([hi]) => {
        const s2v = c();
        s2v.honorific = HONORIFICS[hi];
        say(`I am now known as ${s2v.honorific} of ${s2v.name}.`);
        N("Rebranded", `Your followers will now address you as <b>${esc(s2v.honorific)}</b>.`);
      },
    });
  }

  function changeTotem() {
    const s = c();
    form({
      icon: IC.candle,
      title: "Totem",
      lead: "Pick the sacred symbol at the center of the commune.",
      sels: [["Pick a totem:", TOTEMS]],
      btn: "Change totem",
      onGo: ([ti]) => {
        const s2v = c();
        s2v.totem = TOTEMS[ti];
        s2v.loyalty = num(s2v.loyalty + rint(1, 3));
        say(`I chose a new totem for ${s2v.name}: ${s2v.totem.toLowerCase()}.`);
        N("New totem", `The commune now gathers around <b>${esc(s2v.totem)}</b>.`);
      },
    });
  }

  function stepDown() {
    const s = c();
    card({
      iconSrc: IC.church,
      title: "Step Down",
      close: !0,
      lead: `Are you sure you want to end your leadership of <b>${esc(s.name)}</b>? Your commune will dissolve.`,
      choices: [
        [
          "Step down",
          () => {
            say(`I stepped down as ${s.honorific} of ${s.name}.`);
            state.cult = null;
            play("dismiss");
            notice("Cult dissolved", "You are no longer a cult leader. Your followers have scattered.", null, !0);
          },
        ],
        [
          "Stay",
          () => {
            play("dismiss");
          },
        ],
      ],
    });
  }

  const ACT = {
    recruit,
    selection: () => openSelection(),
    communards: () => renderCommunards(),
    outreach,
    ceremony: () => openCeremonies(),
    teach,
    build: () => openConstruct(),
    structures: () => openStructures(),
    workshop,
    fees: () => openMembership(),
    doctrine: () => openDoctrine(),
    phil: changePhil,
    rebrand,
    totem: changeTotem,
    stepdown: stepDown,
  };

  // ---------------------------------------------------------------- yearly processing
  function yearly() {
    const s = c();
    if (!s || !s.on || state.dead) return;
    const plot = plotOf(s);
    let gained = 0;
    let lost = 0;
    let revenue = 0;
    let expenses = 0;
    let net = 0;
    s.year = state.age;
    // workshop
    if (s.workshop) {
      s.workshop.daysLeft -= 1;
      if (s.workshop.daysLeft <= 0) {
        const profit = Math.round(s.workshop.profit || 0);
        state.money += profit;
        say(`My commune's workshop sold its ${s.workshop.product.toLowerCase()} for ${usd(profit)}.`);
        s.workshop = null;
      }
    }
    // finances
    revenue = Math.round(s.followers * s.feeAnnual);
    for (const m of s.communards) revenue += Math.round((m.netWorth || 0) / 5000) * 10 + 25;
    expenses = plot.upkeep + s.buildings.length * 1200;
    net = revenue - expenses;
    if (net >= 0) state.money += net;
    else {
      const pay = Math.min(state.money, -net);
      state.money -= pay;
      if (pay < -net) s.loyalty = num(s.loyalty - 6);
    }
    if (s.mortgage > 0) {
      const due = Math.min(s.mortgage, Math.round(s.mortgage * 0.1) + 500);
      const pay = Math.min(state.money, due);
      state.money -= pay;
      s.mortgage -= pay;
      if (pay < due) s.loyalty = num(s.loyalty - 3);
    }
    // loyalty and followers
    let dl = rint(-3, 2) + (s.appeal >= 60 ? 1 : s.appeal < 25 ? -2 : 0);
    if (s.feeAnnual > 200) dl -= 2;
    if (state.prison) dl -= 4;
    s.loyalty = num(s.loyalty + dl);
    if (s.loyalty < 30) lost = Math.max(1, Math.round(s.followers * 0.08));
    else if (s.loyalty > 65 && s.appeal > 35) gained = rint(1, 4) + Math.round(s.appeal / 20);
    s.followers = Math.max(0, s.followers - lost + gained);
    // communards
    for (const m of [...s.communards]) {
      m.years = (m.years || 0) + 1;
      m.loyalty = num((m.loyalty || 60) + rint(-4, 3) + (m.rank === "Adept" ? 1 : 0) + (s.loyalty > 60 ? 1 : 0));
      if (m.loyalty < 15 && chance(0.4)) {
        s.communards.splice(s.communards.indexOf(m), 1);
        s.followers += 1;
        say(`${nm(m)} moved out of the commune, disillusioned.`);
      }
    }
    for (const m of [...s.candidates]) {
      m.loyalty = num((m.loyalty || 60) + rint(-4, 3) + (s.loyalty > 60 ? 1 : 0) - (s.feeEntry > 200 ? 1 : 0));
      if (m.loyalty < 15 && chance(0.3)) {
        s.candidates.splice(s.candidates.indexOf(m), 1);
        say(`${nm(m)} drifted away from ${s.name}.`);
      }
    }
    if (s.candidates.length < 4 && chance(0.6)) fillCandidates();
    s.ledger = { gained, lost, revenue, expenses, net, total: s.followers, loyalty: s.loyalty, age: state.age };
    // events
    const roll = Math.random();
    if (s.communards.length && chance(0.2)) {
      const m = any(s.communards);
      queuePopup(() => disobeyEvent(m, s));
    } else if (s.followers > 10 && s.feeAnnual >= 100 && chance(0.12)) {
      const m = any(s.followers);
      queuePopup(() => complaintEvent(s));
    } else if (state.family && state.family.length && chance(0.1)) {
      queuePopup(() => familyEvent(s));
    } else if (roll < 0.13 && s.communards.length) {
      const m = any(s.communards);
      const amount = Math.round((m.netWorth || 10000) / rint(10, 40));
      if (amount > 0) {
        state.money += amount;
        say(`${nm(m)} donated ${usd(amount)} to the commune.`);
      }
    }
  }

  function disobeyEvent(m, s) {
    card({
      person: { name: nm(m), look: m.look, g: m.g, age: m.age, mood: "angry" },
      iconSrc: IC.pray,
      title: "Disobedience",
      close: !0,
      lead: `${nm(m)} disobeyed your orders and questioned your leadership in front of everyone.<br><br>How will you respond?`,
      choices: [
        [
          "Punish them",
          () => {
            m.loyalty = num(m.loyalty - rint(2, 6));
            s.loyalty = num(s.loyalty + rint(1, 4));
            say(`I punished ${nm(m)} for questioning my authority.`);
            N("Punished", `The others saw what happens to rebels. ${m.first} is humiliated, but your authority is intact.`);
          },
        ],
        [
          "Ignore it",
          () => {
            s.loyalty = num(s.loyalty - rint(1, 4));
            say(`I ignored ${nm(m)}'s outburst.`);
            N("Ignored", `You said nothing. Some followers took that as a sign of weakness.`);
          },
        ],
        [
          "Reassure them",
          () => {
            m.loyalty = num(m.loyalty + rint(3, 8));
            s.loyalty = num(s.loyalty + rint(0, 2));
            say(`I pulled ${nm(m)} aside and reassured ${m.g === "m" ? "him" : "her"}.`);
            N("Reassured", `${m.first} apologized and rejoined the group, feeling heard.`);
          },
        ],
        [
          "Expel them",
          () => {
            const idx = s.communards.indexOf(m);
            if (idx >= 0) {
              s.communards.splice(idx, 1);
              s.followers += 1;
            }
            if (chance(0.5)) {
              s.loyalty = num(s.loyalty - rint(2, 6));
              say(`I expelled ${nm(m)}, who is now telling everyone the commune is a scam.`);
            } else {
              say(`I expelled ${nm(m)} from the commune.`);
            }
            N("Expelled", `${nm(m)} is no longer a communard.`);
          },
        ],
      ],
    });
  }

  function complaintEvent(s) {
    card({
      iconSrc: IC.money,
      title: "Complaints About Fees",
      close: !0,
      lead: `A group of followers is complaining that the membership fees are too high.<br><br>What will you do?`,
      choices: [
        [
          "Lower the fees a little",
          () => {
            s.feeAnnual = Math.max(0, Math.round(s.feeAnnual * 0.7));
            s.feeEntry = Math.max(0, Math.round(s.feeEntry * 0.7));
            s.loyalty = num(s.loyalty + rint(3, 7));
            say("I lowered the cult's membership fees after complaints.");
            N("Fees lowered", `Your followers are relieved. Annual fee is now ${usd(s.feeAnnual)}.`);
          },
        ],
        [
          "Ignore them",
          () => {
            s.loyalty = num(s.loyalty - rint(2, 5));
            say("I ignored complaints about the cult's fees.");
            N("Ignored", "The complaints didn't go away. Some followers are quietly grumbling.");
          },
        ],
        [
          "Tell them to pay up or leave",
          () => {
            const g = Math.max(1, Math.round(s.followers * 0.05));
            s.followers = Math.max(0, s.followers - g);
            s.loyalty = num(s.loyalty - rint(2, 4));
            say(`I told my followers to pay up or leave. ${g} left.`);
            N("Pay up", `${g} followers walked out in disgust. The rest paid up.`);
          },
        ],
      ],
    });
  }

  function familyEvent(s) {
    const fam = (state.family || []).filter((m) => m && !m.dead);
    if (!fam.length) return;
    const f = any(fam);
    const who = `${f.first} ${f.last || ""}`.trim();
    card({
      person: f.look ? { name: who, look: f.look, g: f.g, age: Math.max(0, state.age + (f.ageOffset || 0)), mood: "sad" } : undefined,
      iconSrc: IC.love,
      title: "Family Intervention",
      close: !0,
      lead: `${esc(who)} sat you down and begged you to put an end to this cult business once and for all.<br><br>What will you do?`,
      choices: [
        [
          "Agree to end the cult",
          () => {
            say(`I agreed with ${who} and ended my cult.`);
            state.cult = null;
            notice("Cult dissolved", `${who} is relieved. You are no longer a cult leader.`, null, !0);
          },
        ],
        [
          "Ignore them",
          () => {
            (f.rel = Math.max(0, (f.rel || 60) - rint(2, 6)));
            say(`I ignored ${who} when they asked me to end my cult.`);
            N("Ignored", `${who} is disappointed in you.`);
          },
        ],
        [
          "Tell them to mind their business",
          () => {
            (f.rel = Math.max(0, (f.rel || 60) - rint(5, 12)));
            s.loyalty = num(s.loyalty + 2);
            say(`I told ${who} to mind their own business about my cult.`);
            N("Mind your business", `Your relationship with ${who} took a hit, but your followers respect your commitment.`);
          },
        ],
      ],
    });
  }

  // ---------------------------------------------------------------- age-up
  ageBtnEl.addEventListener("click", () => {
    try {
      yearly();
    } catch (e) {
      try {
        console.warn("[cult] yearly", e);
      } catch {}
    }
  });

  // Make the core "Commune" row in Relationships open the cult menu.
  const prevOpenRel = typeof openRelationships === "function" ? openRelationships : window.openRelationships;
  if (typeof prevOpenRel === "function") {
    const wrappedRel = function () {
      const r = prevOpenRel.apply(this, arguments);
      try {
        if (sList && /^RELATIONSHIPS$/i.test(sTitle.textContent || "")) {
          const row = [...sList.querySelectorAll(".row")].find((x) => /Commune/i.test(x.textContent || ""));
          if (row) {
            const s = c();
            row.classList.remove("dis");
            const span = row.querySelector("span");
            if (span && s && s.on) span.textContent = `${s.name} · ${s.followers} followers`;
            if (!row.querySelector(".dots")) row.insertAdjacentHTML("beforeend", DOTS || "");
            row.onclick = () => {
              play("choice");
              const cur = c();
              if (cur && cur.on) openCult();
              else startCult();
            };
          }
        }
      } catch (e) {
        try {
          console.warn("[cult] relationships row", e);
        } catch {}
      }
      return r;
    };
    try {
      openRelationships = wrappedRel;
    } catch {}
    window.openRelationships = wrappedRel;
  }

  window.CULT = { open: openCult, start: startCult, state: () => state.cult, tick: yearly };

})();
